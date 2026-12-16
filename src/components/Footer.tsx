import { productDiagnosisListPath } from '../config/seo.ts'
import { hasContact, site } from '../config/site.ts'
import { fixedCostColumnListPath } from '../data/fixedCostColumns/index.ts'
import { paidInternetPath } from '../data/fixedCosts/categories.ts'
import { normalizePath, usePathname } from '../lib/router.ts'
import { Icon } from './Icon.tsx'
import { Link } from './Link.tsx'

const links = [
  { to: productDiagnosisListPath, label: '商品選び診断' },
  { to: fixedCostColumnListPath, label: '固定費見直しコラム' },
  { to: '/about/', label: '運営者情報' },
  { to: '/privacy/', label: 'プライバシーポリシー' },
  { to: '/disclaimer/', label: '免責事項' },
  // お問い合わせ先が未設定の間は案内しない
  ...(hasContact ? [{ to: '/contact/', label: 'お問い合わせ' }] : []),
  { to: '/ads/', label: '広告掲載について' },
]

export function Footer() {
  // 広告専用LP（/lp/internet/）のフッターは従来どおり（コラムへの入口を出さない）
  const paidLp = usePathname().startsWith(normalizePath(paidInternetPath))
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
        {/* 楽天ウェブサービスのクレジット表示（公式の HTML をそのまま使う：https://webservice.rakuten.co.jp/guide/credit） */}
        <p
          className="site-footer__credit"
          dangerouslySetInnerHTML={{
            __html:
              '<!-- Rakuten Web Services Attribution Snippet FROM HERE --><a href="https://developers.rakuten.com/" target="_blank">Supported by Rakuten Developers</a><!-- Rakuten Web Services Attribution Snippet TO HERE -->',
          }}
        />
        <nav aria-label="フッター">
          <ul className="site-footer__links">
            {links
              .filter((l) => !(paidLp && l.to === fixedCostColumnListPath))
              .map((l) => (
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
