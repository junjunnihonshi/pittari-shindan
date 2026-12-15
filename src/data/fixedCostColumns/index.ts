/**
 * 固定費見直しコラム（/columns/fixed-cost/）。商品の選び方コラム（/column/）とは別に管理する。
 *
 * 記事の追加手順（3本ずつ追加する場合も同じ）
 *   1. articles/ に記事ファイルを作る（既存ファイルをコピーし、slug・title・本文などを書き換える）
 *   2. 下の fixedCostColumns に import して追加する
 *   3. 本文とイラストがそろったら status を 'published' にし、publishedAt を入れる
 *   4. npm run check と npm run build を実行する（公開条件を満たさない記事はエラーで止まる）
 *
 * status が 'draft' の記事は、URL・一覧・sitemap.xml・プリレンダリングのどこにも出さない（本文のない記事や仮原稿を公開しない）。
 * 本文は Markdown（見出し・段落・箇条書き・引用・表・リンク。src/lib/fixedCostColumnBody.ts）。支給された最終稿の先頭の「# タイトル」行だけを除いて、そのまま入れる。
 * 記事末尾には、カテゴリの診断（ネット回線なら /diagnosis/internet/）への誘導が自動で入る。本文に同じボタンを書き足さない。
 */
import { electricityPath, internetPath } from '../fixedCosts/categories.ts'
import { apartmentFreeInternetSlow } from './articles/apartmentFreeInternetSlow.ts'
import { hikariConstructionFeeFree } from './articles/hikariConstructionFeeFree.ts'
import { homeRouterWindowPlacement } from './articles/homeRouterWindowPlacement.ts'
import { internetCancellationFeeBalance } from './articles/internetCancellationFeeBalance.ts'
import { internetSwitchingOrder } from './articles/internetSwitchingOrder.ts'
import { internetCashbackChecklist } from './articles/internetCashbackChecklist.ts'
import { internetMobileBundleDiscount } from './articles/internetMobileBundleDiscount.ts'
import { internetSlowAtNight } from './articles/internetSlowAtNight.ts'
import { internetUnusedOptions } from './articles/internetUnusedOptions.ts'
import { rentalHikariOutlet } from './articles/rentalHikariOutlet.ts'
import { rentalNoFiberConstruction } from './articles/rentalNoFiberConstruction.ts'
import { singlePersonTethering } from './articles/singlePersonTethering.ts'
import { winterElectricityBill } from './articles/winterElectricityBill.ts'
import { providerOnlySwitch } from './articles/providerOnlySwitch.ts'
import { fiberForFrequentMoves } from './articles/fiberForFrequentMoves.ts'
import { privateFiberVsHikariCollab } from './articles/privateFiberVsHikariCollab.ts'
import { apartmentVdslVsFiber } from './articles/apartmentVdslVsFiber.ts'
import { fiber1gVs10g } from './articles/fiber1gVs10g.ts'
import { singleLivingFiberVsHomeRouter } from './articles/singleLivingFiberVsHomeRouter.ts'
import { internetBeforeFiberInstallation } from './articles/internetBeforeFiberInstallation.ts'
import { wifiRouterRentalVsBuy } from './articles/wifiRouterRentalVsBuy.ts'
import { fiberSwitchLandlineNumber } from './articles/fiberSwitchLandlineNumber.ts'
import { homeRouterVsMobileWifi } from './articles/homeRouterVsMobileWifi.ts'
import { onlineGamePingInternet } from './articles/onlineGamePingInternet.ts'
import { fiberInitialContractCancellation } from './articles/fiberInitialContractCancellation.ts'
import { fiberEquipmentReturn } from './articles/fiberEquipmentReturn.ts'
import { homeRouterUnlimitedDataSpeedLimit } from './articles/homeRouterUnlimitedDataSpeedLimit.ts'
import { fiberIpv6ConnectionCheck } from './articles/fiberIpv6ConnectionCheck.ts'
import { familyFourInternetChoice } from './articles/familyFourInternetChoice.ts'
import { detachedHouseFiberChecklist } from './articles/detachedHouseFiberChecklist.ts'
import { internetLineSelectionGuide } from './articles/internetLineSelectionGuide.ts'
import { singlePersonElectricityBill } from './articles/singlePersonElectricityBill.ts'
import { electricityBillBreakdown } from './articles/electricityBillBreakdown.ts'
import { electricityContractAmperage } from './articles/electricityContractAmperage.ts'
import { newElectricityProvider } from './articles/newElectricityProvider.ts'
import { rentalElectricitySwitch } from './articles/rentalElectricitySwitch.ts'
import { allElectricHomeBill } from './articles/allElectricHomeBill.ts'

