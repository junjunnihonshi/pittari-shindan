/**
 * 楽天の商品画像の表示期限と、楽天リンクの状態を表示する（ネットに接続しない）。
 *   npm run rakuten:status
 */
import { diagnoses } from '../../src/data/diagnoses/index.ts'
import { rakutenApiImageFetchedAt } from '../../src/data/rakutenApiImages.ts'
import { rakutenImageExpiresAt, rakutenImageUsable } from '../../src/lib/rakutenImages.ts'

const products = diagnoses.flatMap((d) => d.products.filter((p) => p.rakutenUrl))
const now = Date.now()
const dates = Object.entries(rakutenApiImageFetchedAt).reduce<Record<string, number>>((m, [, d]) => ((m[d] = (m[d] ?? 0) + 1), m), {})
const jst = (t: number) => new Date(t + 9 * 3600000).toISOString().slice(0, 10)
console.log('楽天の商品画像（取得日ごと）')
for (const [d, n] of Object.entries(dates).sort()) {
  const exp = rakutenImageExpiresAt(d)
  console.log(`  ${d} 取得 ${n} 件 → 表示期限 ${jst(exp - 1)}（残り ${Math.ceil((exp - now) / 86400000)} 日）`)
}
const shown = products.filter((p) => p.imageUrl && rakutenImageUsable(p.imageUrl, now))
console.log(`商品 ${products.length} 件：画像を表示 ${shown.length} 件／画像準備中 ${products.length - shown.length} 件`)
const nextRun = Math.min(...Object.values(rakutenApiImageFetchedAt).map((d) => rakutenImageExpiresAt(d))) - 30 * 86400000
console.log(`次回の再取得の目安：${jst(Math.max(nextRun, now))} まで（npm run rakuten:refresh）`)
