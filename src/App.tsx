import { Component, type ReactNode } from 'react'
import { Footer } from './components/Footer.tsx'
import { Header } from './components/Header.tsx'
import { getColumnBySlug } from './data/columns/index.ts'
import { getPublishedFixedCostColumn } from './data/fixedCostColumns/index.ts'
import { getDiagnosisBySlug, isDiagnosisEnabled } from './data/diagnoses/index.ts'
import { usePathname } from './lib/router.ts'
import { ColumnArticlePage, ColumnListPage } from './pages/ColumnPages.tsx'
import { ComingSoonPage } from './pages/ComingSoonPage.tsx'
import { DiagnosisPage } from './pages/DiagnosisPage.tsx'
import { ElectricityDiagnosisPage } from './pages/ElectricityDiagnosisPage.tsx'
import { FixedCostColumnArticlePage, FixedCostColumnListPage } from './pages/FixedCostColumnPages.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { InternetDiagnosisPage } from './pages/InternetDiagnosisPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { ProductDiagnosisListPage } from './pages/ProductDiagnosisListPage.tsx'
import { AboutPage, AdsPage, ContactPage, DisclaimerPage, PrivacyPage } from './pages/StaticPages.tsx'

const staticRoutes: Record<string, () => ReactNode> = {
  '/': () => <HomePage />,
  '/diagnosis/electricity': () => <ElectricityDiagnosisPage />,
  '/diagnosis/internet': () => <InternetDiagnosisPage key="organic" />,
  // 有料広告からの流入専用（掲載する案件を許可リストで限定する）
  '/lp/internet': () => <InternetDiagnosisPage key="paid" paid />,
  '/diagnosis': () => <ProductDiagnosisListPage />,
  '/about': () => <AboutPage />,
  '/privacy': () => <PrivacyPage />,
  '/disclaimer': () => <DisclaimerPage />,
  '/contact': () => <ContactPage />,
  '/ads': () => <AdsPage />,
  '/column': () => <ColumnListPage key="guide" kind="guide" />,
  // 買い替え時期コラムの一覧（/column/:slug の個別記事より先に判定する。記事の slug に replacement は使わない）
  '/column/replacement': () => <ColumnListPage key="replacement" kind="replacement" />,
  // 使い方・お手入れコラムの一覧（記事の slug に usage は使わない）
  '/column/usage': () => <ColumnListPage key="usage" kind="usage" />,
  // 固定費見直しコラム（商品の選び方コラム /column/ とは別）
  '/columns/fixed-cost': () => <FixedCostColumnListPage />,
}

function Routes({ path }: { path: string }) {
  const render = staticRoutes[path]
  if (render) return render()

  const column = path.match(/^\/column\/([^/]+)$/)
  if (column) {
    const c = getColumnBySlug(decodeURIComponent(column[1]))
    return c ? <ColumnArticlePage key={c.slug} column={c} /> : <NotFoundPage />
  }

  // 固定費見直しコラムの記事（公開中の記事だけ。下書きは見つからない扱い）
  const fixedCostColumn = path.match(/^\/columns\/fixed-cost\/([^/]+)$/)
  if (fixedCostColumn) {
    const c = getPublishedFixedCostColumn(decodeURIComponent(fixedCostColumn[1]))
    return c ? <FixedCostColumnArticlePage key={c.slug} column={c} /> : <NotFoundPage />
  }

  const match = path.match(/^\/diagnosis\/([^/]+)$/)
  if (match) {
    const diagnosis = getDiagnosisBySlug(decodeURIComponent(match[1]))
    if (diagnosis && isDiagnosisEnabled(diagnosis)) return <DiagnosisPage key={diagnosis.id} diagnosis={diagnosis} />
    // 準備中の診断は、URLを直接開いても診断を始められないようにする
    if (diagnosis) return <ComingSoonPage diagnosis={diagnosis} />
    return <NotFoundPage message="指定された診断は見つかりませんでした。トップページから診断を選び直してください。" />
  }
  return <NotFoundPage />
}

/** 想定外のエラーが起きても真っ白な画面にしないための保護 */
class ErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error: unknown) {
    console.error('[app] 表示中にエラーが発生しました', error)
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.hasError) this.setState({ hasError: false })
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="container page">
          <div className="empty-state">
            <h1>表示中にエラーが発生しました</h1>
            <p>お手数ですが、ページを再読み込みするか、トップページからやり直してください。</p>
            <a href="/" className="button button--primary">
              トップページへ
            </a>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const path = usePathname()
  return (
    <>
      <a href="#main" className="skip-link">
        本文へスキップ
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary resetKey={path}>
          <Routes path={path} />
        </ErrorBoundary>
      </main>
      <Footer />
    </>
  )
}
