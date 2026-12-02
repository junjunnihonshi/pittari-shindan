import type { InternetOffer } from '../data/fixedCosts/internetOffers.ts'

/**
 * A8.net の広告コード専用の表示。リンク・リンク文字列・計測用の画像を変えずに、そのまま出力する。
 * 渡してよいのは、ソースコードに登録した A8.net の広告コードだけ（形式は npm run check で確認する）。
 * ユーザーの入力や外部から取得した HTML には使わない。
 */
export function AffiliateAdHtml({ html, className = 'affiliate-ad' }: { html: InternetOffer['affiliateHtml']; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
}
