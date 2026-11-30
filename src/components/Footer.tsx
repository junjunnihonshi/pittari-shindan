import { productDiagnosisListPath } from '../config/seo.ts'
import { hasContact, site } from '../config/site.ts'
import { Icon } from './Icon.tsx'
import { Link } from './Link.tsx'

const links = [
  { to: productDiagnosisListPath, label: '商品選び診断' },
  { to: '/about/', label: '運営者情報' },
  { to: '/privacy/', label: 'プライバシーポリシー' },
  { to: '/disclaimer/', label: '免責事項' },
  // お問い合わせ先が未設定の間は案内しない
  ...(hasContact ? [{ to: '/contact/', label: 'お問い合わせ' }] : []),
  { to: '/ads/', label: '広告掲載について' },
]

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container container--wide">
        <div className="site-footer__top">
          <p className="site-footer__brand">
            <span className="site-logo__mark" aria-hidden="true">
              <Icon name="check" size={20} />
            </span>
            {site.name}
          </p>
          <p className="site-footer__tagline">{site.tagline}</p>
        </div>
        <nav aria-label="フッター">
          <ul className="site-footer__links">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="site-footer__notice">{site.adNotice}</p>
        <p className="site-footer__notice">{site.amazonAssociateNotice}</p>
        <p className="site-footer__copy">© {new Date().getFullYear()} {site.name}</p>
      </div>
    </footer>
  )
}
