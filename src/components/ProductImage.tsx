import { useState } from 'react'
import { normalizeUrl } from '../config/shops.ts'
import { isRakutenProductImage, rakutenImageUsable } from '../lib/rakutenImages.ts'

/**
 * 楽天の商品画像（thumbnail.image.rakuten.co.jp）は、楽天市場商品検索APIが返したURLそのもの（取得日の記録あり）で、
 * 表示期限内のものだけを出す（商品の紹介・その商品へのリンクのため）。それ以外の楽天の画像は「画像準備中」にする
 */
export function ProductImage({ src, alt, icon }: { src?: string; alt: string; icon: string }) {
  const [failed, setFailed] = useState(false)
  const url = src?.startsWith('/') ? src : normalizeUrl(src)
  // API の返却値そのままか（src は正規化前の値で照合）、取得から3か月以内か
  const allowed = url !== undefined && (!isRakutenProductImage(url) || (src !== undefined && rakutenImageUsable(src)))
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
