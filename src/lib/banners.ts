import {
  bannerCreatives,
  bannerPlacements,
  bannerPriority,
  categoryPlacementSwitch,
  bannerPrograms,
  type BannerCategory,
  type BannerCreative,
  type BannerPlacement,
} from '../data/banners/bannerCatalog.ts'
import { internetOffers } from '../data/fixedCosts/internetOffers.ts'

/** バナーの左右・上下に空ける最小の余白（px） */
export const BANNER_MARGIN = 16
/** 結果下部に2枠を横に並べるときの間隔（px） */
export const RESULT_PAIR_GAP = 24

export interface BannerContext {
  category: BannerCategory
  /** organic: 自然検索用ページ / paid: 有料広告からの流入専用ページ */
  page: 'organic' | 'paid'
  /** entry: 診断を始める前 / result: 診断結果。質問の途中ではバナーを出さない */
  phase: 'entry' | 'result'
  /** 中央の本文の左右それぞれの余白（実測。本文の幅は縮めない） */
  sideGutter: number
  /** 本文の中で使える幅（実測） */
  contentWidth: number
  /** スマホ表示（サイド枠なし・本文3枠まで） */
  mobile: boolean
  /** 表示してよい案件（ページの許可リスト）。undefined なら制限なし */
  allowOfferIds?: readonly string[]
  /** 同じページに出さない案件（診断結果カードの案件など） */
  excludeOfferIds?: readonly string[]
  /** 案件ごとの追加条件（回答と明確に合わない案件を除くなど）。false の案件は出さない */
  isOfferAllowed?: (offerId: string) => boolean
  /** コラム記事の slug（記事を指定した素材 columnSlugs は、その記事でだけ候補にする） */
  columnSlug?: string
}

export type BannerSelection = Partial<Record<BannerPlacement, BannerCreative>>

const rank = (c: BannerCreative) => {
  const i = bannerPriority.indexOf(c.id)
  return i < 0 ? bannerPriority.length : i
}

/** ページ区分・素材・案件・掲載場所のスイッチがすべて有効で、条件に合う素材（優先順） */
export function eligibleBanners(ctx: BannerContext, placement: BannerPlacement): BannerCreative[] {
  if (!bannerPlacements[placement][ctx.page]) return []
  if (categoryPlacementSwitch[ctx.category]?.[placement] === false) return []
  return bannerCreatives
    .filter((c) => c.category === ctx.category)
    .filter((c) => (ctx.page === 'paid' ? c.paidEnabled : c.organicEnabled))
    .filter((c) => bannerPrograms[c.offerId]?.[ctx.page] === true)
    .filter((c) => !ctx.allowOfferIds || ctx.allowOfferIds.includes(c.offerId))
    .filter((c) => !ctx.excludeOfferIds?.includes(c.offerId))
    .filter((c) => !c.columnSlugs || (ctx.columnSlug !== undefined && c.columnSlugs.includes(ctx.columnSlug)))
    .filter((c) => !ctx.isOfferAllowed || ctx.isOfferAllowed(c.offerId))
    .sort((a, b) => rank(a) - rank(b))
}

