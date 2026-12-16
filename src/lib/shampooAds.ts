/**
 * シャンプー記事（/column/shampoo-how-to-choose/）だけの楽天商品広告（左右各最大2枠）。
 * 選定は支給の selectShampooAds（純粋関数）をそのまま移植。候補は既存の診断の商品データ（楽天の個別商品アフィリエイトリンク・楽天の商品画像）から作る。
 * 楽天のリンク・画像の URL は生成・改変しない。価格・報酬額・診断回答は使わない。
 */
import { shampoo } from '../data/diagnoses/shampoo.ts'
import type { Product } from '../types/diagnosis.ts'

export const PILOT_PATH = '/column/shampoo-how-to-choose/'
export const SLOT_GROUPS = ['moisture', 'damage', 'refresh', 'medicated'] as const
export type ShampooAdGroup = (typeof SLOT_GROUPS)[number]
export const GROUP_LABELS: Record<ShampooAdGroup, string> = {
  moisture: 'うるおいに配慮したシャンプー',
  damage: 'ダメージケアシャンプー',
  refresh: 'さっぱりした洗い心地のシャンプー',
  medicated: '薬用シャンプー',
}
export interface Candidate {
  productKey: string
  category: string
  eligible: boolean
  groups: readonly ShampooAdGroup[]
}
export interface Slot<T> {
  group: ShampooAdGroup
  product: T
}
export function selectShampooAds<T extends Candidate>(pathname: string, candidates: readonly T[], alreadyDisplayed: readonly string[] = []): { left: Slot<T>[]; right: Slot<T>[] } {
  const left: Slot<T>[] = []
  const right: Slot<T>[] = []
  if (pathname !== PILOT_PATH) return { left, right }
  const used = new Set(alreadyDisplayed)
  const usable = candidates.filter((c) => c.category === 'shampoo' && c.eligible === true && c.productKey.trim() !== '')
  // 入力順は既存データの安定した順序。報酬額・個人情報・診断回答を参照しない。
  for (let i = 0; i < SLOT_GROUPS.length; i++) {
    const group = SLOT_GROUPS[i]
    const product = usable.find((c) => c.groups.includes(group) && !used.has(c.productKey))
    if (!product) continue
    used.add(product.productKey)
    ;(i < 2 ? left : right).push({ group, product })
  }
  return { left, right }
}

/**
 * 楽天のリンク先（個別商品ページ）が無くなっている商品（2026-12-16 確認：item.rakuten.co.jp が「【楽天市場】エラー」404）。
 * 広告の候補から外す（診断の商品データは変更しない）
 */
const unavailableOnRakuten = ['shampoo-101', 'shampoo-103']

/** 分類の根拠：既存の商品データの説明・特徴（メーカーの表示から作成した文言）にある語。薬用は「医薬部外品」かつ ふけ・かゆみ の効能表示 */
function groupsOf(p: Product): ShampooAdGroup[] {
  const text = [p.name, p.description, ...p.features].join(' ')
  const out: ShampooAdGroup[] = []
  if (/うるおい|乾燥ケア|モイスト/.test(text)) out.push('moisture')
  if (/ダメージ|補修/.test(text)) out.push('damage')
  if (/すっきり|さっぱり/.test([p.description, ...p.features].join(' '))) out.push('refresh')
  if (p.features.includes('医薬部外品') && /フケ|ふけ|かゆみ/.test(text)) out.push('medicated')
  return out
}

export type ShampooAdProduct = Candidate & { product: Product }

/** 個別商品の楽天アフィリエイトリンク（hb.afl）と楽天の商品画像がある商品だけを候補にする（検索リンクしかない商品は出さない） */
export function shampooAdCandidates(): ShampooAdProduct[] {
  return shampoo.products.map((p) => ({
    productKey: p.id,
    category: 'shampoo',
    eligible:
      p.enabled &&
      !unavailableOnRakuten.includes(p.id) &&
      /^https:\/\/hb\.afl\.rakuten\.co\.jp\/hgc\/[^/]+\/\?pc=https%3A%2F%2Fitem\.rakuten\.co\.jp%2F/.test(p.rakutenUrl ?? '') &&
      /^https:\/\/thumbnail\.image\.rakuten\.co\.jp\//.test(p.imageUrl ?? ''),
    groups: groupsOf(p),
    product: p,
  }))
}
