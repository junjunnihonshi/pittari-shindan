/**
 * 選び方コラム・買い替え時期コラム（一覧・記事）。記事の内容は src/data/columns/ に書きます。
 */
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { BannerSlot, type BannerEventName, type BannerEventParams } from '../components/BannerSlot.tsx'
import { ColumnAd, ColumnCTA, ColumnRelated, type ColumnDiagnosisData } from '../components/ColumnParts.tsx'
import { Link } from '../components/Link.tsx'
import { categoryGroups } from '../config/categories.ts'
import { canonicalUrl, columnListMeta, columnMeta, diagnosisPath, replacementListMeta, usageListMeta } from '../config/seo.ts'
import { site } from '../config/site.ts'
import { allColumns, columnPath, columns, replacementColumns, usageColumns, type Column } from '../data/columns/index.ts'
import { getRelatedColumns } from '../data/columns/related.ts'
import { diagnoses, isDiagnosisEnabled } from '../data/diagnoses/index.ts'
import { parseColumnBody, type ColumnBlock } from '../lib/columnBody.ts'
import { normalizeSearchText, toSearchWords } from '../lib/diagnosisSearch.ts'
import { useSeo } from '../lib/seo.ts'
import { trackEvent } from '../lib/analytics.ts'
import { selectProductColumnBanners, type ProductColumnPlacement, type RowBannerLayout } from '../lib/banners.ts'
import '../product-column.css'
import '../shampoo-rails.css'
import { ProductImage } from '../components/ProductImage.tsx'
import { GROUP_LABELS, selectShampooAds, shampooAdCandidates, type ShampooAdProduct, type Slot } from '../lib/shampooAds.ts'

function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number)
  return `${y}年${m}月${d}日`
}

/**
 * 一覧カード用の短い表示名。title・H1・メタ情報は変えない。
 * 選び方コラムは正式タイトルの「｜」より前、買い替え時期・使い方コラムは shortTitle（例：洗濯機の寿命・買い替え時期）
 */
function cardTitle(c: Column): string {
  if (c.articleType) return c.shortTitle
  return c.title.split('｜')[0].trim() || c.title
}

/** 段落の中の「[文字](サイト内のURL)」をリンクにする（サイト外のURLはリンクにしない） */
const INLINE_LINK = /\[([^\]]+)\]\((?:https:\/\/pittari-shindan-navi\.com)?(\/[^)\s]*)\)/g
function renderInline(text: string) {
  if (!text.includes('](')) return text
  const parts: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(INLINE_LINK)) {
    const start = m.index ?? 0
    parts.push(text.slice(last, start))
    parts.push(
      <Link key={start} to={m[2]}>
        {m[1]}
      </Link>,
    )
    last = start + m[0].length
  }
  parts.push(text.slice(last))
  return parts
}

/** カテゴリ名 → categoryGroups の id（カードのアクセント色に使う） */
const groupIdByLabel = new Map(categoryGroups.map((g) => [g.label, g.id]))

/** 検索対象：タイトル・説明文・カテゴリ名・記事の検索用キーワードと、関連する診断の名前・検索用キーワード（ある場合） */
const searchTextBySlug = new Map(
  allColumns.map((c) => {
    const d = diagnoses.find((x) => x.id === c.relatedDiagnosisId)
    const parts = [c.title, c.shortTitle, c.description, c.category, ...(c.searchKeywords ?? []), d?.name, d?.itemName, ...(d?.searchKeywords ?? [])]
    return [c.slug, normalizeSearchText(parts.filter(Boolean).join(' '))]
  }),
)

