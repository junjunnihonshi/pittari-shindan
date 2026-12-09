import { productDiagnosisListPath } from '../config/seo.ts'
import { electricityPath, fixedCostCategories, internetPath, paidInternetPath } from '../data/fixedCosts/categories.ts'
import { site } from '../config/site.ts'
import { normalizePath, usePathname } from '../lib/router.ts'
import { Icon } from './Icon.tsx'
import { Link } from './Link.tsx'

const links = [
  { to: internetPath, label: 'ネット回線診断' },
  { to: electricityPath, label: '電気代診断' },
  { to: productDiagnosisListPath, label: '商品選び診断' },
  { to: '/#about-fixed-costs', label: '固定費について' },
  { to: '/about/', label: '運営者情報' },
]

/** 選択中のリンク：page＝そのページ、true＝その下のページ（個別の商品診断）、undefined＝選択中ではない */
function currentState(to: string, path: string): 'page' | 'true' | undefined {
  if (normalizePath(to) === path) return 'page'
  const isFixedCost = fixedCostCategories.some((c) => c.path && normalizePath(c.path) === path)
  const isProductDiagnosis = path.startsWith('/diagnosis/') && !isFixedCost
  return to === productDiagnosisListPath && isProductDiagnosis ? 'true' : undefined
}

export function Header() {
  const path = usePathname()
  // 広告専用LP（/lp/internet/）のヘッダーは従来どおり（自然検索用のネット回線診断へのリンクは出さない）
  const paidLp = path.startsWith(normalizePath(paidInternetPath))
  return (
    <>
      <header className={`site-header${paidLp ? ' site-header--paid-cro' : ''}`}>
        <div className="container container--wide site-header__inner">
          <Link to="/" className="site-logo" aria-label={`${site.name} トップページ`}>
            <span className="site-logo__mark" aria-hidden="true">
              <Icon name="check" size={20} />
            </span>
            <span className="site-logo__text">{site.name}</span>
          </Link>
          {paidLp ? <nav className="paid-cro-header-nav" aria-label="ページ内ナビ"><a href="#inet-services">回線比較</a><a href="#diagnosis">無料診断</a></nav> : <nav className="site-header__nav" aria-label="メイン">
            {links
              .filter((l) => !(paidLp && l.to === internetPath))
              .map((l) => (
                <Link key={l.to} to={l.to} className="site-header__link" aria-current={currentState(l.to, path)}>
                  {l.label}
                </Link>
              ))}
          </nav>}
        </div>
      </header>
      <p className="ad-notice">
        <span className="ad-notice__label">PR</span>
        {site.adNotice}
      </p>
    </>
  )
}
