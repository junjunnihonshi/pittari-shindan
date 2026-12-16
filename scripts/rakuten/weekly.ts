/**
 * 楽天の商品リンク・商品画像・在庫・画像の表示期限の週次チェック（確認だけ。商品データは変更しない）。
 *   npm run rakuten:weekly
 * - API の取得は rakuten:refresh の確認モード（--check-links 付き）をそのまま使う（同じ間隔・同じ安全装置）
 * - 表示中の楽天の画像は、画像サーバーで取得できるかも確認する
 * - 異常は商品ID・原因・対応候補にまとめ、data/rakuten-candidates/maintenance/weekly-<日付>.json・.md に保存する（git の対象外）
 * - 商品の差し替え・非表示は自動では行わない。対応は人が判断する（docs/maintenance/rakuten-maintenance.md）
 * - 終了コード：要対応（リンク切れ・取得失敗・画像の取得不可・表示期限まで14日以内）か、チェック自体の中止があれば 1
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { diagnoses } from '../../src/data/diagnoses/index.ts'
import { rakutenApiImageFetchedAt } from '../../src/data/rakutenApiImages.ts'
import { rakutenImageExpiresAt } from '../lib/rakutenMaintenance.ts'

const ROOT = path.resolve(import.meta.dirname, '../..')
const REPORT_DIR = path.join(ROOT, 'data/rakuten-candidates/maintenance')
const DAY = 86400000
const URGENT_DAYS = 14
const WARN_DAYS = 30
const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10)

// ---------- API での確認（refresh の確認モード） ----------
const run = spawnSync(process.execPath, [path.join(import.meta.dirname, 'refresh.ts'), '--check-links'], { cwd: ROOT, env: process.env, encoding: 'utf8' })
process.stdout.write(run.stdout ?? '')
const refreshReport = path.join(REPORT_DIR, `refresh-${today}-dry.json`)
if (!fs.existsSync(refreshReport)) {
  console.error('週次チェックを中止：API での確認が完了しませんでした（認証情報・通信を確認）')
  process.exit(1)
}
type Result =
  | { id: string; kind: 'ok'; itemCode: string; rakutenUrl: string; imageUrl: string; availability: number }
  | { id: string; kind: 'not_found'; itemCode: string; page?: number }
  | { id: string; kind: 'failed'; itemCode?: string; reason: string }
const { abortReasons, results } = JSON.parse(fs.readFileSync(refreshReport, 'utf8')) as { abortReasons: string[]; results: Result[] }

// ---------- 判定 ----------
type Level = '要対応' | '注意'
type Issue = { id: string; diagnosis: string; enabled: boolean; level: Level; cause: string; action: string }
const products = diagnoses.flatMap((d) => d.products.filter((p) => p.rakutenUrl).map((p) => ({ ...p, diagnosis: d.id })))
const byId = new Map(products.map((p) => [p.id, p]))
const issues: Issue[] = []
const add = (id: string, level: Level, cause: string, action: string) => {
  const p = byId.get(id)!
  issues.push({ id, diagnosis: p.diagnosis, enabled: p.enabled !== false, level, cause, action })
}

for (const r of results) {
  const p = byId.get(r.id)
  if (!p) continue
  if (r.kind === 'failed') add(r.id, '要対応', `API で取得できない（${r.reason}）`, '翌週も続く場合は認証情報・API の設定と商品リンクを確認')
  else if (r.kind === 'not_found') {
    if (r.page === 200) add(r.id, '注意', '商品ページはあるが API で見つからない（画像は準備中の表示）', '経過を見る。続く場合は同じ型番の別の出品を rakuten:search で探す')
    else add(r.id, '要対応', `リンク切れ（API で見つからず、商品ページ HTTP ${r.page ?? '未確認'}）`, '同じ型番の新品・在庫ありの出品へ差し替え（rakuten:search）。無ければ後継・代わりの商品を評価、またはほかの購入先が無ければ非表示を検討')
  } else {
    if (r.availability === 0) add(r.id, '注意', '在庫なし（API の availability=0）', '在庫の復活を待つ。長く続く場合は同じ型番の在庫ありの出品へ差し替え')
    if (r.rakutenUrl !== p.rakutenUrl) add(r.id, '注意', 'API が返すリンクが商品データと異なる', 'npm run rakuten:refresh -- --write で更新（月1回の手順）')
    if (r.imageUrl !== p.imageUrl) add(r.id, '注意', 'API が返す画像URLが商品データと異なる', 'npm run rakuten:refresh -- --write で更新（月1回の手順）')
  }
}

// 画像の表示期限（取得日から90日）
for (const p of products) {
  const fetched = p.imageUrl ? rakutenApiImageFetchedAt[p.imageUrl] : undefined
  if (!fetched) continue
  const left = Math.ceil((rakutenImageExpiresAt(fetched) - Date.now()) / DAY)
  if (left <= URGENT_DAYS) add(p.id, '要対応', left <= 0 ? `画像の表示期限切れ（取得日 ${fetched}）` : `画像の表示期限まで残り ${left} 日（取得日 ${fetched}）`, 'npm run rakuten:refresh -- --write で画像を取得し直す')
  else if (left <= WARN_DAYS) add(p.id, '注意', `画像の表示期限まで残り ${left} 日（取得日 ${fetched}）`, '月1回の rakuten:refresh -- --write で更新')
}

// 表示中の画像が画像サーバーで取得できるか（API ではない。間隔を空けて1件ずつ）
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
let imageChecked = 0
for (const p of products) {
  if (!p.imageUrl || !rakutenApiImageFetchedAt[p.imageUrl]) continue
  let status = 0
  let type = ''
  try {
    const res = await fetch(p.imageUrl, { signal: AbortSignal.timeout(15000) })
    status = res.status
    type = res.headers.get('content-type') ?? ''
    await res.arrayBuffer()
  } catch {
    // 通信エラーは status 0 のまま
  }
  imageChecked++
  if (status !== 200 || !type.startsWith('image/')) add(p.id, '要対応', `画像を取得できない（HTTP ${status || '通信エラー'}${type ? `・${type}` : ''}）`, 'npm run rakuten:refresh -- --write で画像を取得し直す。直らなければ同じ型番の別の出品へ差し替え')
  await sleep(250)
}

// ---------- 記録 ----------
const urgent = issues.filter((i) => i.level === '要対応')
const summary = {
  date: today,
  targets: products.length,
  apiResults: Object.fromEntries(['ok', 'not_found', 'failed'].map((k) => [k, results.filter((r) => r.kind === k).length])),
  imageChecked,
  abortReasons,
  urgent: urgent.length,
  caution: issues.length - urgent.length,
}
fs.mkdirSync(REPORT_DIR, { recursive: true })
fs.writeFileSync(path.join(REPORT_DIR, `weekly-${today}.json`), JSON.stringify({ ...summary, issues }, null, 1))
const row = (i: Issue) => `| ${i.id} | ${i.enabled ? '表示中' : '非表示'} | ${i.cause} | ${i.action} |`
const md = [
  `# 楽天 週次チェック ${today}`,
  '',
  `対象 ${summary.targets} 件（楽天リンクのある商品）：API 取得 ${summary.apiResults.ok}・見つからない ${summary.apiResults.not_found}・失敗 ${summary.apiResults.failed}／画像の確認 ${imageChecked} 件`,
  abortReasons.length ? `\n**チェックの中止・異常：** ${abortReasons.join('／')}` : '',
  '',
  `## 要対応 ${urgent.length} 件`,
  '',
  '| 商品ID | 状態 | 原因 | 対応候補 |',
  '|---|---|---|---|',
  ...urgent.map(row),
  '',
  `## 注意 ${issues.length - urgent.length} 件`,
  '',
  '| 商品ID | 状態 | 原因 | 対応候補 |',
  '|---|---|---|---|',
  ...issues.filter((i) => i.level === '注意').map(row),
  '',
  '商品の差し替え・非表示は自動では行っていません。',
].join('\n')
fs.writeFileSync(path.join(REPORT_DIR, `weekly-${today}.md`), md + '\n')
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n')

console.log(`\n週次チェック（${today}）：要対応 ${urgent.length} 件・注意 ${issues.length - urgent.length} 件${abortReasons.length ? `・中止/異常 ${abortReasons.join('／')}` : ''}`)
for (const i of urgent.slice(0, 30)) console.log(`  要対応 ${i.id}: ${i.cause}`)
console.log(`  詳細：${path.relative(ROOT, path.join(REPORT_DIR, `weekly-${today}.md`))}`)
process.exitCode = urgent.length || abortReasons.length ? 1 : 0