/** 一覧ページの種類：選び方コラム（/column/）、買い替え時期コラム（/column/replacement/）、使い方コラム（/column/usage/） */
type ColumnListKind = 'guide' | 'replacement' | 'usage'
const listPages = {
  guide: {
    meta: columnListMeta,
    tab: '選び方コラム',
    title: '選び方コラム',
    lead: '家電や暮らしの商品を選ぶときに知っておきたいポイントを、わかりやすく解説します。',
    items: columns,
  },
  replacement: {
    meta: replacementListMeta,
    tab: '買い替え時期',
    title: '商品の寿命・使用期限・買い替え時期',
    lead: '家電の故障、家具や日用品の劣化、シャンプーなどの使用期限。毎日使う商品には、買い替えや交換を考えるタイミングがあります。\nこのページでは、45テーマの商品について、寿命や使用期限の目安、故障・劣化のサイン、買い替える前に確認したいポイントを紹介しています。',
    items: replacementColumns,
  },
  usage: {
    meta: usageListMeta,
    tab: '使い方・お手入れ',
    title: '使い方・お手入れ・トラブル対策',
    lead: '商品を快適に使うためには、購入後の使い方やお手入れも大切です。\nこのページでは、設定方法、掃除、電気代、トラブルへの対処など、毎日の暮らしで役立つ情報を紹介しています。',
    items: usageColumns,
  },
} as const

/** 記事が掲載される一覧（パンくず・BreadcrumbList に使う） */
function listPageFor(c: Column) {
  return listPages[c.articleType ?? 'guide']
}

const ALL = 'all'
const EMPTY_MESSAGE = '該当する記事がありません。検索条件を変更してください。'

