import { Fragment, useEffect, useMemo, useState } from 'react'
import { BannerSlot, type BannerEventName, type BannerEventParams } from '../components/BannerSlot.tsx'
import { Link } from '../components/Link.tsx'
import { ProductDiagnosisIllustration } from '../components/SiteIllustrations.tsx'
import { categoryGroups } from '../config/categories.ts'
import { diagnosisPath, productDiagnosisListMeta } from '../config/seo.ts'
import { enabledDiagnoses } from '../data/diagnoses/index.ts'
import { electricityPath, internetPath } from '../data/fixedCosts/categories.ts'
import { trackEvent } from '../lib/analytics.ts'
import { selectCatalogBanners, type CatalogPlacement } from '../lib/banners.ts'
import { catalogMatches, catalogTerms } from '../lib/catalogSearch.ts'
import { useSeo } from '../lib/seo.ts'
import type { CategoryGroupId, Diagnosis } from '../types/diagnosis.ts'

/** カテゴリの目印（装飾。読み上げない） */
const categoryIcons: Record<CategoryGroupId, string> = {
  life: '🏠',
  kitchen: '🍳',
  beauty: '🪞',
  digital: '💻',
  travel: '🧳',
  pet: '🐾',
}

/** 検索の対象：診断名・ジャンル名・説明文・カテゴリ名・検索用キーワード */
const searchFields = (d: Diagnosis) => [
  d.name,
  d.itemName,
  d.shortDescription,
  d.intro,
  categoryGroups.find((g) => g.id === d.group)?.label,
  ...(d.searchKeywords ?? []),
]

