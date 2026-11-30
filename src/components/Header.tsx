import { site } from '../config/site.ts'
import { productDiagnosisListPath } from '../config/seo.ts'
import { electricityPath } from '../data/fixedCosts/categories.ts'
import { Link } from './Link.tsx'

export function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="site-logo" aria-label={`${site.name} トップページ`}>
          <span className="site-logo__mark" aria-hidden="true">✓</span>
          <span className="site-logo__text">{site.name}</span>
        </Link>
        <nav className="site-header__nav" aria-label="メイン">
          <Link to={electricityPath} className="site-header__link">
            電気代診断
          </Link>
          <Link to={productDiagnosisListPath} className="site-header__link">
            商品選び診断
          </Link>
          <Link to="/#about-fixed-costs" className="site-header__link">
            固定費について
          </Link>
          <Link to="/about/" className="site-header__link">
            運営者情報
          </Link>
        </nav>
      </div>
      <p className="ad-notice">
        <span className="ad-notice__label">PR</span>
        {site.adNotice}
      </p>
    </header>
  )
}
