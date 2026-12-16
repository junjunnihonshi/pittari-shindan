/**
 * 楽天の商品リンク・商品画像の定期メンテナンス（ローカル専用）。
 *
 *   npm run rakuten:refresh                 … 取得して結果を表示するだけ（ファイルは変更しない）
 *   npm run rakuten:refresh -- --write      … 取得に問題がなければ商品データと画像の取得日を更新
 *   npm run rakuten:refresh -- --check-links … API で見つからない商品の楽天の商品ページの状態も確認
 *   npm run rakuten:refresh -- --limit 5    … 先頭の5商品だけ（動作確認用。--write とは併用不可）
 *
 * 月1回の実行は、画像の表示期限（取得から90日）が切れないようにするための当サイトの運用方針。楽天の規約上の義務ではない。
 *
 * - 楽天市場商品検索API（scripts/rakuten/search.ts と同じエンドポイント・認証）で、商品データの楽天リンクの itemCode を引き直す
 * - API の返却値（affiliateUrl・mediumImageUrls[0]）はそのまま使う。affiliateUrl 末尾の rafcid（アプリID入り）だけ除く
 * - 取得に失敗した商品・見つからない商品の既存データは変更しない。失敗が多い・認証エラーなどのときは何も書き込まない
 * - 認証情報（アプリID・アクセスキー）は表示・保存しない。書き込む値に含まれていたら中止する
 * - 結果の詳細は data/rakuten-candidates/maintenance/（git の対象外）に保存する
 */
import fs from 'node:fs'
import path from 'node:path'
import { diagnoses } from '../../src/data/diagnoses/index.ts'
import { rakutenApiImageFetchedAt } from '../../src/data/rakutenApiImages.ts'
import { site } from '../../src/config/site.ts'
import { affiliateSignature, hasRafcid, RAKUTEN_IMAGE_MAX_AGE_DAYS, rakutenItemCode, stripRafcid } from '../lib/rakutenMaintenance.ts'

const ENDPOINT = 'https://openapi.rakuten.co.jp/ichibams/api/IchibaItem/Search/20260701'
const ROOT = path.resolve(import.meta.dirname, '../..')
const DIAGNOSES_DIR = path.join(ROOT, 'src/data/diagnoses')
const REGISTRY = path.join(ROOT, 'src/data/rakutenApiImages.ts')
const REPORT_DIR = path.join(ROOT, 'data/rakuten-candidates/maintenance')
const INTERVAL_MS = 1200
/** 取得失敗（通信・API エラー）がこの割合を超えたら何も書き込まない */
const MAX_FAILURE_RATE = 0.05
/** 見つからない商品が前回よりこの数を超えて増えたら何も書き込まない（認証・設定の異常の疑い） */
const MAX_NEW_NOT_FOUND = 30

const args = process.argv.slice(2)
const write = args.includes('--write')
const checkLinks = args.includes('--check-links')
const limitArg = args.indexOf('--limit')
const limit = limitArg >= 0 ? Number(args[limitArg + 1]) : undefined
if (write && limit !== undefined) throw new Error('--limit と --write は同時に使えません')

// ---------- 認証情報（表示しない） ----------
const envPath = process.env.RAKUTEN_ENV_FILE || path.join(ROOT, '.env.local')
if (!fs.existsSync(envPath)) throw new Error('.env.local がありません（.env.example を参照）')
process.loadEnvFile(envPath)
const env = (n: string) => process.env[n]?.trim() ?? ''
const creds = { applicationId: env('RAKUTEN_APPLICATION_ID'), accessKey: env('RAKUTEN_ACCESS_KEY'), affiliateId: env('RAKUTEN_AFFILIATE_ID'), origin: (env('RAKUTEN_ORIGIN') || site.url).replace(/\/+$/, '') }
if (!creds.applicationId || !creds.accessKey || !creds.affiliateId) throw new Error('.env.local に RAKUTEN_APPLICATION_ID / RAKUTEN_ACCESS_KEY / RAKUTEN_AFFILIATE_ID を設定してください')
const secrets = [creds.applicationId, creds.accessKey]
const mask = (s: string) => secrets.reduce((t, v) => t.split(v).join('***'), s)
const log = (s: string) => console.log(mask(s))