/** 枠ごとに置ける素材サイズ（大きい順）。置けない枠は空配列 */
function sizesFor(ctx: BannerContext, placement: BannerPlacement, selection: BannerSelection): [number, number][] {
  if (placement.startsWith('side_')) {
    if (ctx.mobile) return []
    return ([[300, 250], [120, 120], [234, 60]] as [number, number][]).filter(([w]) => ctx.sideGutter >= w + BANNER_MARGIN)
  }
  // 入口の本文（診断開始CTAより下の説明セクション）：サイド枠を置けないときの代わり。PC は横長を優先、スマホは 300×250 → 横長
  if (placement === 'entry_inline') {
    if (ctx.phase !== 'entry') return []
    const sizes: [number, number][] = ctx.mobile ? [[300, 250], [320, 50], [234, 60]] : [[728, 90], [468, 60], [300, 250]]
    return sizes.filter(([w]) => ctx.contentWidth >= w)
  }
  // 本文の下のほう（比較表の下・よくある質問の下）：入口・結果の両方。PC は横長を優先、スマホは 300×250 → 横長
  if (placement === 'body_inline' || placement === 'body_inline_2') {
    const sizes: [number, number][] = ctx.mobile ? [[300, 250], [320, 50], [234, 60]] : [[728, 90], [468, 60], [300, 250]]
    return sizes.filter(([w]) => ctx.contentWidth >= w)
  }
  // 結果下部の2枠目：PC で、1枠目が 300×250 のときだけ横に並べる（並べる幅がある場合）
  if (placement === 'result_bottom_2') {
    const first = selection.result_bottom
    if (ctx.phase !== 'result' || ctx.mobile || !first || first.width !== 300 || ctx.contentWidth < 300 * 2 + RESULT_PAIR_GAP) return []
    return [[300, 250]]
  }
  // result_bottom：PC は 660×533 → 300×250 → 横長、スマホは 300×250 → 横長。収まる場合だけ（縮小しない）
  if (ctx.phase !== 'result') return []
  const sizes: [number, number][] = ctx.mobile ? [[300, 250], [320, 50], [234, 60]] : [[660, 533], [300, 250], [728, 90], [468, 60]]
  return sizes.filter(([w]) => ctx.contentWidth >= w)
}

/**
 * 表示するバナーを選ぶ。同じ素材・同じ案件はページ内で1つだけ（案件の数が枠数の上限になる）。PC は最大10枠、スマホは最大3枠。
 * 画面の上のほうの枠から、優先順の素材で決める（固定順。時間で入れ替えない）。左右は片側だけでもよい。
 * 診断開始CTAの下（entry_inline）は、入口の説明セクションの左右に1枠も置けないときだけ使う
 */
export function selectBanners(ctx: BannerContext): BannerSelection {
  const order: BannerPlacement[] = [
    'result_bottom',
    'result_bottom_2',
    'side_right',
    'side_left',
    'entry_inline',
    'body_inline',
    'side_right_2',
    'side_left_2',
    'body_inline_2',
    'side_right_3',
    'side_left_3',
  ]
  const max = ctx.mobile ? 3 : 10
  const used = new Set<string>()
  const selection: BannerSelection = {}
  let count = 0
  for (const placement of order) {
    if (count >= max) break
    if (placement === 'entry_inline' && (selection.side_left || selection.side_right)) continue
    const sizes = sizesFor(ctx, placement, selection)
    if (!sizes.length) continue
    const candidates = eligibleBanners(ctx, placement).filter((c) => !used.has(c.offerId))
    const pick = sizes.map(([w, h]) => candidates.find((c) => c.width === w && c.height === h)).find(Boolean)
    if (!pick) continue
    selection[placement] = pick
    used.add(pick.offerId)
    count++
  }
  return selection
}

/** 診断前の追加枠（FV直下・診断説明後）の並びの間隔と、PR 表記の高さ（px） */
export const ENTRY_ROW_GAP = 16
const ENTRY_ROW_LABEL = 24
/** 追加枠で使う素材サイズ（優先順）。縦長の大型素材は画面を占めすぎるため使わない */
const entryRowSizes: [number, number][] = [
  [300, 250],
  [468, 60],
  [234, 60],
  [120, 120],
]
export interface EntryRows {
  fv: BannerCreative[]
  intro: BannerCreative[]
}
/**
 * ネット回線診断の診断前に足すバナー（FV直下：PC 最大3・スマホ最大2、診断説明後：PC 最大2・スマホ最大1）。
 * - 既存の枠（selectBanners）で使った素材は使わない（同じ素材はページ内で1回だけ）。同じ並びに同じ案件は置かない
 * - 光回線・ホームルーター・モバイル回線が偏らないよう、まだ少ない回線タイプの素材から選ぶ（同じ条件なら大きい素材・既存の優先順）
 * - 並びの広告の面積は画面の面積の35%以下。並びの高さは rowHeight（FV直下は最初の HTML で確保した高さ。PR 表記を含む）以内。
 *   PC は横並び、スマホは縦に積む。本文の幅に収まる素材だけ（縮小しない）
 */
