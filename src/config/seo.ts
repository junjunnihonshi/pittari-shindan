/**
 * ページごとのSEO情報（title / description / canonical / OGP）。
 * - 診断ページのSEO情報は各診断ファイル（src/data/diagnoses/*.ts）の seo に書きます。
 * - このファイルはトップページや固定ページの情報と、共通の組み立てルールを持ちます。
 * ビルド時にもこのファイルを使って、ページごとのHTML・sitemap.xml・robots.txt を生成します。
 */
import { allColumns, columnPath, type Column } from '../data/columns/index.ts'
import { fixedCostColumnListPath, fixedCostColumnPath, publishedFixedCostColumns, type FixedCostColumn } from '../data/fixedCostColumns/index.ts'
import { electricityPath, internetPath, paidInternetPath } from '../data/fixedCosts/categories.ts'
import { enabledDiagnoses } from '../data/diagnoses/index.ts'
import type { Diagnosis } from '../types/diagnosis.ts'
import { hasContact, site } from './site.ts'

export interface PageMeta {
  path: string
  /** <title>（サイト名は自動では付けません。そのまま使われます） */
  title: string
  description: string
  ogType?: 'website' | 'article'
  ogImage?: string
  /** true なら検索結果に表示させない（noindex） */
  noindex?: boolean
  /** sitemap.xml の優先度 */
  priority?: number
}

/** 電気代診断（商品診断とは別の専用ページ） */
export const electricityMeta: PageMeta = {
  path: electricityPath,
  title: '電気代ピッタリ診断｜あなたの見直し優先度を無料チェック',
  description:
    '世帯人数、毎月の電気代、在宅時間、オール電化、EVなど8つの質問から、電気代の見直し優先度と確認したい料金プランのタイプを診断します。',
  priority: 0.9,
}

/** ネット回線診断（商品診断とは別の専用ページ） */
export const internetMeta: PageMeta = {
  path: internetPath,
  title: 'ネット回線ピッタリ診断｜光回線・WiMAX・ホームルーターをかんたんチェック',
  description:
    '住まい、工事の可否、利用人数、ゲームや在宅勤務、引越し予定など8つの質問から、あなたに合いやすいネット回線のタイプを無料で診断します。',
  priority: 0.9,
}

/** 有料広告からの流入専用のネット回線診断。検索結果・sitemap には載せない */
export const paidInternetMeta: PageMeta = {
  path: paidInternetPath,
  title: 'ネット回線ピッタリ診断｜光回線・WiMAX・ホームルーターをかんたんチェック',
  description: internetMeta.description,
  noindex: true,
}

/** 商品選び診断の一覧 */
export const productDiagnosisListPath = '/diagnosis/'

export const productDiagnosisListMeta: PageMeta = {
  path: productDiagnosisListPath,
  title: '商品選び診断｜家電・生活用品をかんたんチェック',
  description: '家電や生活用品について、使い方や希望条件から自分に合う商品候補を診断できます。無料・会員登録不要。',
  priority: 0.8,
}

/** 固定ページの SEO 情報 */
export const staticPages: PageMeta[] = [
  {
    path: '/',
    title: `${site.name}｜${site.tagline}`,
    description: site.description,
    priority: 1.0,
  },
  electricityMeta,
  internetMeta,
  paidInternetMeta,
  productDiagnosisListMeta,
  { path: '/about/', title: `運営者情報｜${site.name}`, description: `${site.name}の運営者情報です。`, priority: 0.3 },
  { path: '/privacy/', title: `プライバシーポリシー｜${site.name}`, description: `${site.name}のプライバシーポリシーです。`, priority: 0.3 },
  { path: '/disclaimer/', title: `免責事項｜${site.name}`, description: `${site.name}の免責事項です。`, priority: 0.3 },
  // お問い合わせ先が未設定の間は、検索エンジン・sitemap に載せない
  { path: '/contact/', title: `お問い合わせ｜${site.name}`, description: `${site.name}へのお問い合わせ方法のご案内です。`, priority: 0.3, noindex: !hasContact },
  { path: '/ads/', title: `広告掲載について｜${site.name}`, description: `${site.name}における広告（アフィリエイトプログラム・ディスプレイ広告）の利用についてのご案内です。`, priority: 0.3 },
]

export const notFoundMeta: PageMeta = {
  path: '/404',
  title: `ページが見つかりません｜${site.name}`,
  description: 'お探しのページは見つかりませんでした。',
  noindex: true,
}

/** 診断ページのパス。正規URL（canonical・sitemap）と同じ末尾 / ありの形にし、内部リンクで 308 リダイレクトが起きないようにする */
export function diagnosisPath(slug: string): string {
  return `/diagnosis/${slug}/`
}

/** 準備中（enabled: false）の診断ページ。検索エンジンには載せない */
export function comingSoonMeta(d: Diagnosis): PageMeta {
  return {
    path: diagnosisPath(d.slug),
    title: `${d.name}（準備中）｜${site.name}`,
    description: `${d.name}は現在準備中です。`,
    noindex: true,
  }
}

