/**
 * 固定費見直しコラム（一覧・記事）。記事の内容は src/data/fixedCostColumns/ に書く。
 * 商品の選び方コラム（ColumnPages.tsx）とは別のページで、本文の書式と見た目（prose・目次・表）だけを共通にしている。
 */
import { Fragment, type ReactNode } from 'react'
import { Link } from '../components/Link.tsx'
import { ElectricityIllustration, FixedCostHeroIllustration, InternetHeroIllustration } from '../components/SiteIllustrations.tsx'
import { canonicalUrl, fixedCostColumnListMeta, fixedCostColumnMeta } from '../config/seo.ts'
import { site } from '../config/site.ts'
import {
  fixedCostCategoryOf,
  fixedCostColumnCategories,
  fixedCostColumnListPath,
  fixedCostColumnPath,
  getRelatedFixedCostColumns,
  publishedFixedCostColumns,
  type FixedCostColumn,
  type FixedCostColumnCategoryId,
} from '../data/fixedCostColumns/index.ts'
import { electricityPath, internetPath } from '../data/fixedCosts/categories.ts'
import { parseColumnBody } from '../lib/columnBody.ts'
import { useSeo } from '../lib/seo.ts'

const LIST_TITLE = '固定費見直しコラム'

function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return `${y}年${m}月${d}日`
}

const categoryArt: Record<FixedCostColumnCategoryId, () => ReactNode> = {
  internet: () => <InternetHeroIllustration />,
  electricity: () => <ElectricityIllustration />,
}

/** 段落の中の「[文字](サイト内のURL)」をリンクにする（サイト外のURL・広告専用LPはリンクにしない） */
const INLINE_LINK = /\[([^\]]+)\]\((?:https:\/\/pittari-shindan-navi\.com)?(\/[^)\s]*)\)/g
function renderInline(text: string) {
  if (!text.includes('](')) return text
  const parts: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(INLINE_LINK)) {
    const start = m.index ?? 0
    parts.push(text.slice(last, start))
    parts.push(
      m[2].startsWith('/lp/') ? (
        m[1]
      ) : (
        <Link key={start} to={m[2]}>
          {m[1]}
        </Link>
      ),
    )
    last = start + m[0].length
  }
  parts.push(text.slice(last))
  return parts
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

function ColumnCard({ c, compact = false }: { c: FixedCostColumn; compact?: boolean }) {
  const category = fixedCostCategoryOf(c)
  return (
    <Link to={fixedCostColumnPath(c.slug)} className={`fc-card${compact ? ' fc-card--compact' : ''}`} data-category={c.category}>
      <span className="fc-card__meta">
        <span className="fc-chip">{category.label}</span>
        {c.publishedAt && <time dateTime={c.publishedAt}>{formatDate(c.publishedAt)}</time>}
      </span>
      <span className="fc-card__title">{c.shortTitle}</span>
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
                  <ColumnCard c={c} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}

export function FixedCostColumnArticlePage({ column }: { column: FixedCostColumn }) {
  useSeo(fixedCostColumnMeta(column))
  const category = fixedCostCategoryOf(column)
  const blocks = parseColumnBody(column.body)
  const toc = blocks.flatMap((b) => (b.type === 'h2' ? [b] : []))
  const firstH2 = blocks.findIndex((b) => b.type === 'h2')
  const related = getRelatedFixedCostColumns(column)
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
            <img src={column.image.src} alt={column.image.alt} width={column.image.width} height={column.image.height} />
          </figure>
        )}
        {blocks.map((b, i) => {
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
            case 'table':
              el = (
                <figure className="column-table" data-cols={b.head.length}>
                  <div className="column-table__scroll" role="region" aria-label={b.caption} tabIndex={0}>
                    <table>
                      <caption>{b.caption}</caption>
                      <thead>
                        <tr>
                          {b.head.map((h) => (
                            <th key={h} scope="col">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {b.rows.map((row) => (
                          <tr key={row[0]}>
                            {row.map((cell, j) =>
                              j === 0 ? (
                                <th key={j} scope="row">
                                  {cell}
                                </th>
                              ) : (
                                <td key={j}>{cell}</td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {b.notes.map((n) => (
                    <p key={n} className="column-table__note">
                      {n}
                    </p>
                  ))}
                </figure>
              )
              break
            case 'cta':
              el = (
                <p className="column-cta">
                  <Link to={category.diagnosisPath} className="button button--primary column-cta__button">
                    {b.text}
                    <span aria-hidden="true">→</span>
                  </Link>
                </p>
              )
              break
            default:
              el = <p>{renderInline(b.text)}</p>
          }
          return (
            <Fragment key={i}>
              {before}
              {el}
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
      {related.length > 0 && (
        <section className="fc-related" aria-labelledby="fc-related-title">
          <h2 id="fc-related-title">関連する固定費見直しコラム</h2>
          <ul className="fc-grid fc-grid--related">
            {related.map((c) => (
              <li key={c.slug}>
                <ColumnCard c={c} compact />
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="fc-back">
        <Link to={fixedCostColumnListPath}>{LIST_TITLE}の一覧へ →</Link>
      </p>
    </div>
  )
}
