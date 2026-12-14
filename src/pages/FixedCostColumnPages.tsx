/**
 * 固定費見直しコラム（一覧・記事）。記事の内容は src/data/fixedCostColumns/ に書く。
 * 商品の選び方コラム（ColumnPages.tsx）とは別のページで、見た目（prose・目次・表）のクラスだけを共通にしている。
 */
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { BannerSlot, type BannerEventName, type BannerEventParams } from '../components/BannerSlot.tsx'
import { Link } from '../components/Link.tsx'
import { ElectricityIllustration, FixedCostHeroIllustration, InternetHeroIllustration } from '../components/SiteIllustrations.tsx'
import { canonicalUrl, fixedCostColumnListMeta, fixedCostColumnMeta } from '../config/seo.ts'
import { site } from '../config/site.ts'
import { columnPath, getColumnBySlug } from '../data/columns/index.ts'
import {
  fixedCostCategoryOf,
  fixedCostColumnCategories,
  fixedCostColumnListPath,
  fixedCostColumnPath,
  getRelatedFixedCostColumns,
  publishedFixedCostColumns,
  columnAdCategory,
  columnAdLineTypes,
  type FixedCostColumn,
  type FixedCostColumnCategoryId,
} from '../data/fixedCostColumns/index.ts'
import { electricityPath, internetPath } from '../data/fixedCosts/categories.ts'
import { trackEvent } from '../lib/analytics.ts'
import { selectColumnBanners } from '../lib/banners.ts'
import { columnAdAnchors, parseFixedCostBody, splitInlineLinks } from '../lib/fixedCostColumnBody.ts'
import { useSeo } from '../lib/seo.ts'

const LIST_TITLE = '固定費見直しコラム'

/** スマホ（左右の広告枠なし）として扱う画面幅の上限（ネット回線診断と同じ） */
const AD_MOBILE_MAX = 767

interface ColumnAdLayout {
  vw: number
  articleLeft: number
  articleRight: number
  contentLeft: number
  contentWidth: number
  sideGutter: number
  mobile: boolean
}

/**
 * 記事の左右の余白と本文の幅を実測する（本文の幅は変えない）。最初の表示（プリレンダリング）では広告を出さず、表示後に測る。
 * 値が変わらなければ再描画しない
 */
function useColumnAdLayout(enabled: boolean): ColumnAdLayout | null {
  const [layout, setLayout] = useState<ColumnAdLayout | null>(null)
  useEffect(() => {
    if (!enabled) return
    const measure = () => {
      const article = document.querySelector('.fc-article')
      if (!article) return
      const r = article.getBoundingClientRect()
      const s = getComputedStyle(article)
      const vw = document.documentElement.clientWidth
      const contentLeft = r.left + parseFloat(s.paddingLeft)
      const next: ColumnAdLayout = {
        vw,
        articleLeft: Math.round(r.left),
        articleRight: Math.round(r.right),
        contentLeft: Math.round(contentLeft),
        contentWidth: Math.floor(r.right - parseFloat(s.paddingRight) - contentLeft),
        sideGutter: Math.floor(Math.min(r.left, vw - r.right)),
        mobile: vw <= AD_MOBILE_MAX,
      }
      setLayout((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    }
    const frame = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
    }
  }, [enabled])
  return enabled ? layout : null
}

function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return `${y}年${m}月${d}日`
}

const categoryArt: Record<FixedCostColumnCategoryId, () => ReactNode> = {
  internet: () => <InternetHeroIllustration />,
  electricity: () => <ElectricityIllustration />,
}

/** 文中のリンク。サイト内はページ内遷移、サイト外（参考情報）は新しいタブで開く。広告専用LPへのリンクは作らない */
function renderInline(text: string): ReactNode {
  const parts = splitInlineLinks(text, site.url.replace(/\/+$/, ''))
  if (parts.length === 1 && typeof parts[0] === 'string') return parts[0]
  return parts.map((p, i) =>
    typeof p === 'string' ? (
      <Fragment key={i}>{p}</Fragment>
    ) : p.external ? (
      <a key={i} href={p.href} target="_blank" rel="noopener noreferrer">
        {p.text}
      </a>
    ) : p.href.startsWith('/lp/') ? (
      <Fragment key={i}>{p.text}</Fragment>
    ) : (
      <Link key={i} to={p.href}>
        {p.text}
      </Link>
    ),
  )
}

/** JSON-LD（</script> で閉じられないよう < をエスケープする） */
function jsonLd(data: unknown) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: canonicalUrl(it.path) })),
  }
}

