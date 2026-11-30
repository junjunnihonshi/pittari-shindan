import { useMemo, useState, type MouseEvent } from 'react'
import { DiagnosisCard } from '../components/DiagnosisCard.tsx'
import { Link } from '../components/Link.tsx'
import { ProductDiagnosisIllustration } from '../components/SiteIllustrations.tsx'
import { categoryGroups } from '../config/categories.ts'
import { productDiagnosisListMeta } from '../config/seo.ts'
import { enabledDiagnoses } from '../data/diagnoses/index.ts'
import { matchesDiagnosis, toSearchWords } from '../lib/diagnosisSearch.ts'
import { useSeo } from '../lib/seo.ts'

/** 商品選び診断の一覧（検索・カテゴリ・診断カード） */
export function ProductDiagnosisListPage() {
  useSeo(productDiagnosisListMeta)

  // 診断の検索。ビルド時のプリレンダリング（window なし）では検索バーを出さず、JavaScript 無効でも一覧はそのまま表示される
  const [canSearch] = useState(() => typeof window !== 'undefined')
  const [query, setQuery] = useState('')
  /** 最後に選んだカテゴリ（選択中の表示に使う。検索すると解除する） */
  const [category, setCategory] = useState('')
  const words = useMemo(() => toSearchWords(query), [query])
  const searching = words.length > 0
  // 一覧・検索とも公開中の診断だけを表示する（準備中の診断は出さない）
  const visible = searching ? enabledDiagnoses.filter((d) => matchesDiagnosis(d, words)) : enabledDiagnoses

  // カテゴリへ移動。検索で絞り込み中ならいったん解除してから移動する
  const jumpToCategory = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    setCategory(id)
    if (!searching) return
    e.preventDefault()
    setQuery('')
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 0)
  }

  return (
    <div className="container container--wide page">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">ホーム</Link>
          </li>
          <li aria-current="page">商品選び診断</li>
        </ol>
      </nav>
      <header className="product-list-hero">
        <div className="product-list-hero__head">
          <p className="eyebrow eyebrow--blue">{enabledDiagnoses.length}診断</p>
          <h1>商品選び診断</h1>
        </div>
        <div className="product-list-hero__visual">
          <ProductDiagnosisIllustration />
        </div>
        <div className="product-list-hero__text">
          <p>家電や生活用品について、使い方や希望条件から自分に合う商品候補を診断できます。</p>
          <Link to="/column/">商品の選び方・使い方の記事を見る →</Link>
        </div>
      </header>

      <section className="section" aria-labelledby="categories-title">
        <h2 id="categories-title" className="section__title">
          診断を探す
        </h2>
        <div className="product-list-tools">
          {canSearch && (
            <div className="search-box" role="search">
              <label htmlFor="diagnosis-search" className="visually-hidden">
                診断を検索
              </label>
              <span className="search-box__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input
                id="diagnosis-search"
                type="search"
                className="search-box__input"
                placeholder="テレビ、炊飯器、イヤホン…"
                autoComplete="off"
                enterKeyHint="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setCategory('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setQuery('')
                }}
              />
              {query !== '' && (
                <button
                  type="button"
                  className="search-box__clear"
                  aria-label="検索を解除"
                  onClick={() => {
                    setQuery('')
                    document.getElementById('diagnosis-search')?.focus()
                  }}
                >
                  ×
                </button>
              )}
            </div>
          )}
          {canSearch && (
            <p className={searching && visible.length === 0 ? 'search-empty' : 'visually-hidden'} role="status">
              {searching ? (visible.length === 0 ? '該当する診断が見つかりませんでした。' : `${visible.length}件の診断が見つかりました`) : ''}
            </p>
          )}
          <nav className="category-jump" aria-label="カテゴリから探す">
            <ul className="chip-list">
              {categoryGroups
                .filter((group) => enabledDiagnoses.some((d) => d.group === group.id))
                .map((group) => (
                  <li key={group.id}>
                    <a href={`#category-${group.id}`} className="chip" aria-current={category === `category-${group.id}` ? 'true' : undefined} onClick={(e) => jumpToCategory(e, `category-${group.id}`)}>
                      {group.label}
                    </a>
                  </li>
                ))}
            </ul>
          </nav>
        </div>
        {categoryGroups.map((group) => {
          const items = visible.filter((d) => d.group === group.id)
          if (items.length === 0) return null
          return (
            <div className="category-group" id={`category-${group.id}`} key={group.id}>
              <h3 className="category-group__title">{group.label}</h3>
              <div className="card-grid">
                {items.map((d) => (
                  <DiagnosisCard key={d.id} diagnosis={d} />
                ))}
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}