export const columnListMeta: PageMeta = {
  path: '/column/',
  title: `選び方コラム｜${site.name}`,
  description: `家電や暮らしの商品を選ぶときに知っておきたいポイントを、わかりやすく解説する${site.name}の選び方コラムです。`,
  priority: 0.6,
}

export const replacementListMeta: PageMeta = {
  path: '/column/replacement/',
  title: `商品の寿命・使用期限・買い替え時期｜${site.name}`,
  description: '家電・家具・日用品など45テーマの寿命・使用期限・買い替え時期を解説。故障や劣化のサイン、交換の目安、修理と買い替えの判断、処分方法まで確認できるコラム一覧です。',
  priority: 0.6,
}

export const usageListMeta: PageMeta = {
  path: '/column/usage/',
  title: `使い方・お手入れ・トラブル対策｜${site.name}`,
  description: '家電や生活用品の使い方、お手入れ、掃除、接続トラブル、電気代などを解説。Wi-Fiルーター、加湿器、除湿機をはじめ、毎日の暮らしに役立つ記事を紹介します。',
  priority: 0.6,
}

export function columnMeta(c: Column): PageMeta {
  return { path: columnPath(c.slug), title: c.title, description: c.description, ogType: 'article', priority: 0.6 }
}

/** 固定費見直しコラムの一覧。公開中の記事が1本もない間は、検索エンジン・sitemap に載せない */
export const fixedCostColumnListMeta: PageMeta = {
  path: fixedCostColumnListPath,
  title: `固定費見直しコラム｜${site.name}`,
  description: `ネット回線や電気代など、毎月の固定費を見直すときに知っておきたいポイントを解説する${site.name}のコラムです。`,
  priority: 0.6,
  noindex: publishedFixedCostColumns.length === 0,
}

/** 固定費見直しコラムの記事（公開中の記事だけ。下書きは getAllPages にも入れない） */
export function fixedCostColumnMeta(c: FixedCostColumn): PageMeta {
  return { path: fixedCostColumnPath(c.slug), title: c.title, description: c.description, ogType: 'article', ogImage: c.image?.src, priority: 0.6 }
}

/** サイト内の全ページ（404・準備中の診断を除く）。sitemap.xml とページ別HTMLの生成に使用 */
export function getAllPages(): PageMeta[] {
  return [
    ...staticPages,
    columnListMeta,
    replacementListMeta,
    usageListMeta,
    ...allColumns.map(columnMeta),
    fixedCostColumnListMeta,
    ...publishedFixedCostColumns.map(fixedCostColumnMeta),
    ...enabledDiagnoses.map<PageMeta>((d) => ({
      path: diagnosisPath(d.slug),
      title: d.seo.title,
      description: d.seo.description,
      ogImage: d.seo.ogImage,
      ogType: 'article',
      priority: 0.8,
    })),
  ]
}

export function findPageMeta(path: string): PageMeta | undefined {
  return getAllPages().find((p) => p.path === path)
}

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl
  const base = site.url.replace(/\/+$/, '')
  return `${base}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

/**
 * 検索エンジン向けの正規URL（canonical・og:url・sitemap.xml で共通に使う）。
 * 診断ページは dist/diagnosis/<slug>/index.html として配信され、Cloudflare Pages は末尾 / なしのURLを
 * 末尾 / ありへ 308 リダイレクトするため、最終的に表示されるURL（末尾 / あり）に揃える。
 * サイト内のリンクや画面の切り替え（diagnosisPath）は変えない。
 */
export function canonicalUrl(path: string): string {
  const p = path.startsWith('/diagnosis/') && !path.endsWith('/') ? `${path}/` : path
  return absoluteUrl(p)
}

/** <head> に入れるタグの一覧（ビルド時HTML生成・ブラウザでの更新の両方で使用） */
export function buildHeadTags(meta: PageMeta): { tag: 'meta' | 'link'; attrs: Record<string, string> }[] {
  const url = canonicalUrl(meta.path)
  const image = meta.ogImage || site.ogImage
  const tags: { tag: 'meta' | 'link'; attrs: Record<string, string> }[] = [
    { tag: 'meta', attrs: { name: 'description', content: meta.description } },
    { tag: 'meta', attrs: { name: 'robots', content: meta.noindex ? 'noindex, follow' : 'index, follow' } },
    { tag: 'meta', attrs: { property: 'og:title', content: meta.title } },
    { tag: 'meta', attrs: { property: 'og:description', content: meta.description } },
    { tag: 'meta', attrs: { property: 'og:type', content: meta.ogType ?? 'website' } },
    { tag: 'meta', attrs: { property: 'og:url', content: url } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: site.name } },
    { tag: 'meta', attrs: { property: 'og:locale', content: 'ja_JP' } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' } },
  ]
  if (!meta.noindex) tags.push({ tag: 'link', attrs: { rel: 'canonical', href: url } })
  if (image) tags.push({ tag: 'meta', attrs: { property: 'og:image', content: absoluteUrl(image) } })
  if (site.twitter) tags.push({ tag: 'meta', attrs: { name: 'twitter:site', content: `@${site.twitter}` } })
  return tags
}
