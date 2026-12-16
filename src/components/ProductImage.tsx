import { useState } from 'react'
import { normalizeUrl } from '../config/shops.ts'

/**
 * 楽天市場の商品画像（楽天市場商品検索APIが返す thumbnail.image.rakuten.co.jp の画像）を出すかどうか。
 * 楽天アフィリエイトのガイドライン（https://affiliate.rakuten.co.jp/guideline/rule/）が利用を認めるのはリンク作成ページの画像で、
 * API が返す画像の表示条件は楽天ウェブサービスの規約で確認できなかった（2026-12-16 時点で規約ページが 503）。確認できたら false にする
 */
const RAKUTEN_PRODUCT_IMAGES_HIDDEN = true
const isRakutenProductImage = (url: string) => /^https:\/\/thumbnail\.image\.rakuten\.co\.jp\//.test(url)

export function ProductImage({ src, alt, icon }: { src?: string; alt: string; icon: string }) {
  const [failed, setFailed] = useState(false)
  const url = src?.startsWith('/') ? src : normalizeUrl(src)
  // 楽天の商品画像は、利用許可を公式の規約で確認できるまで出さない（画像準備中の表示にする）
  const allowed = url !== undefined && !(RAKUTEN_PRODUCT_IMAGES_HIDDEN && isRakutenProductImage(url))
  if (url && allowed && !failed) {
    return (
      <img
        className="product-image"
        src={url}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={160}
        height={160}
        onError={() => setFailed(true)}
      />
    )
  }
  return (
    <div className="product-image product-image--placeholder" role="img" aria-label="商品画像は準備中です">
      <span aria-hidden="true">{icon}</span>
      <small>画像準備中</small>
    </div>
  )
}
