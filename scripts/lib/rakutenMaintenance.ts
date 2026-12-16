/** 楽天の商品リンク・画像のメンテナンス用の共通処理（scripts/rakuten/refresh.ts・status.ts・checkRakuten.ts） */
export { RAKUTEN_IMAGE_MAX_AGE_DAYS, rakutenImageExpiresAt } from '../../src/lib/rakutenImages.ts'

/** 楽天リンクの itemCode（スマホ版URL m= の「ショップ:数値ID」） */
export function rakutenItemCode(rakutenUrl: string): string | undefined {
  const m = decodeURIComponent(rakutenUrl).match(/m\.rakuten\.co\.jp\/([^/]+)\/i\/(\d+)\//)
  return m ? `${m[1]}:${m[2]}` : undefined
}

/**
 * アフィリエイトIDの目印。楽天が作るリンク（hb.afl.rakuten.co.jp/hgc/A.B.A.C/）の B・C の先頭5文字は、
 * 同じアフィリエイトIDなら全商品で同じ（ID そのものは含まれない）。別のIDのリンクが混ざっていないかの確認に使う
 */
export function affiliateSignature(rakutenUrl: string): string {
  const parts = (rakutenUrl.match(/hb\.afl\.rakuten\.co\.jp\/hgc\/([^/]+)\//)?.[1] ?? '').split('.')
  return parts.length === 4 && parts[0] === parts[2] ? `${parts[1].slice(0, 5)}.${parts[3].slice(0, 5)}` : ''
}

export const hasRafcid = (url: string) => /[?&]rafcid=/.test(url)

/** API が返す URL から rafcid（アプリID入り）だけを除く。ほかの部分は原文のまま（URL を組み立て直さない） */
export function stripRafcid(url: string): string {
  return url.replace(/[?&]rafcid=[^&]*$/, '').replace(/([?&])rafcid=[^&]*&/, '$1')
}