export function selectEntryRows(
  ctx: BannerContext & { viewportWidth: number; viewportHeight: number },
  takenIds: readonly string[],
  introMax: number,
  rowHeight: number,
): EntryRows {
  const rows: EntryRows = { fv: [], intro: [] }
  if (ctx.phase !== 'entry' || ctx.category !== 'internet') return rows
  const areaBudget = ctx.viewportWidth * ctx.viewportHeight * 0.35
  const used = new Set(takenIds)
  const sizeIndex = (c: BannerCreative) => entryRowSizes.findIndex(([w, h]) => c.width === w && c.height === h)
  const pool = eligibleBanners(ctx, 'entry_fv_1').filter((c) => sizeIndex(c) >= 0)
  const typeCount: Record<ColumnAdLineType, number> = { fiber: 0, 'home-router': 0, 'mobile-wifi': 0 }
  const typeScore = (c: BannerCreative) => {
    const types = offerLineTypes(c.offerId)
    return types.length ? Math.min(...types.map((t) => typeCount[t])) : Number.MAX_SAFE_INTEGER
  }
  const fill = (max: number) => {
    const row: BannerCreative[] = []
    const fits = (c: BannerCreative) => {
      if (row.some((r) => r.offerId === c.offerId)) return false
      const items = [...row, c]
      const gaps = ENTRY_ROW_GAP * (items.length - 1)
      if (items.reduce((s, x) => s + x.width * x.height, 0) > areaBudget) return false
      if (ctx.mobile) return c.width <= ctx.contentWidth && items.reduce((s, x) => s + x.height + ENTRY_ROW_LABEL, 0) + gaps <= rowHeight
      return items.reduce((s, x) => s + x.width, 0) + gaps <= ctx.contentWidth && Math.max(...items.map((x) => x.height)) + ENTRY_ROW_LABEL <= rowHeight
    }
    while (row.length < max) {
      const pick = pool
        .filter((c) => !used.has(c.id) && fits(c))
        .sort((a, b) => typeScore(a) - typeScore(b) || sizeIndex(a) - sizeIndex(b))[0]
      if (!pick) break
      row.push(pick)
      used.add(pick.id)
      for (const t of offerLineTypes(pick.offerId)) typeCount[t]++
    }
    return row
  }
  rows.fv = fill(ctx.mobile ? 2 : 3)
  rows.intro = fill(Math.max(0, introMax))
  return rows
}

/** 商品選び診断の一覧（/diagnosis/）の4枠 */
export const catalogPlacements = ['catalog_1', 'catalog_2', 'catalog_3', 'catalog_4'] as const
export type CatalogPlacement = (typeof catalogPlacements)[number]
// 300×250 だけ（並びの高さを一定にし、最初の表示で確保した高さと合わせてレイアウトのずれを防ぐ）
const catalogSizes: [number, number][] = [[300, 250]]
/**
 * 商品選び診断の一覧に出すバナー（PC：枠ごとに最大2素材の横並び、スマホ：枠ごとに1素材）。
 * - 自然検索用で有効なネット回線の素材だけ（電気代はカテゴリの掲載場所スイッチで除外。記事指定・テキスト素材は使わない）
 * - 同じ素材はページ内で1回だけ。同じ並びに同じ案件は置かない。まだ使っていない案件を先に使う。300×250 だけ（高さを最初の表示で確保）
 * - 並びの広告の面積は画面の面積の35%以下。本文の幅に収まる素材だけ（縮小しない）。PC の並びは同じサイズでそろえる
 */
export function selectCatalogBanners(ctx: RowBannerLayout): Record<CatalogPlacement, BannerCreative[]> {
  return selectRowBanners(catalogPlacements, ctx)
}