export type FixedCostColumnCategoryId = 'internet' | 'electricity'
/** バナー広告の回線タイプ（光回線・ホームルーター・モバイルWi-Fi） */
export type FixedCostAdLineType = 'fiber' | 'home-router' | 'mobile-wifi'

export interface FixedCostColumnCategory {
  id: FixedCostColumnCategoryId
  label: string
  /** 記事から誘導する診断（自然検索用ページ。広告専用LPには誘導しない） */
  diagnosisPath: string
  /** 記事末尾の診断への誘導 */
  ctaTitle: string
  ctaLead: string
  ctaButton: string
  /** 本文の中間の誘導のリンク文言 */
  midCtaButton: string
}

/** カテゴリ。表示順はこの配列の順番 */
export const fixedCostColumnCategories: FixedCostColumnCategory[] = [
  {
    id: 'internet',
    label: 'ネット回線',
    diagnosisPath: internetPath,
    ctaTitle: '自分に合うネット回線のタイプを確認する',
    ctaLead: '住まいや工事の可否、使い方など8つの質問から、光回線・ホームルーター・モバイルWi-Fiのどれが合いやすいかを無料で診断できます。',
    ctaButton: 'ネット回線診断をはじめる',
    midCtaButton: '無料でネット回線を診断する',
  },
  {
    id: 'electricity',
    label: '電気代',
    diagnosisPath: electricityPath,
    ctaTitle: '電気代の見直し優先度を確認する',
    ctaLead: '世帯人数や毎月の電気代、在宅時間などの質問から、見直しの優先度と確認したい料金プランのタイプを無料で診断できます。',
    ctaButton: '電気代診断をはじめる',
    midCtaButton: '無料で電気代を診断する',
  },
]

export interface FixedCostColumnImage {
  /** public/ 以下のパス（例：/images/columns/fixed-cost/xxx.webp）。支給されたイラストだけを使う */
  src: string
  alt: string
  width: number
  height: number
  /** 画像の下に出す注記（概念イラストであることの説明など。任意） */
  caption?: string
}

export interface FixedCostColumn {
  /** URL の一部（/columns/fixed-cost/<slug>/）。半角英小文字・数字・ハイフン */
  slug: string
  /** 記事タイトル（<title>・H1・Article の headline） */
  title: string
  /** パンくず・関連記事などで使う短いタイトル */
  shortTitle: string
  /** meta description・一覧カードの説明文 */
  description: string
  category: FixedCostColumnCategoryId
  /** draft：非公開（URL・一覧・sitemap に出さない） / published：公開 */
  status: 'draft' | 'published'
  /** 公開日（YYYY-MM-DD）。published のとき必須 */
  publishedAt?: string
  /** 更新日（YYYY-MM-DD）。内容を更新したときだけ入れる */
  updatedAt?: string
  /** 記事のメインイラスト（任意。OGP画像にも使う） */
  image?: FixedCostColumnImage
  /** 本文の見出しの前後に置く任意のイラスト */
  inlineImages?: (FixedCostColumnImage & { heading: string; position: 'before' | 'after' })[]
  /** 関連記事として優先して出す記事の slug（公開中の記事だけ表示。足りない分は同じカテゴリの新しい記事で補う） */
  relatedSlugs?: string[]
  /** あわせて案内する既存の商品コラム（/column/<slug>/）の slug。既存記事は変更しない */
  relatedColumnSlugs?: string[]
  /**
   * 記事に出すバナー広告の回線タイプ（前ほど優先）。'all' または未指定はネット回線全般。
   * ネット回線カテゴリの記事だけに広告を出す（電気代など他カテゴリの記事には、この指定があっても出さない）
   */
  adLineTypes?: FixedCostAdLineType[] | 'all'
  /**
   * false：本文中（本文前半・本文後半）と左右の広告を出さず、関連記事の下の記事下部の枠だけにする。
   * 解約手続きや相談窓口の案内の前後に申込を促す広告を置かないための記事別の例外（未指定は従来どおり）
   */
  bodyAds?: false
  /** 支給された最終稿（Markdown 全体）の SHA-256。npm run check で「# タイトル」＋本文と照合し、本文を改変していないことを確かめる */
  sourceSha256?: string
  /**
   * 本文の中間（全体の40〜60%付近）に出す診断への誘導（任意）。本文は変えず、beforeHeading の見出しの直前に表示する。
   * lead は承認済みの誘導文。リンク先はカテゴリの診断（自然検索用ページ）
   */
  midCta?: { lead: string; beforeHeading: string; headingLevel?: 3 }
  /** 本文（Markdown。最終稿をそのまま） */
  body: string
}