/** 商品選び診断の一覧（検索・カテゴリ・診断カード） */
export function ProductDiagnosisListPage() {
  useSeo(productDiagnosisListMeta)

  // 診断の検索。ビルド時のプリレンダリング（window なし）では検索バーを出さず、JavaScript 無効でも全件のリンクがそのまま表示される
  const [canSearch] = useState(() => typeof window !== 'undefined')
  const [query, setQuery] = useState('')
  const searching = catalogTerms(query).length > 0
  // 一覧・検索とも公開中の診断だけを表示する（準備中の診断は出さない）
  const visible = useMemo(() => (searching ? enabledDiagnoses.filter((d) => catalogMatches(query, searchFields(d))) : enabledDiagnoses), [query, searching])
  const groups = categoryGroups
    .map((group) => ({ ...group, total: enabledDiagnoses.filter((d) => d.group === group.id).length, items: visible.filter((d) => d.group === group.id) }))
    .filter((group) => group.total > 0)
  // 検索中は、該当のないカテゴリを一覧・カテゴリ移動の両方から外す（解除すると全件に戻る）
  const shownGroups = groups.filter((group) => group.items.length > 0)
  // バナー（①ヒーロー後 ②暮らし後 ③デジタル前 ④一覧の下）。最初の表示（プリレンダリング）では出さず、表示後に本文の幅を測って選ぶ
  const [adLayout, setAdLayout] = useState<{ contentWidth: number; mobile: boolean; viewportWidth: number; viewportHeight: number } | null>(null)
  useEffect(() => {
    const measure = () => {
      const el = document.querySelector('.pd-catalog')
      if (!el) return
      const next = { contentWidth: Math.floor(el.getBoundingClientRect().width), mobile: window.innerWidth <= 767, viewportWidth: document.documentElement.clientWidth, viewportHeight: window.innerHeight }
      // 幅と表示区分が変わらなければ選び直さない（スクロールでアドレスバーの高さが変わっても入れ替えない）
      setAdLayout((prev) => (prev && prev.contentWidth === next.contentWidth && prev.mobile === next.mobile ? prev : next))
    }
    const frame = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
    }
  }, [])
  const ads = useMemo(() => (adLayout ? selectCatalogBanners(adLayout) : null), [adLayout])
  const trackCatalogBanner = (name: BannerEventName, params: BannerEventParams) => trackEvent(name, { page_type: 'product_diagnosis_list', ...params })
  // 枠の高さは最初の表示から確保する（表示後にバナーが入っても下の一覧がずれない）。選べる素材が無い枠だけ表示後に閉じる
  const adRow = (placement: CatalogPlacement) =>
    ads && ads[placement].length === 0 ? null : (
      <div className={`pd-ad-row pd-ad-row--${placement}`}>
        {ads?.[placement].map((c) => (
          <BannerSlot key={c.id} creative={c} placement={placement} track={trackCatalogBanner} />
        ))}
      </div>
    )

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

      <div className="pd-catalog">
        <header className="pd-hero">
          <div className="pd-hero__text">
            <p className="pd-eyebrow">家電・生活用品｜{enabledDiagnoses.length}種類の診断</p>
            <h1>商品選び診断</h1>
            <p className="pd-sub">暮らしに合う商品を、かんたんチェック</p>
            <p className="pd-lead">家電や生活用品について、使い方や希望条件から自分に合う商品候補を診断できます。</p>
            <ul className="pd-badges" aria-label="この診断一覧の特徴">
              <li>{groups.length}カテゴリー</li>
              <li>質問に答えるだけ</li>
              <li>会員登録不要</li>
            </ul>
          </div>
          <div className="pd-hero__art">
            <ProductDiagnosisIllustration />
          </div>
        </header>

        {adRow('catalog_1')}

        <section className="pd-discovery" aria-labelledby="pd-discovery-title">
          <h2 id="pd-discovery-title" className="pd-discovery__title">
            診断を探す
          </h2>
          {canSearch && (
            <div className="pd-search-row" role="search">
              <label htmlFor="diagnosis-search" className="visually-hidden">
                診断を検索
              </label>
              <span className="pd-search-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </span>
              <input
                id="diagnosis-search"
                type="search"
                className="pd-search"
                placeholder="商品名・キーワード（例：掃除機、イヤホン）"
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
                  className="pd-clear"
                  onClick={() => {
                    setQuery('')
                    document.getElementById('diagnosis-search')?.focus()
                  }}
                >
                  解除
                </button>
              )}
            </div>
          )}
          <nav aria-label="カテゴリから探す">
            <ul className="pd-nav">
              {shownGroups.map((group) => (
                <li key={group.id}>
                  <a href={`#category-${group.id}`}>
                    <span className="pd-nav__icon" aria-hidden="true">
                      {categoryIcons[group.id]}
                    </span>
                    <span className="pd-nav__label">{group.label}</span>
                    <span className="pd-nav__count">{searching ? `${group.items.length} / ${group.total}` : group.total}診断</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {canSearch && (
            <p className="pd-status" role="status">
              {searching ? (visible.length === 0 ? '該当する診断が見つかりませんでした。' : `${visible.length}件の診断が見つかりました`) : `${enabledDiagnoses.length}件の診断`}
            </p>
          )}
        </section>

        {searching && visible.length === 0 && (
          <div className="pd-empty">
            <p>該当する診断が見つかりませんでした。別のキーワードで探すか、検索を解除してカテゴリから選んでください。</p>
            <button type="button" className="pd-clear" onClick={() => setQuery('')}>
              検索を解除する
            </button>
          </div>
        )}

        {shownGroups.map((group) => (
          <Fragment key={group.id}>
          {group.id === 'digital' && adRow('catalog_3')}
          <section className="pd-section" id={`category-${group.id}`} aria-labelledby={`category-${group.id}-title`}>
            <div className="pd-section__heading">
              <h2 id={`category-${group.id}-title`}>
                <span aria-hidden="true">{categoryIcons[group.id]}</span>
                {group.label}
              </h2>
              <span className="pd-count">{searching ? `${group.items.length}件` : `${group.total}診断`}</span>
            </div>
            <div className="pd-grid">
              {group.items.map((d) => (
                <Link key={d.id} to={diagnosisPath(d.slug)} className="pd-card">
                  <div className="pd-card__head">
                    <span className="pd-card__icon" aria-hidden="true">
                      {d.icon}
                    </span>
                    <h3>{d.name}</h3>
                  </div>
                  <p className="pd-card__desc">{d.shortDescription}</p>
                  <div className="pd-card__foot">
                    <span>質問 {d.questions.length} 問</span>
                    <span className="pd-card__cta">
                      診断する <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
          {group.id === 'life' && adRow('catalog_2')}
          </Fragment>
        ))}

        {adRow('catalog_4')}

        <section className="pd-related" aria-labelledby="pd-related-title">
          <h2 id="pd-related-title">毎月の固定費も見直してみませんか？</h2>
          <p>電気代やネット回線も、使い方に合わせて見直しの候補を確認できます。</p>
          <div className="pd-related__links">
            <Link to={electricityPath}>電気代診断 →</Link>
            <Link to={internetPath}>ネット回線診断 →</Link>
            <Link to="/column/">商品の選び方・使い方の記事 →</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