/** 商品の選び方コラム（/column/）の3枠（デジタルの記事だけ。選び方は一覧と同じ） */
export const productColumnPlacements = ['product_column_top', 'product_column_mid', 'product_column_end'] as const
export type ProductColumnPlacement = (typeof productColumnPlacements)[number]
export function selectProductColumnBanners(ctx: RowBannerLayout): Record<ProductColumnPlacement, BannerCreative[]> {
  return selectRowBanners(productColumnPlacements, ctx)
}

export interface RowBannerLayout {
  contentWidth: number
  mobile: boolean
  viewportWidth: number
  viewportHeight: number
}
function selectRowBanners<P extends BannerPlacement>(placements: readonly P[], ctx: RowBannerLayout): Record<P, BannerCreative[]> {
  const base: BannerContext = { category: 'internet', page: 'organic', phase: 'entry', sideGutter: 0, contentWidth: ctx.contentWidth, mobile: ctx.mobile }
  const areaBudget = ctx.viewportWidth * ctx.viewportHeight * 0.35
  const usedIds = new Set<string>()
  const usedOffers = new Map<string, number>()
  const sizeIndex = (c: BannerCreative) => catalogSizes.findIndex(([w, h]) => c.width === w && c.height === h)
  const out = Object.fromEntries(placements.map((p) => [p, [] as BannerCreative[]])) as Record<P, BannerCreative[]>
  // 1巡目で各枠に1素材、2巡目（PC だけ）で残りの素材を枠の順に2つ目として足す（素材が足りなくても全枠に1つずつ出す）
  for (let round = 0; round < (ctx.mobile ? 1 : 2); round++) {
    for (const placement of placements) {
      const row = out[placement]
      if (row.length !== round) continue
      const pick = eligibleBanners(base, placement)
        .filter((c) => c.kind !== 'text' && !c.columnSlugs && sizeIndex(c) >= 0 && c.width <= ctx.contentWidth)
        .filter((c) => !usedIds.has(c.id) && !row.some((r) => r.offerId === c.offerId))
        .filter((c) => !row.length || (c.width === row[0].width && c.height === row[0].height))
        .filter((c) => [...row, c].reduce((s, x) => s + x.width * x.height, 0) <= areaBudget)
        .filter((c) => [...row, c].reduce((s, x) => s + x.width, 0) + ENTRY_ROW_GAP * row.length <= ctx.contentWidth)
        .sort((x, y) => (usedOffers.get(x.offerId) ?? 0) - (usedOffers.get(y.offerId) ?? 0) || sizeIndex(x) - sizeIndex(y))[0]
      if (!pick) continue
      row.push(pick)
      usedIds.add(pick.id)
      usedOffers.set(pick.offerId, (usedOffers.get(pick.offerId) ?? 0) + 1)
    }
  }
  return out
}

/** 固定費見直しコラムの広告で扱う回線タイプ */
export type ColumnAdLineType = 'fiber' | 'home-router' | 'mobile-wifi'

/** 案件の回線タイプ（既存の案件データ internetOffers の supportedTypes から。光回線の3タイプはまとめて fiber） */
export function offerLineTypes(offerId: string): ColumnAdLineType[] {
  const offer = internetOffers.find((o) => o.id === offerId)
  if (!offer) return []
  return [...new Set(offer.supportedTypes.map((t) => (t.endsWith('-fiber') ? 'fiber' : t) as ColumnAdLineType))]
}

export interface ColumnBannerContext {
  /** 記事の左右それぞれの余白（実測。狭い方） */
  sideGutter: number
  /** 本文の中で使える幅（実測） */
  contentWidth: number
  /** スマホ表示（左右の枠なし） */
  mobile: boolean
  /** 記事に関係する回線タイプ（前ほど優先）。'all' はネット回線全般（固定の優先順のまま） */
  lineTypes: ColumnAdLineType[] | 'all'
  /** 広告のカテゴリ（記事のカテゴリ。未指定はネット回線） */
  category?: BannerCategory
  /** 記事の slug（記事を指定したテキスト広告を選ぶ） */
  slug?: string
  /** 記事下部の枠だけを選ぶ（本文中・左右の広告を出さない記事） */
  bottomOnly?: boolean
}