/** 登録順は自由（一覧は公開日の新しい順） */
export const fixedCostColumns: FixedCostColumn[] = [
  hikariConstructionFeeFree,
  rentalHikariOutlet,
  apartmentFreeInternetSlow,
  internetSwitchingOrder,
  internetCancellationFeeBalance,
  homeRouterWindowPlacement,
  singlePersonTethering,
  rentalNoFiberConstruction,
  internetSlowAtNight,
  internetUnusedOptions,
  internetMobileBundleDiscount,
  internetCashbackChecklist,
  winterElectricityBill,
  providerOnlySwitch,
  fiberForFrequentMoves,
  privateFiberVsHikariCollab,
  apartmentVdslVsFiber,
  fiber1gVs10g,
  singleLivingFiberVsHomeRouter,
  internetBeforeFiberInstallation,
  wifiRouterRentalVsBuy,
  fiberSwitchLandlineNumber,
  homeRouterVsMobileWifi,
  onlineGamePingInternet,
  fiberInitialContractCancellation,
  fiberEquipmentReturn,
  homeRouterUnlimitedDataSpeedLimit,
  fiberIpv6ConnectionCheck,
  familyFourInternetChoice,
  detachedHouseFiberChecklist,
  internetLineSelectionGuide,
  singlePersonElectricityBill,
  electricityBillBreakdown,
  electricityContractAmperage,
  newElectricityProvider,
  rentalElectricitySwitch,
  allElectricHomeBill,
]

export const fixedCostColumnListPath = '/columns/fixed-cost/'

export function fixedCostColumnPath(slug: string): string {
  return `${fixedCostColumnListPath}${slug}/`
}

export function fixedCostCategoryOf(c: Pick<FixedCostColumn, 'category'>): FixedCostColumnCategory {
  return fixedCostColumnCategories.find((g) => g.id === c.category) ?? fixedCostColumnCategories[0]
}

/** 公開中の記事（公開日の新しい順。同じ日は登録順） */
export const publishedFixedCostColumns: FixedCostColumn[] = fixedCostColumns
  .map((c, i) => ({ c, i }))
  .filter(({ c }) => c.status === 'published')
  .sort((a, b) => (b.c.publishedAt ?? '').localeCompare(a.c.publishedAt ?? '') || a.i - b.i)
  .map(({ c }) => c)

export function getPublishedFixedCostColumn(slug: string): FixedCostColumn | undefined {
  return publishedFixedCostColumns.find((c) => c.slug === slug)
}

/** 関連記事（最大 max 件）：指定の記事 → 同じカテゴリ → ほかのカテゴリの順。公開中の記事だけ */
export function getRelatedFixedCostColumns(column: FixedCostColumn, max = 3): FixedCostColumn[] {
  const others = publishedFixedCostColumns.filter((c) => c.slug !== column.slug)
  const picked = [
    ...(column.relatedSlugs ?? []).flatMap((s) => others.filter((c) => c.slug === s)),
    ...others.filter((c) => c.category === column.category),
    ...others,
  ]
  return [...new Map(picked.map((c) => [c.slug, c])).values()].slice(0, max)
}