export function FixedCostColumnCard({ c, compact = false }: { c: FixedCostColumn; compact?: boolean }) {
  const category = fixedCostCategoryOf(c)
  return (
    <Link to={fixedCostColumnPath(c.slug)} className={`fc-card${compact ? ' fc-card--compact' : ''}`} data-category={c.category}>
      {c.image && !compact && (
        <span className="fc-card__thumb">
          <img src={c.image.src} alt="" width={c.image.width} height={c.image.height} loading="lazy" decoding="async" />
        </span>
      )}
      <span className="fc-card__meta">
        <span className="fc-chip">{category.label}</span>
        {c.publishedAt && <time dateTime={c.publishedAt}>{formatDate(c.publishedAt)}</time>}
      </span>
      <span className="fc-card__title">{c.title}</span>
      {!compact && <span className="fc-card__desc">{c.description}</span>}
      <span className="fc-card__more">
        記事を読む <span aria-hidden="true">→</span>
      </span>
    </Link>
  )
}

/** 診断への誘導（自然検索用の診断ページだけ。広告専用LPには誘導しない） */
function DiagnosisCta({ id }: { id: FixedCostColumnCategoryId }) {
  const category = fixedCostColumnCategories.find((g) => g.id === id)!
  return (
    <aside className="fc-cta" data-category={id} aria-labelledby={`fc-cta-${id}`}>
      <div className="fc-cta__art" aria-hidden="true">
        {categoryArt[id]()}
      </div>
      <div className="fc-cta__text">
        <p className="fc-cta__eyebrow">無料・8つの質問</p>
        <p className="fc-cta__title" id={`fc-cta-${id}`}>
          {category.ctaTitle}
        </p>
        <p className="fc-cta__lead">{category.ctaLead}</p>
        <Link to={category.diagnosisPath} className="fc-cta__button">
          {category.ctaButton}
          <span aria-hidden="true"> →</span>
        </Link>
      </div>
    </aside>
  )
}

