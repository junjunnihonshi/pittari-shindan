import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Icon, type IconName } from '../components/Icon.tsx'
import { Link } from '../components/Link.tsx'
import { FixedCostHeroIllustration, ProductDiagnosisIllustration } from '../components/SiteIllustrations.tsx'
import { productDiagnosisListPath, staticPages } from '../config/seo.ts'
import { enabledDiagnoses } from '../data/diagnoses/index.ts'
import { electricityPath, fixedCostCategories } from '../data/fixedCosts/categories.ts'
import { useSeo } from '../lib/seo.ts'

const trustPoints: { icon: IconName; label: string[] }[] = [
  { icon: 'gift', label: ['無料で診断'] },
  { icon: 'user', label: ['会員登録', '不要'] },
  { icon: 'lock', label: ['回答は', '外部送信なし'] },
]

const steps = [
  { title: '知る', text: '今の使い方や料金を確認' },
  { title: '比べる', text: '気になる条件を見比べる' },
  { title: '選ぶ', text: '暮らしに合うものを検討' },
]

export function HomePage() {
  useSeo(staticPages[0])

  return (
    <>
      <section className="hero">
        <div className="container container--wide hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">暮らしに合った固定費を、かんたんチェック</p>
            <h1 className="hero__title">
              毎月の固定費、
              <br />
              どこから見直す？
            </h1>
            <p className="hero__lead">
              電気・ネット・スマホ・ガス。<span className="phrase">生活スタイルに合わせて、</span>
              <span className="phrase">見直しやすい固定費を</span>
              <span className="phrase">かんたん診断します。</span>
            </p>
            <div className="hero__action">
              <Link to={electricityPath} className="button button--primary button--large">
                電気代を診断する
                <Icon name="arrow" size={20} />
              </Link>
              <p className="hero__note">無料 ・ 会員登録不要 ・ 約1分</p>
            </div>
          </div>
          <div className="hero__visual">
            <FixedCostHeroIllustration />
          </div>
        </div>
      </section>

      <div className="container container--wide">
        <ul className="trust">
          {trustPoints.map((t) => (
            <li key={t.icon}>
              <span className="trust__icon">
                <Icon name={t.icon} size={22} />
              </span>
              <span>
                {t.label.map((l) => (
                  <span key={l} className="phrase">
                    {l}
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <section
        id="categories"
        className="container container--wide section"
        tabIndex={-1}
        aria-labelledby="categories-title"
      >
        <h2 id="categories-title" className="section__title">
          固定費を選ぶ
        </h2>
        <div className="cost-grid">
          {fixedCostCategories.map((c) => (
            <FixedCostCard key={c.id} category={c} />
          ))}
        </div>
      </section>

      <section id="about-fixed-costs" className="container container--wide section" aria-labelledby="about-title">
        <div className="about-costs">
          <div>
            <h2 id="about-title" className="about-costs__title">
              固定費は、<span className="phrase">一度見直すと</span>
              <span className="phrase">効果が続きやすい</span>
            </h2>
            <p className="about-costs__text">
              固定費は毎月発生するため、一度条件を見直すと、その後の家計にも影響します。まずは金額が大きくなりやすい項目から確認してみましょう。
            </p>
          </div>
          <ol className="flow">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="flow__num" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="flow__body">
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container container--wide section" aria-labelledby="product-entry-title">
        <div className="product-entry">
          <div className="product-entry__visual">
            <ProductDiagnosisIllustration />
          </div>
          <div className="product-entry__body">
            <p className="eyebrow eyebrow--blue">家電・生活用品</p>
            <h2 id="product-entry-title">
              <span className="phrase">商品選びも、</span>
              <span className="phrase">質問に答えるだけ。</span>
            </h2>
            <p>家電や生活用品について、いくつかの質問に答えるだけで自分に合う商品候補を探せます。</p>
            <div className="product-entry__action">
              <Link to={productDiagnosisListPath} className="button button--ghost">
                商品選び診断を見る
                <Icon name="arrow" size={18} />
              </Link>
              <span className="product-entry__count">{enabledDiagnoses.length}診断を公開中</span>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