/** 公開してよい本文か（仮原稿・空の本文を公開しないための最低条件） */
const PLACEHOLDER = /TODO|TBD|仮原稿|ダミー|ここに本文|lorem ipsum|xxx|〇〇〇/i
const MIN_BODY_LENGTH = 800

/**
 * データの確認（ビルド時と npm run check で使う）。問題があれば内容を返す。
 * fileExists を渡すと、イラストのファイルが public/ にあるかも確認する
 */
export function findFixedCostColumnProblems(list: FixedCostColumn[] = fixedCostColumns, fileExists?: (publicPath: string) => boolean): string[] {
  const problems: string[] = []
  const slugs = list.map((c) => c.slug)
  for (const c of list) {
    const at = `固定費コラム ${c.slug}`
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.slug)) problems.push(`${at}: slug は半角英小文字・数字・ハイフンで書いてください`)
    if (slugs.filter((s) => s === c.slug).length > 1) problems.push(`${at}: slug が重複しています`)
    if (!fixedCostColumnCategories.some((g) => g.id === c.category)) problems.push(`${at}: カテゴリ ${c.category} がありません`)
    if (!c.title.trim() || !c.shortTitle.trim()) problems.push(`${at}: title・shortTitle が空です`)
    if (c.status !== 'published') continue
    if (!c.publishedAt || !/^\d{4}-\d{2}-\d{2}$/.test(c.publishedAt)) problems.push(`${at}: publishedAt（YYYY-MM-DD）がありません`)
    if (c.updatedAt && (!/^\d{4}-\d{2}-\d{2}$/.test(c.updatedAt) || (c.publishedAt && c.updatedAt < c.publishedAt))) problems.push(`${at}: updatedAt が正しくありません`)
    if (!c.description.trim()) problems.push(`${at}: description が空です`)
    const body = c.body.trim()
    if (body.replace(/\s/g, '').length < MIN_BODY_LENGTH) problems.push(`${at}: 本文が短すぎます（${MIN_BODY_LENGTH}文字以上で公開）`)
    if ((body.match(/^## /gm) ?? []).length < 2) problems.push(`${at}: 本文に「## 見出し」が2つ以上必要です`)
    if (PLACEHOLDER.test(`${c.title}\n${c.description}\n${body}`)) problems.push(`${at}: 仮の文言が残っています`)
    if (/\/lp\//.test(body)) problems.push(`${at}: 広告専用LPへのリンクは入れられません`)
    if (c.image) {
      if (!c.image.src.startsWith('/') || !c.image.alt.trim() || !(c.image.width > 0 && c.image.height > 0)) problems.push(`${at}: image の src・alt・幅・高さを確認してください`)
      else if (fileExists && !fileExists(c.image.src)) problems.push(`${at}: イラスト ${c.image.src} が public/ にありません`)
    }
    for (const img of c.inlineImages ?? []) {
      if (!img.src.startsWith('/') || !img.alt.trim() || !(img.width > 0 && img.height > 0)) problems.push(`${at}: 本文画像の情報が不正です`)
      else if (fileExists && !fileExists(img.src)) problems.push(`${at}: イラスト ${img.src} が public/ にありません`)
      if (body.split('\n').filter((line) => line === `## ${img.heading}` || line === `### ${img.heading}`).length !== 1) problems.push(`${at}: 本文画像の見出し ${img.heading} が一意ではありません`)
    }
    for (const s of c.relatedSlugs ?? []) if (!slugs.includes(s)) problems.push(`${at}: relatedSlugs の ${s} がありません`)
  }
  return problems
}

/** 記事に出すバナー広告のカテゴリ（記事のカテゴリと同じ。ネット回線の記事にはネット回線の広告、電気代の記事には電気代の広告） */
export function columnAdCategory(c: Pick<FixedCostColumn, 'category'>): 'internet' | 'electricity' {
  return c.category
}

/** 記事に出すバナー広告の回線タイプ。ネット回線以外の記事は回線タイプで絞らない（null） */
export function columnAdLineTypes(c: Pick<FixedCostColumn, 'category' | 'adLineTypes'>): FixedCostAdLineType[] | 'all' | null {
  if (c.category !== 'internet') return null
  return c.adLineTypes ?? 'all'
}
