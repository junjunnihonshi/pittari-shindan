import { rakutenApiImageFetchedAt } from '../data/rakutenApiImages.ts'

/**
 * 楽天の商品画像の表示期限（取得日から何日まで表示するか）。
 * 当サイトの運用方針（楽天の規約で確認できた数値ではない。docs/maintenance/rakuten-maintenance.md）
 */
export const RAKUTEN_IMAGE_MAX_AGE_DAYS = 90
const DAY = 86400000

export const isRakutenProductImage = (url: string) => /^https:\/\/thumbnail\.image\.rakuten\.co\.jp\//.test(url)

/** 取得日（JST の日付）から表示期限の終わり（この時刻まで表示） */
export function rakutenImageExpiresAt(fetchedAt: string): number {
  return Date.parse(`${fetchedAt}T00:00:00+09:00`) + RAKUTEN_IMAGE_MAX_AGE_DAYS * DAY
}

/** API の返却値そのまま（取得日の記録あり）で、表示期限内の画像だけ表示できる */
export function rakutenImageUsable(url: string, now = Date.now()): boolean {
  const fetchedAt = rakutenApiImageFetchedAt[url]
  return !!fetchedAt && now <= rakutenImageExpiresAt(fetchedAt)
}