export function ColumnListPage({ kind }: { kind: ColumnListKind }) {
  const page = listPages[kind]
  useSeo(page.meta)
  const list = useMemo(() => [...page.items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), [page])
  // カテゴリは既存の分類の順に、記事があるものだけを並べる（分類にないカテゴリ名は末尾に追加）
  const categories = useMemo(() => {
    const labels = [...categoryGroups.map((g) => g.label), ...list.map((c) => c.category)]
    return [...new Set(labels)]
      .map((label) => ({ label, count: list.filter((c) => c.category === label).length }))
      .filter((c) => c.count > 0)
  }, [list])

  // 絞り込み UI はブラウザでだけ表示する。プリレンダリング・JavaScript 無効時は全記事のリンクがそのまま並ぶ
  const [canFilter] = useState(() => typeof window !== 'undefined')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const words = useMemo(() => toSearchWords(query), [query])
  const filtering = words.length > 0 || category !== ALL
  const visible = list.filter(
    (c) => (category === ALL || c.category === category) && words.every((w) => searchTextBySlug.get(c.slug)?.includes(w)),
  )
  const reset = () => {
    setQuery('')
    setCategory(ALL)
  }

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">トップ</Link>
          </li>
          <li aria-current="page">{page.tab}</li>
        </ol>
      </nav>
      <section className="column-list" aria-labelledby="column-list-title">
        <h1 id="column-list-title" className="column-list__title">
          {page.title}
        </h1>
        {page.lead.split('\n').map((t) => (
          <p key={t} className="column-list__lead">{t}</p>
        ))}
        <nav className="column-tabs" aria-label="コラムの種類">
          {(Object.keys(listPages) as ColumnListKind[]).map((k) => (
            <Link key={k} to={listPages[k].meta.path} className="column-tabs__tab" aria-current={k === kind ? 'page' : undefined}>
              {/* スマホでは「・」の後ろで折り返す（例：使い方・／お手入れ） */}
              <span className="column-tabs__label">
                {listPages[k].tab.split('・').map((part, i) => (
                  <Fragment key={i}>
                    {i > 0 && (
                      <>
                        ・<wbr />
                      </>
                    )}
                    {part}
                  </Fragment>
                ))}
              </span>
              <span className="column-tabs__count">{listPages[k].items.length}</span>
            </Link>
          ))}
        </nav>
        {canFilter && (
          <div className="column-filter">
            <div className="search-box column-filter__search" role="search">
              <label htmlFor="column-search" className="visually-hidden">
                コラムを検索
              </label>
              <span className="search-box__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input
                id="column-search"
                type="search"
                className="search-box__input"
                placeholder="記事を検索（例：掃除機、電気代）"
                autoComplete="off"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setQuery('')
                }}
              />
              {query !== '' && (
                <button
                  type="button"
                  className="search-box__clear"
                  aria-label="検索語を消す"
                  onClick={() => {
                    setQuery('')
                    document.getElementById('column-search')?.focus()
                  }}
                >
                  ×
                </button>
              )}
            </div>
            <div className="column-filter__cats" role="group" aria-label="カテゴリで絞り込む">
              {[{ label: 'すべて', value: ALL, count: list.length }, ...categories.map((c) => ({ ...c, value: c.label }))].map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className="column-filter__cat"
                  aria-pressed={category === c.value}
                  onClick={() => setCategory(c.value)}
                >
                  {c.label}
                  <span className="column-filter__cat-count">{c.count}</span>
                </button>
              ))}
            </div>
            <div className="column-filter__status">
              <p role="status">
                {filtering ? (
                  <>
                    <strong>{visible.length}</strong>件の記事が見つかりました
                  </>
                ) : (
                  <>
                    すべての記事（<strong>{list.length}</strong>件）を表示しています
                  </>
                )}
              </p>
              {filtering && (
                <button type="button" className="column-filter__reset" onClick={reset}>
                  条件をリセット
                </button>
              )}
            </div>
          </div>
        )}
        {visible.length > 0 ? (
          <ul className="column-grid">
            {visible.map((c) => (
              <li key={c.slug}>
                <Link to={columnPath(c.slug)} className="column-entry" data-group={groupIdByLabel.get(c.category)}>
                  <span className="column-entry__category">{c.category}</span>
                  <span className="column-entry__title">{cardTitle(c)}</span>
                  <span className="column-entry__desc">{c.description}</span>
                  <span className="column-entry__more">
                    記事を読む <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="search-empty column-empty">
            <p>{EMPTY_MESSAGE}</p>
            <button type="button" className="button button--ghost" onClick={reset}>
              条件をリセット
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

/**
 * 「よくある質問」の章では、質問（H3）とその直後の回答の段落を1組にまとめる（表示上の枠付けだけに使う）。
 * 回答は段落だけを対象にし、表・リスト・診断ボタン・次の見出しが来たらそこで区切る
 */
function groupFaq(blocks: ColumnBlock[]): { block: ColumnBlock; index: number; answers?: { text: string }[] }[] {
  const out: { block: ColumnBlock; index: number; answers?: { text: string }[] }[] = []
  let inFaq = false
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    if (b.type === 'h2') inFaq = b.text.includes('よくある質問')
    if (inFaq && b.type === 'h3') {
      const answers: { text: string }[] = []
      for (let next = blocks[i + 1]; next?.type === 'p'; next = blocks[i + 1]) {
        answers.push(next)
        i++
      }
      out.push({ block: b, index: i - answers.length, answers })
      continue
    }
    out.push({ block: b, index: i })
  }
  return out
}

/** 記事の構造化データ（Article・BreadcrumbList）。値はすべて表示中の記事データと一致させる（画像・更新日は記録がないため入れない） */
function articleJsonLd(column: Column): string {
  const url = canonicalUrl(columnPath(column.slug))
  const operator = { '@type': 'Organization', name: site.operator.name, url: canonicalUrl('/about/') }
  const data = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: column.title,
      description: column.description,
      url,
      mainEntityOfPage: url,
      datePublished: column.publishedAt,
      inLanguage: 'ja',
      articleSection: column.category,
      author: operator,
      publisher: { '@type': 'Organization', name: site.name, url: canonicalUrl('/') },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'トップ', item: canonicalUrl('/') },
        { '@type': 'ListItem', position: 2, name: listPageFor(column).tab, item: canonicalUrl(listPageFor(column).meta.path) },
        { '@type': 'ListItem', position: 3, name: column.shortTitle, item: url },
      ],
    },
  ]
  // </script> などで閉じられないよう < をエスケープする
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/** 記事の画像（装飾。alt は空）：シャンプーの記事は専用、ほかはカテゴリ共通（ペットなど画像のないカテゴリは出さない） */
const heroArtByGroup: Partial<Record<string, string>> = { life: 'living', kitchen: 'kitchen', beauty: 'beauty', digital: 'digital', travel: 'travel' }
function heroArt(column: Column, productKey: string | undefined): string | undefined {
  const name = productKey === 'shampoo-how-to-choose' ? 'shampoo' : heroArtByGroup[groupIdByLabel.get(column.category) ?? '']
  return name ? `/images/product-columns/${name}.svg` : undefined
}

/** ブロックの文字数（中間CTAの位置を本文の文字数の割合で決める） */
function blockLength(b: ColumnBlock): number {
  if (b.type === 'ul' || b.type === 'ol') return b.items.join('').length
  if (b.type === 'table') return [b.caption, ...b.head, ...b.rows.flat(), ...b.notes].join('').length
  return 'text' in b ? b.text.length : 0
}

/**
 * 診断の案内の位置（本文の段落・見出しは変えない）。
 * mid：最初・最後の見出しを除く見出しのうち、本文の40〜60%に入り50%に近いものの直前（無ければ50%に最も近い見出し）。
 * end：「まとめ」の見出しの節の最後（無ければ本文の最後）の直後
 */
function ctaPositions(blocks: ColumnBlock[]): { mid?: number; end: number } {
  const total = blocks.reduce((s, b) => s + blockLength(b), 0) || 1
  let acc = 0
  const starts = blocks.map((b) => {
    const at = acc / total
    acc += blockLength(b)
    return at
  })
  const h2 = blocks.flatMap((b, i) => (b.type === 'h2' ? [i] : []))
  const inner = h2.slice(1, -1)
  const inRange = inner.filter((i) => starts[i] >= 0.4 && starts[i] <= 0.6)
  const byDist = (a: number, b: number) => Math.abs(starts[a] - 0.5) - Math.abs(starts[b] - 0.5)
  const mid = [...(inRange.length ? inRange : inner)].sort(byDist)[0]
  const matome = h2.find((i) => blocks[i].type === 'h2' && blocks[i].text.startsWith('まとめ'))
  const next = matome === undefined ? undefined : h2.find((i) => i > matome)
  return { mid, end: next === undefined ? blocks.length - 1 : next - 1 }
}

/** 関連記事（最大4件・自分を除く）：同じ商品の選び方・買い替え時期・使い方 → 既存の関連付け → 同じカテゴリ */
function relatedLinks(column: Column, productKey: string | undefined): { title: string; href: string }[] {
  const sameProduct = productKey ? allColumns.filter((c) => c.slug === productKey || c.guideSlug === productKey) : []
  const curated = productKey ? getRelatedColumns(productKey) : []
  const sameCategory = allColumns.filter((c) => c.category === column.category)
  const picked = [...sameProduct, ...curated, ...sameCategory].filter((c) => c.slug !== column.slug)
  return [...new Map(picked.map((c) => [c.slug, c])).values()].slice(0, 4).map((c) => ({ title: cardTitle(c), href: columnPath(c.slug) }))
}

/** シャンプー記事の左右の楽天商品広告の1枠（PR・分類・商品名・楽天市場へ移動することを表示。価格・順位は出さない） */
function ShampooAdUnit({ slot, placement }: { slot: Slot<ShampooAdProduct>; placement: 'sidebar_left' | 'sidebar_right' }) {
  const p = slot.product.product
  return (
    <aside className="shampoo-ad-unit" aria-label="広告">
      <p className="shampoo-ad-unit__label">
        <span className="shampoo-ad-unit__pr">PR</span>楽天市場の商品
      </p>
      <p className="shampoo-ad-unit__group">{GROUP_LABELS[slot.group]}</p>
      <a
        className="shampoo-ad-unit__link"
        href={p.rakutenUrl}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        onClick={() => trackEvent('affiliate_click', { diagnosis_id: 'shampoo', product_id: p.id, shop: 'rakuten', page_type: 'product_column', placement })}
      >
        <ProductImage src={p.imageUrl} alt={p.name} icon="🧴" />
        <span className="shampoo-ad-unit__name">{p.name}</span>
        <span className="shampoo-ad-unit__cta">
          楽天市場で見る<span className="visually-hidden">（新しいタブで開きます）</span>
        </span>
      </a>
    </aside>
  )
}

/** 左右の商品広告がある記事だけ、本文と左右のレールを並べる枠で包む（ほかの記事の HTML は変えない） */
function ShampooAdLayout({ on, children }: { on: boolean; children: ReactNode }) {
  return on ? <div className="shampoo-ad-layout">{children}</div> : <>{children}</>
}

/** 広告を出すカテゴリ（ネット回線の素材と関連が強いデジタルだけ。美容・旅行などには無理に出さない） */
const AD_GROUPS = ['digital']
const AD_MOBILE_MAX = 767

export function ColumnArticlePage({ column }: { column: Column }) {
  useSeo(columnMeta(column))
  const blocks = parseColumnBody(column.body)
  const toc = blocks.flatMap((b) => (b.type === 'h2' ? [b] : []))
  const firstH2 = blocks.findIndex((b) => b.type === 'h2')
  const diagnosis = diagnoses.find((d) => d.id === column.relatedDiagnosisId && isDiagnosisEnabled(d))
  // 目次は <details> で折り畳める。初期 HTML では開いた状態（JavaScript 無効でも見える）、スマホのブラウザでは閉じて表示する
  const tocInitiallyOpen = typeof window === 'undefined' || !window.matchMedia('(max-width: 639px)').matches
  // 同じ商品の記事のまとまり（選び方コラムの slug）
  const productKey = column.articleType ? column.guideSlug : column.slug
  const art = heroArt(column, productKey)
  const related = relatedLinks(column, productKey)
  // 診断の案内（上部・中間・末尾の3か所）。本文の「→」行の診断ボタンと導入の控えめなリンクは、この3か所に置き換える
  const ctaDiagnosis: ColumnDiagnosisData | undefined = diagnosis
    ? { name: diagnosis.name.replace(/診断$/, ''), href: diagnosisPath(diagnosis.slug), description: diagnosis.shortDescription, questionCount: diagnosis.questions.length }
    : undefined
  const { mid: midIndex, end: endIndex } = ctaPositions(blocks)
  // 広告（デジタルの記事だけ）。最初の表示では高さだけ確保し、表示後に本文の幅を測って選ぶ
  const showAds = AD_GROUPS.includes(groupIdByLabel.get(column.category) ?? '') && !!ctaDiagnosis
  const [adLayout, setAdLayout] = useState<RowBannerLayout | null>(null)
  useEffect(() => {
    if (!showAds) return
    const measure = () => {
      const el = articleRef.current?.querySelector('.pc-ad__grid')
      if (!el) return
      const next = { contentWidth: Math.floor(el.getBoundingClientRect().width), mobile: window.innerWidth <= AD_MOBILE_MAX, viewportWidth: document.documentElement.clientWidth, viewportHeight: window.innerHeight }
      setAdLayout((prev) => (prev && prev.contentWidth === next.contentWidth && prev.mobile === next.mobile ? prev : next))
    }
    const frame = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
    }
  }, [showAds, column.slug])
  const ads = useMemo(() => (showAds && adLayout ? selectProductColumnBanners(adLayout) : null), [showAds, adLayout])
  // シャンプー記事だけ：左右の楽天商品広告（素材のない枠・レールは出さない）
  const shampooAds = selectShampooAds(columnPath(column.slug), shampooAdCandidates())
  const trackColumnBanner = (name: BannerEventName, params: BannerEventParams) => trackEvent(name, { page_type: 'product_column', article_slug: column.slug, ...params })
  const adRow = (placement: ProductColumnPlacement) =>
    !showAds || (ads && ads[placement].length === 0) ? null : (
      <ColumnAd placement={placement} reserve={!ads}>
        {ads?.[placement].map((c) => <BannerSlot key={c.id} creative={c} placement={placement} track={trackColumnBanner} />)}
      </ColumnAd>
    )
  // 比較表が枠からはみ出すとき（横スクロールできるとき）だけ案内を出す
  const articleRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const figures = [...(articleRef.current?.querySelectorAll<HTMLElement>('.column-table') ?? [])]
    const update = () => {
      for (const f of figures) {
        const s = f.querySelector<HTMLElement>('.column-table__scroll')
        if (s) f.dataset.overflow = String(s.scrollWidth > s.clientWidth + 1)
      }
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [column.slug])

  return (
    <div className="container page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd(column) }} />
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">トップ</Link>
          </li>
          <li>
            <Link to={listPageFor(column).meta.path}>{listPageFor(column).tab}</Link>
          </li>
          <li aria-current="page">{column.shortTitle}</li>
        </ol>
      </nav>
      <ShampooAdLayout on={shampooAds.left.length + shampooAds.right.length > 0}>
      {shampooAds.left.length > 0 && (
        <div className="shampoo-ad-rail shampoo-ad-rail--left">
          {shampooAds.left.map((s) => <ShampooAdUnit key={s.product.productKey} slot={s} placement="sidebar_left" />)}
        </div>
      )}
      <article className={`prose column-article pc-column${shampooAds.left.length + shampooAds.right.length > 0 ? ' shampoo-ad-main' : ''}`} ref={articleRef}>
        <header className="column-article__header pc-hero" id="column-top" style={art ? undefined : { gridTemplateColumns: '1fr' }}>
          <div>
            <span className="diagnosis-card__meta column-card__category pc-category">{column.category}</span>
            <h1>{column.title}</h1>
            <div className="pc-meta">
              <p className="column-article__date">
                公開日：{formatDate(column.publishedAt)}
                <span className="column-article__by">
                  編集：<Link to="/about/">{site.operator.name}</Link>
                </span>
              </p>
            </div>
          </div>
          {art && <img className="pc-art" src={art} alt="" width={320} height={240} decoding="async" />}
        </header>
        <div className="pc-body">
        {groupFaq(blocks).map(({ block: b, index: i, answers }) => {
          // 上部：導入の直後（最初の見出しの前）に診断の案内 → 広告 → 目次
          const quickCta =
            i === firstH2 && ctaDiagnosis ? (
              <>
                <ColumnCTA diagnosis={ctaDiagnosis} placement="column_top" />
                {adRow('product_column_top')}
              </>
            ) : i === midIndex && ctaDiagnosis ? (
              <>
                <ColumnCTA diagnosis={ctaDiagnosis} placement="column_mid" />
                {adRow('product_column_mid')}
              </>
            ) : null
          const before =
            i === firstH2 && toc.length > 0 ? (
              <nav className="column-toc pc-toc" aria-label="この記事の目次">
                <details key={column.slug} open={tocInitiallyOpen}>
                  <summary className="column-toc__title">
                    この記事の目次<span className="column-toc__count">{toc.length}項目</span>
                    <span className="column-toc__toggle" aria-hidden="true">
                      <span className="column-toc__toggle-open">目次を開く</span>
                      <span className="column-toc__toggle-close">目次を閉じる</span>
                    </span>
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
          let el
          switch (b.type) {
            case 'h2':
              el = <h2 id={b.id}>{b.text}</h2>
              break
            case 'h3':
              el = <h3>{b.text}</h3>
              break
            case 'ul':
              el = (
                <ul>
                  {b.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )
              break
            case 'ol':
              el = (
                <ol>
                  {b.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
              )
              break
            case 'table':
              el = (
                <figure className="column-table" data-cols={b.head.length}>
                  <p className="column-table__hint" aria-hidden="true">
                    表は横にスクロールできます →
                  </p>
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
              // 本文の診断ボタンは上部・中間・末尾の案内に置き換える（同じ案内を重ねない）
              el = null
              break
            default:
              el = <p>{renderInline(b.text)}</p>
          }
          return (
            <Fragment key={i}>
              {quickCta}
              {before}
              {answers ? (
                <div className="column-faq">
                  {el}
                  {answers.map((a, k) => (
                    <p key={k}>{renderInline(a.text)}</p>
                  ))}
                </div>
              ) : (
                el
              )}
              {/* よくある質問の回答は質問とまとめて表示するため、回答を含むまとまりの後に出す */}
              {i <= endIndex && endIndex <= i + (answers?.length ?? 0) && ctaDiagnosis && (
                <>
                  <ColumnCTA diagnosis={ctaDiagnosis} placement="column_end" />
                  {adRow('product_column_end')}
                </>
              )}
            </Fragment>
          )
        })}
        </div>
        <ColumnRelated links={related} />
        <p className="column-backtop">
          <a href="#column-top">
            ページの先頭へ戻る<span aria-hidden="true"> ↑</span>
          </a>
        </p>
      </article>
      {shampooAds.right.length > 0 && (
        <div className="shampoo-ad-rail shampoo-ad-rail--right">
          {shampooAds.right.map((s) => <ShampooAdUnit key={s.product.productKey} slot={s} placement="sidebar_right" />)}
        </div>
      )}
      </ShampooAdLayout>
    </div>
  )
}
