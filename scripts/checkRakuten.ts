/**
 * 楽天の商品リンク・画像・クレジットの確認（npm run check から実行。ネットに接続しない）
 * - 楽天リンク：楽天が作ったアフィリエイトURLの形式、rafcid なし、アフィリエイトIDの目印が全商品で同じ
 * - 画像の取得日：楽天の画像だけ、日付の形式、使われていない登録がない。期限切れ・期限間近は警告（失敗にはしない）
 * - クレジット：公式の HTML をそのまま表示
 * - 秘密情報：.env.local があれば、アプリID・アクセスキーがソース・公開物に含まれていない
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { diagnoses } from '../src/data/diagnoses/index.ts'
import { rakutenApiImageFetchedAt } from '../src/data/rakutenApiImages.ts'
import { isRakutenProductImage, rakutenImageExpiresAt } from '../src/lib/rakutenImages.ts'
import { affiliateSignature, hasRafcid } from './lib/rakutenMaintenance.ts'

const ROOT = path.resolve(import.meta.dirname, '..')
const products = diagnoses.flatMap((d) => d.products)
const links = products.filter((p) => p.rakutenUrl)

for (const p of links) {
  assert.match(p.rakutenUrl!, /^https:\/\/hb\.afl\.rakuten\.co\.jp\/hgc\/[^/]+\/\?pc=https%3A%2F%2Fitem\.rakuten\.co\.jp%2F/, `${p.id}: 楽天のアフィリエイトURLではない`)
  assert.ok(!hasRafcid(p.rakutenUrl!), `${p.id}: rafcid（アプリID入り）が残っている`)
}
const sigs = new Set(links.map((p) => affiliateSignature(p.rakutenUrl!)))
assert.equal(sigs.size, 1, `アフィリエイトIDの目印が商品によって違う（${sigs.size} 種類）`)
assert.ok([...sigs][0], 'アフィリエイトIDの目印を読めない')

// 商品と画像の一致：表示する楽天の画像は、リンク先と同じショップの画像（@0_mall または @0_gold の <ショップ>/）
for (const p of links) {
  if (!p.imageUrl || !rakutenApiImageFetchedAt[p.imageUrl]) continue
  const linkShop = decodeURIComponent(p.rakutenUrl!).match(/item\.rakuten\.co\.jp\/([^/]+)\//)?.[1]
  const imageShop = p.imageUrl.match(/@0_(?:mall|gold)\/([^/]+)\//)?.[1]
  assert.equal(imageShop, linkShop, `${p.id}: 画像のショップ（${imageShop}）とリンク先のショップ（${linkShop}）が違う`)
}
const used = new Set(products.map((p) => p.imageUrl).filter(Boolean))
for (const [url, date] of Object.entries(rakutenApiImageFetchedAt)) {
  assert.ok(isRakutenProductImage(url), `楽天以外の画像が登録されている: ${url}`)
  assert.match(date, /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(used.has(url), `どの商品にも使われていない画像の登録: ${url}`)
}
const now = Date.now()
const exp = Math.min(...Object.values(rakutenApiImageFetchedAt).map(rakutenImageExpiresAt))
const days = Math.ceil((exp - now) / 86400000)
if (days <= 0) console.warn(`⚠ 楽天の商品画像の一部が表示期限切れ（画像準備中で表示中）。npm run rakuten:refresh -- --write を実行してください`)
else if (days <= 30) console.warn(`⚠ 楽天の商品画像の表示期限まで ${days} 日。npm run rakuten:refresh -- --write を実行してください`)

const CREDIT = '<!-- Rakuten Web Services Attribution Snippet FROM HERE --><a href="https://developers.rakuten.com/" target="_blank">Supported by Rakuten Developers</a><!-- Rakuten Web Services Attribution Snippet TO HERE -->'
assert.ok(fs.readFileSync(path.join(ROOT, 'src/components/Footer.tsx'), 'utf8').includes(`'${CREDIT}'`), '楽天ウェブサービスのクレジット（公式の HTML）がフッターにない')
const dist = path.join(ROOT, 'dist/index.html')
if (fs.existsSync(dist)) assert.ok(fs.readFileSync(dist, 'utf8').includes(CREDIT), 'ビルド結果にクレジットがない')

// 秘密情報：値そのものは表示しない
const envPath = process.env.RAKUTEN_ENV_FILE || path.join(ROOT, '.env.local')
const secrets: string[] = []
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^(RAKUTEN_APPLICATION_ID|RAKUTEN_ACCESS_KEY)=(.+)$/)
    if (m && m[2].trim().length >= 8) secrets.push(m[2].trim())
  }
}
const scanDirs = ['src', 'public', 'docs', 'scripts', 'data/diagnosis-specs', 'dist'].map((d) => path.join(ROOT, d)).filter((d) => fs.existsSync(d))
const leaks: string[] = []
const walk = (dir: string) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) walk(full)
    else if (/\.(ts|tsx|js|mjs|cjs|json|html|md|css|txt|xml)$/.test(e.name)) {
      const text = fs.readFileSync(full, 'utf8')
      if (secrets.some((s) => text.includes(s)) || /wsc_i_is_/.test(text)) leaks.push(path.relative(ROOT, full))
    }
  }
}
scanDirs.forEach(walk)
assert.deepEqual(leaks.filter((f) => !f.endsWith(path.join('scripts', 'checkRakuten.ts'))), [], '秘密情報（アプリID など）を含むファイルがある')

const shown = links.filter((p) => p.imageUrl && rakutenApiImageFetchedAt[p.imageUrl] && rakutenImageExpiresAt(rakutenApiImageFetchedAt[p.imageUrl]) >= now).length
console.log(`楽天: OK（リンク ${links.length} 件・アフィリエイトIDの目印 1 種類・画像表示 ${shown} 件・表示期限まで ${days} 日・クレジットあり・秘密情報の検査 ${secrets.length ? '済' : '（.env.local なし）'}）`)