// ---------- 対象 ----------
const products = diagnoses.flatMap((d) => d.products.filter((p) => p.rakutenUrl).map((p) => ({ id: p.id, diagnosis: d.id, enabled: p.enabled, rakutenUrl: p.rakutenUrl!, imageUrl: p.imageUrl })))
const targets = limit ? products.slice(0, limit) : products
const signatures = new Map<string, number>()
for (const p of products) signatures.set(affiliateSignature(p.rakutenUrl), (signatures.get(affiliateSignature(p.rakutenUrl)) ?? 0) + 1)
const expectedSignature = [...signatures.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]

type Result =
  | { id: string; kind: 'ok'; itemCode: string; rakutenUrl: string; imageUrl: string; availability: number }
  | { id: string; kind: 'not_found'; itemCode: string; page?: number }
  | { id: string; kind: 'failed'; itemCode?: string; reason: string }

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function fetchItem(itemCode: string): Promise<{ status: number; item?: Record<string, unknown>; error?: string }> {
  const params = new URLSearchParams({ applicationId: creds.applicationId, affiliateId: creds.affiliateId, format: 'json', formatVersion: '2', itemCode, availability: '0' })
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${ENDPOINT}?${params}`, { headers: { accessKey: creds.accessKey, Origin: creds.origin, Referer: `${creds.origin}/`, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) })
      const body = (await res.json().catch(() => null)) as { Items?: ({ Item?: Record<string, unknown> } & Record<string, unknown>)[]; error?: string } | null
      if ((res.status === 429 || res.status >= 500) && attempt < 3) {
        await sleep(5000 * attempt)
        continue
      }
      if (res.status === 404 || body?.error === 'not_found') return { status: res.status }
      if (!res.ok || body?.error) return { status: res.status, error: `HTTP ${res.status} ${body?.error ?? ''}`.trim() }
      const items = (body?.Items ?? []).map((x) => (x.Item ?? x) as Record<string, unknown>)
      return { status: res.status, item: items[0] }
    } catch (e) {
      if (attempt < 3) {
        await sleep(3000)
        continue
      }
      return { status: 0, error: e instanceof Error && e.name === 'TimeoutError' ? 'タイムアウト' : '通信エラー' }
    }
  }
}

async function pageStatus(rakutenUrl: string): Promise<number | undefined> {
  const pc = rakutenUrl.match(/[?&]pc=([^&]+)/)?.[1]
  if (!pc) return undefined
  try {
    const res = await fetch(decodeURIComponent(pc), { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) })
    return res.status
  } catch {
    return 0
  }
}

// ---------- 取得 ----------
const results: Result[] = []
let n = 0
let stopReason = ''
for (const p of targets) {
  const itemCode = rakutenItemCode(p.rakutenUrl)
  if (!itemCode) {
    results.push({ id: p.id, kind: 'failed', reason: 'リンクから itemCode を読めない' })
    continue
  }
  const r = await fetchItem(itemCode)
  if (r.error) results.push({ id: p.id, kind: 'failed', itemCode, reason: r.error })
  else if (!r.item) results.push({ id: p.id, kind: 'not_found', itemCode, page: checkLinks ? await pageStatus(p.rakutenUrl) : undefined })
  else {
    const aff = String(r.item.affiliateUrl ?? '')
    const imgs = (r.item.mediumImageUrls as (string | { imageUrl: string })[] | undefined) ?? []
    const img = imgs.map((u) => (typeof u === 'string' ? u : u.imageUrl))[0] ?? ''
    const url = stripRafcid(aff)
    const problems = [
      !/^https:\/\/hb\.afl\.rakuten\.co\.jp\/hgc\/[^/]+\/\?pc=https%3A%2F%2Fitem\.rakuten\.co\.jp%2F/.test(url) && 'affiliateUrl の形式が想定外',
      affiliateSignature(url) !== expectedSignature && 'アフィリエイトIDが既存リンクと異なる',
      !/^https:\/\/thumbnail\.image\.rakuten\.co\.jp\/[^'"\s]+$/.test(img) && '画像URLが想定外',
      (hasRafcid(url) || secrets.some((s) => url.includes(s) || img.includes(s))) && '秘密情報を含む',
    ].filter(Boolean)
    if (problems.length) results.push({ id: p.id, kind: 'failed', itemCode, reason: problems.join('・') })
    else results.push({ id: p.id, kind: 'ok', itemCode, rakutenUrl: url, imageUrl: img, availability: Number(r.item.availability) })
  }
  if (++n % 50 === 0) log(`  ${n} / ${targets.length}`)
  // 認証・設定の誤り（401/403/400）や失敗の多発は、最後まで続けずに打ち切る（書き込みはしない）
  if (r.status === 400 || r.status === 401 || r.status === 403) {
    stopReason = `API が HTTP ${r.status} を返した（認証情報・許可された Web サイトの設定を確認）`
    break
  }
  const recent = results.slice(-5)
  if (recent.length === 5 && recent.every((x) => x.kind === 'failed')) {
    stopReason = '5件続けて取得に失敗したため打ち切り（通信・API の障害の疑い）'
    break
  }
  if (results.filter((x) => x.kind === 'failed').length > Math.ceil(targets.length * MAX_FAILURE_RATE)) {
    stopReason = '取得失敗が多いため途中で打ち切り'
    break
  }
  await sleep(INTERVAL_MS)
}

// ---------- 判定 ----------
const ok = results.filter((r) => r.kind === 'ok')
const notFound = results.filter((r) => r.kind === 'not_found')
const failed = results.filter((r) => r.kind === 'failed')
const previousNotFound = products.filter((p) => !(p.imageUrl && rakutenApiImageFetchedAt[p.imageUrl])).length
const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10)
const changedLinks = ok.filter((r) => products.find((p) => p.id === r.id)!.rakutenUrl !== r.rakutenUrl)
const changedImages = ok.filter((r) => products.find((p) => p.id === r.id)!.imageUrl !== r.imageUrl)
const abortReasons = [
  stopReason,
  results.length < targets.length && `${targets.length - results.length} 件が未取得`,
  failed.length / Math.max(targets.length, 1) > MAX_FAILURE_RATE && `取得失敗が ${failed.length} 件（${MAX_FAILURE_RATE * 100}% 超）`,
  !limit && notFound.length > previousNotFound + MAX_NEW_NOT_FOUND && `見つからない商品が ${notFound.length} 件（前回の表示対象外 ${previousNotFound} 件から大きく増加）`,
  ok.length === 0 && '取得できた商品が 0 件',
].filter(Boolean) as string[]

log(`\n楽天の商品情報の再取得（${today}）`)
log(`  対象 ${targets.length} 件：取得 ${ok.length}（在庫なし ${ok.filter((r) => r.availability === 0).length}）／見つからない ${notFound.length}／失敗 ${failed.length}`)
log(`  変更：リンク ${changedLinks.length} 件・画像 ${changedImages.length} 件`)
if (checkLinks) log(`  見つからない商品の商品ページ：${Object.entries(notFound.reduce<Record<string, number>>((m, r) => ((m[String(r.page)] = (m[String(r.page)] ?? 0) + 1), m), {})).map(([k, v]) => `HTTP ${k}: ${v}件`).join('・')}`)
for (const f of failed.slice(0, 20)) log(`  失敗 ${f.id}: ${f.reason}`)

fs.mkdirSync(REPORT_DIR, { recursive: true })
const reportPath = path.join(REPORT_DIR, `refresh-${today}${write ? '' : '-dry'}.json`)
fs.writeFileSync(reportPath, mask(JSON.stringify({ date: today, write, abortReasons, results }, null, 1)))
log(`  詳細：${path.relative(ROOT, reportPath)}`)

if (!write) {
  log('\n（確認のみ。書き込むには --write を付けて実行）')
  process.exitCode = abortReasons.length ? 1 : 0
} else if (abortReasons.length) {
  log(`\n中止：既存のデータは変更していません（${abortReasons.join('／')}）`)
  process.exitCode = 1
} else {
  applyChanges()
}

function applyChanges() {

// ---------- 書き込み（商品ブロックの rakutenUrl・imageUrl の文字列だけ） ----------
const byId = new Map(ok.map((r) => [r.id, r]))
const pending: [string, string][] = []
const written = new Set<string>()
for (const file of fs.readdirSync(DIAGNOSES_DIR).filter((f) => f.endsWith('.ts'))) {
  const full = path.join(DIAGNOSES_DIR, file)
  let s = fs.readFileSync(full, 'utf8')
  const before = s
  const ids = [...s.matchAll(/^ {4}id: '([^']+)',$/gm)].reverse()
  for (const m of ids) {
    const r = byId.get(m[1])
    if (!r) continue
    const start = m.index!
    const next = s.indexOf("\n    id: '", start + 1)
    const end = next < 0 ? s.length : next
    const block = s.slice(start, end)
    // 値は文字列、または組み立て用の関数呼び出し（例：img('…')）。どちらも API の返却値の文字列に置き換える
    const value = String.raw`(?:'[^']*'|[A-Za-z_]+\((?:[^()]|\([^()]*\))*\))`
    if (!new RegExp(`rakutenUrl: ${value}`).test(block) || !new RegExp(`imageUrl: ${value}`).test(block)) continue
    const updated = block.replace(new RegExp(`rakutenUrl: ${value}`), () => `rakutenUrl: '${r.rakutenUrl}'`).replace(new RegExp(`imageUrl: ${value}`), () => `imageUrl: '${r.imageUrl}'`)
    s = s.slice(0, start) + updated + s.slice(end)
    written.add(r.id)
  }
  if (s !== before) pending.push([full, s])
}
// 画像の取得日：今回取得した画像は今日、取得できなかった商品の画像は前回の日付のまま（期限で自然に非表示）
const registry: Record<string, string> = {}
for (const p of products) {
  const r = byId.get(p.id)
  if (r && written.has(p.id)) registry[r.imageUrl] = today
  else if (p.imageUrl && rakutenApiImageFetchedAt[p.imageUrl]) registry[p.imageUrl] = rakutenApiImageFetchedAt[p.imageUrl]
}
const registrySource = `/**
 * 楽天市場商品検索API（楽天ウェブサービス）が返した商品画像URL（mediumImageUrls の1枚目・128×128、原文のまま）と取得日。
 * ここにあり、取得から${RAKUTEN_IMAGE_MAX_AGE_DAYS}日以内の楽天の商品画像だけを表示する（ProductImage）。取得元が確認できない画像は出さない。
 * 生成：npm run rakuten:refresh -- --write（最終実行 ${today}）。手で編集しない。
 */
export const rakutenApiImageFetchedAt: Record<string, string> = {
${Object.keys(registry).sort().map((k) => `  ${JSON.stringify(k)}: '${registry[k]}',`).join('\n')}
}
`
const all = [...pending, [REGISTRY, registrySource] as [string, string]]
if (all.some(([, text]) => secrets.some((v) => text.includes(v)) || /[?&]rafcid=/.test(text))) {
  log('\n中止：書き込む内容に秘密情報が含まれています（何も変更していません）')
  process.exitCode = 1
  return
}
for (const [file, text] of all) fs.writeFileSync(file, text)
log(`\n書き込み：商品 ${written.size} 件（${pending.length} ファイル）、画像の取得日 ${Object.keys(registry).length} 件`)
log('次に npm run check・npm run build を実行し、差分を確認してから commit してください。')
}