/**
 * 固定費見直しコラムの記事に出すバナー。本文後半 → 本文前半 → 右 → 左 → 記事下部の順に決める（固定順。表示のたびに入れ替えない）。
 * PC は最大5枠、スマホは左右を出さないので最大3枠。スマホの本文前半は小さい横長素材だけにして、広告の占める割合を抑える。
 * 記事の回線タイプに合う案件だけを対象にし、合う案件が足りなければ枠を減らす。同じ案件・同じ素材は1ページに1つだけ
 */
export function selectColumnBanners(ctx: ColumnBannerContext): BannerSelection {
  // eligibleBanners はページ区分・素材・案件・掲載場所の有効設定だけを見る（phase は使わない）
  const base: BannerContext = { category: ctx.category ?? 'internet', page: 'organic', phase: 'entry', sideGutter: ctx.sideGutter, contentWidth: ctx.contentWidth, mobile: ctx.mobile, columnSlug: ctx.slug }
  const typeRank = (offerId: string) => {
    if (ctx.lineTypes === 'all') return 0
    const ranks = offerLineTypes(offerId).map((t) => (ctx.lineTypes as ColumnAdLineType[]).indexOf(t)).filter((i) => i >= 0)
    return ranks.length ? Math.min(...ranks) : Infinity
  }
  const sizesFor = (placement: BannerPlacement): [number, number][] => {
    if (placement === 'column_inline') return ([[300, 250], [468, 60], [320, 50], [234, 60]] as [number, number][]).filter(([w]) => ctx.contentWidth >= w)
    // 本文前半・記事下部：PC は横長を優先。スマホの本文前半は 320×50 などの小さい素材だけ（大きい素材が続いて画面を占めないように）
    if (placement === 'column_inline_upper' || placement === 'column_bottom') {
      const sizes: [number, number][] = !ctx.mobile
        ? [[728, 90], [468, 60], [300, 250]]
        : placement === 'column_inline_upper'
          ? [[320, 50], [234, 60]]
          : [[300, 250], [320, 50], [234, 60]]
      return sizes.filter(([w]) => ctx.contentWidth >= w)
    }
    if (ctx.mobile) return []
    return ([[300, 250], [120, 120], [234, 60]] as [number, number][]).filter(([w]) => ctx.sideGutter >= w + BANNER_MARGIN)
  }
  const selection: BannerSelection = {}
  const usedOffers = new Set<string>()
  const usedCreatives = new Set<string>()
  for (const placement of ['column_inline', 'column_inline_upper', 'column_right', 'column_left', 'column_bottom'] as BannerPlacement[]) {
    if (ctx.bottomOnly && placement !== 'column_bottom') continue
    // 本文前半：記事を指定したテキスト広告（columnSlugs）があれば、バナーの代わりに1つだけ出す（枠の数は増やさない）
    const text =
      placement === 'column_inline_upper'
        ? eligibleBanners(base, placement).find((c) => c.kind === 'text' && c.columnSlugs && !usedOffers.has(c.offerId))
        : undefined
    if (text) {
      selection[placement] = text
      usedOffers.add(text.offerId)
      usedCreatives.add(text.id)
      continue
    }
    const sizes = sizesFor(placement)
    if (!sizes.length) continue
    const candidates = eligibleBanners(base, placement)
      .filter((c) => typeRank(c.offerId) !== Infinity && !usedOffers.has(c.offerId) && !usedCreatives.has(c.id))
      .map((c, i) => ({ c, i }))
      .sort((a, b) => typeRank(a.c.offerId) - typeRank(b.c.offerId) || a.i - b.i)
      .map(({ c }) => c)
    const pick = sizes.map(([w, h]) => candidates.find((c) => c.width === w && c.height === h)).find(Boolean)
    if (!pick) continue
    selection[placement] = pick
    usedOffers.add(pick.offerId)
    usedCreatives.add(pick.id)
  }
  return selection
}