export function FixedCostColumnListPage() {
  useSeo(fixedCostColumnListMeta)
  const groups = fixedCostColumnCategories
    .map((g) => ({ ...g, items: publishedFixedCostColumns.filter((c) => c.category === g.id) }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="container container--wide page fc-col">
      {jsonLd(breadcrumbLd([{ name: 'トップ', path: '/' }, { name: LIST_TITLE, path: fixedCostColumnListPath }]))}
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">トップ</Link>
          </li>
          <li aria-current="page">{LIST_TITLE}</li>
        </ol>
      </nav>
      <header className="fc-hero">
        <div className="fc-hero__text">
          <p className="fc-hero__eyebrow">ネット回線・電気代</p>
          <h1>{LIST_TITLE}</h1>
          <p className="fc-hero__lead">毎月かかるネット回線や電気代について、契約前に知っておきたいことや、見直しのときに確認したいポイントを解説します。</p>
        </div>
        <div className="fc-hero__art" aria-hidden="true">
          <FixedCostHeroIllustration />
        </div>
      </header>

      {groups.length > 1 && (
        <nav aria-label="カテゴリから探す">
          <ul className="fc-tabs">
            {groups.map((g) => (
              <li key={g.id}>
                <a href={`#fc-${g.id}`}>
                  {g.label}
                  <span className="fc-tabs__count">{g.items.length}記事</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {groups.length === 0 ? (
        <section className="fc-empty" aria-labelledby="fc-empty-title">
          <h2 id="fc-empty-title">記事を準備中です</h2>
          <p>公開までのあいだは、診断で見直しのポイントを確認できます。</p>
          <div className="fc-empty__links">
            <Link to={internetPath}>ネット回線診断 →</Link>
            <Link to={electricityPath}>電気代診断 →</Link>
          </div>
        </section>
      ) : (
        groups.map((g) => (
          <section className="fc-section" id={`fc-${g.id}`} key={g.id} aria-labelledby={`fc-${g.id}-title`}>
            <div className="fc-section__heading">
              <h2 id={`fc-${g.id}-title`}>{g.label}</h2>
              <span className="fc-section__count">{g.items.length}記事</span>
            </div>
            <ul className="fc-grid">
              {g.items.map((c) => (
                <li key={c.slug}>
                  <FixedCostColumnCard c={c} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      {groups.length > 0 && <DiagnosisCta id="internet" />}
    </div>
  )
}

export function FixedCostColumnArticlePage({ column }: { column: FixedCostColumn }) {
  useSeo(fixedCostColumnMeta(column))
  const category = fixedCostCategoryOf(column)
  const blocks = parseFixedCostBody(column.body)
  const toc = blocks.flatMap((b) => (b.type === 'h2' ? [b] : []))
  const firstH2 = blocks.findIndex((b) => b.type === 'h2')
  const related = getRelatedFixedCostColumns(column)
  const guideColumns = (column.relatedColumnSlugs ?? []).flatMap((s) => getColumnBySlug(s) ?? [])
  const url = canonicalUrl(fixedCostColumnPath(column.slug))
  const operator = { '@type': 'Organization', name: site.operator.name, url: canonicalUrl('/about/') }
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: column.title,
    description: column.description,
    url,
    mainEntityOfPage: url,
    datePublished: column.publishedAt,
    ...(column.updatedAt ? { dateModified: column.updatedAt } : {}),
    ...(column.image ? { image: canonicalUrl(column.image.src) } : {}),
    inLanguage: 'ja',
    articleSection: category.label,
    author: operator,
    publisher: { '@type': 'Organization', name: site.name, url: canonicalUrl('/') },
  }
  const crumbs = breadcrumbLd([
    { name: 'トップ', path: '/' },
    { name: LIST_TITLE, path: fixedCostColumnListPath },
    { name: column.shortTitle, path: fixedCostColumnPath(column.slug) },
  ])
  let tableCount = 0

  // バナー広告（ネット回線の記事だけ）：本文前半・本文後半・記事下部に1枠ずつ、余白が十分なら左右に1枠ずつ。広告は本文データとは別に、表示後に選ぶ
  // 電気代の記事は電気代カテゴリの広告（回線タイプで絞らない）。ネット回線の記事は従来どおり
  const adCategory = columnAdCategory(column)
  const lineTypes = adCategory === 'electricity' ? 'all' : columnAdLineTypes(column)
  const adLayout = useColumnAdLayout(lineTypes !== null)
  const anchors = useMemo(() => (column.bodyAds === false ? {} : columnAdAnchors(blocks, column.midCta?.beforeHeading)), [column.slug]) // eslint-disable-line react-hooks/exhaustive-deps
  const adKey = adLayout ? `${adLayout.sideGutter}:${adLayout.contentWidth}:${adLayout.mobile}` : ''
  const banners = useMemo(
    () => (adLayout && lineTypes ? selectColumnBanners({ sideGutter: adLayout.sideGutter, contentWidth: adLayout.contentWidth, mobile: adLayout.mobile, lineTypes, category: adCategory, slug: column.slug, bottomOnly: column.bodyAds === false }) : {}),
    [adKey, column.slug], // eslint-disable-line react-hooks/exhaustive-deps
  )
  // 計測：既存の banner_impression / banner_click に、ページの種類と記事の slug を付けて送る（診断ページの計測は変えない）
  const trackColumnBanner = (name: BannerEventName, params: BannerEventParams) => trackEvent(name, { page_type: 'fixed_cost_column', article_slug: column.slug, ...params })
  const sideAds =
    adLayout && (banners.column_left || banners.column_right) ? (
      <div className="fc-ad-sides">
        {(['left', 'right'] as const).map((side) => {
          const c = side === 'left' ? banners.column_left : banners.column_right
          if (!c) return null
          const x = side === 'left' ? (adLayout.articleLeft - c.width) / 2 : adLayout.articleRight + (adLayout.vw - adLayout.articleRight - c.width) / 2
          return (
            <BannerSlot
              key={`column_${side}-${c.id}`}
              creative={c}
              placement={side === 'left' ? 'column_left' : 'column_right'}
              track={trackColumnBanner}
              className="fc-ad-side"
              style={{ left: Math.round(x - adLayout.contentLeft), width: c.width }}
            />
          )
        })}
      </div>
    ) : null

  return (
    <div className="container page fc-col">
      {jsonLd([article, crumbs])}
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">トップ</Link>
          </li>
          <li>
            <Link to={fixedCostColumnListPath}>{LIST_TITLE}</Link>
          </li>
          <li aria-current="page">{column.shortTitle}</li>
        </ol>
      </nav>
      <article className="prose column-article fc-article">
        <header className="column-article__header fc-article__header" id="column-top">
          <span className="fc-chip">{category.label}</span>
          <h1>{column.title}</h1>
          <p className="column-article__date">
            {column.publishedAt && <>公開日：{formatDate(column.publishedAt)}</>}
            {column.updatedAt && <span className="fc-article__updated">更新日：{formatDate(column.updatedAt)}</span>}
            <span className="column-article__by">
              編集：<Link to="/about/">{site.operator.name}</Link>
            </span>
          </p>
        </header>
        {column.image && (
          <figure className="fc-article__image">
            <img src={column.image.src} alt={column.image.alt} width={column.image.width} height={column.image.height} decoding="async" fetchPriority="high" />
            {column.image.caption && <figcaption>{column.image.caption}</figcaption>}
          </figure>
        )}
        {blocks.map((b, i) => {
          const midCta =
            column.midCta && b.type === (column.midCta.headingLevel === 3 ? 'h3' : 'h2') && b.text === column.midCta.beforeHeading ? (
              <aside className="fc-midcta" aria-label="診断のご案内">
                <p className="fc-midcta__lead">{column.midCta.lead}</p>
                <Link to={category.diagnosisPath} className="fc-midcta__link">
                  {category.midCtaButton}
                  <span aria-hidden="true"> →</span>
                </Link>
              </aside>
            ) : null
          const before =
            i === firstH2 && toc.length > 0 ? (
              <nav className="column-toc" aria-label="この記事の目次">
                <details open>
                  <summary className="column-toc__title">
                    この記事の目次<span className="column-toc__count">{toc.length}項目</span>
                  </summary>
                  <ol>
                    {toc.map((t) => (
                      <li key={t.id}>
                        <a href={`#${t.id}`}>{t.text}</a>
                      </li>
                    ))}
                  </ol>
                </details>
              </nav>
            ) : null
          const inlineImages = (position: 'before' | 'after') =>
            (b.type === 'h2' || b.type === 'h3') ? column.inlineImages?.filter((img) => img.heading === b.text && img.position === position).map((img) => (
              <figure className="fc-article__image" key={img.src}>
                <img src={img.src} alt={img.alt} width={img.width} height={img.height} loading="lazy" decoding="async" />
                {img.caption && <figcaption>{img.caption}</figcaption>}
              </figure>
            )) : null
          let el: ReactNode
          switch (b.type) {
            case 'h2':
              el = <h2 id={b.id}>{b.text}</h2>
              break
            case 'h3':
              el = <h3>{b.text}</h3>
              break
            case 'ul':
            case 'ol': {
              const List = b.type
              el = (
                <List>
                  {b.items.map((t) => (
                    <li key={t}>{renderInline(t)}</li>
                  ))}
                </List>
              )
              break
            }
            case 'quote':
              el = (
                <blockquote className="fc-quote">
                  <p>{renderInline(b.text)}</p>
                </blockquote>
              )
              break
            case 'table': {
              tableCount++
              el = (
                <figure className="column-table fc-table" data-cols={b.head.length}>
                  <div className="column-table__scroll" role="region" aria-label={`表${tableCount}：${b.head.join('・')}`} tabIndex={0}>
                    <table>
                      <thead>
                        <tr>
                          {b.head.map((h, j) => (
                            <th key={j} scope="col" style={{ textAlign: b.align[j] }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {b.rows.map((row, r) => (
                          <tr key={r}>
                            {row.map((cell, j) =>
                              j === 0 ? (
                                <th key={j} scope="row" style={{ textAlign: b.align[j] }}>
                                  {cell}
                                </th>
                              ) : (
                                <td key={j} style={{ textAlign: b.align[j] }}>
                                  {cell}
                                </td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </figure>
              )
              break
            }
            default:
              el = <p>{renderInline(b.text)}</p>
          }
          return (
            <Fragment key={i}>
              {midCta}
              {b.type === 'h2' && b.text === anchors.side && sideAds}
              {i === anchors.upperIndex && banners.column_inline_upper && (
                <BannerSlot
                  key={`column_inline_upper-${banners.column_inline_upper.id}`}
                  creative={banners.column_inline_upper}
                  placement="column_inline_upper"
                  track={trackColumnBanner}
                  className="fc-ad-inline"
                />
              )}
              {b.type === 'h2' && b.text === anchors.inline && banners.column_inline && (
                <BannerSlot
                  key={`column_inline-${banners.column_inline.id}`}
                  creative={banners.column_inline}
                  placement="column_inline"
                  track={trackColumnBanner}
                  className="fc-ad-inline"
                />
              )}
              {before}
              {inlineImages('before')}
              {el}
              {inlineImages('after')}
            </Fragment>
          )
        })}
        <DiagnosisCta id={column.category} />
        <p className="column-backtop">
          <a href="#column-top">
            ページの先頭へ戻る<span aria-hidden="true"> ↑</span>
          </a>
        </p>
      </article>
      {(related.length > 0 || guideColumns.length > 0) && (
        <section className="fc-related" aria-labelledby="fc-related-title">
          <h2 id="fc-related-title">関連する記事</h2>
          <ul className="fc-grid fc-grid--related">
            {related.map((c) => (
              <li key={c.slug}>
                <FixedCostColumnCard c={c} compact />
              </li>
            ))}
            {guideColumns.map((c) => (
              <li key={c.slug}>
                <Link to={columnPath(c.slug)} className="fc-card fc-card--compact" data-category="guide">
                  <span className="fc-card__meta">
                    <span className="fc-chip">{c.category}のコラム</span>
                  </span>
                  <span className="fc-card__title">{c.title.split('｜')[0]}</span>
                  <span className="fc-card__more">
                    記事を読む <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {banners.column_bottom && (
        <BannerSlot key={`column_bottom-${banners.column_bottom.id}`} creative={banners.column_bottom} placement="column_bottom" track={trackColumnBanner} className="fc-ad-bottom" />
      )}
      <p className="fc-back">
        <Link to={fixedCostColumnListPath}>{LIST_TITLE}の一覧へ →</Link>
      </p>
    </div>
  )
}
