import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Link } from '../components/Link.tsx'
import { productDiagnosisListPath, staticPages } from '../config/seo.ts'
import { electricityPath, fixedCostCategories } from '../data/fixedCosts/categories.ts'
import { useSeo } from '../lib/seo.ts'

export function HomePage() {
  useSeo(staticPages[0])

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <h1 className="hero__title">
            毎月の固定費、
            <br />
            どこから見直す？
          </h1>
          <p className="hero__lead">
            電気・ネット・スマホ・ガス。生活スタイルに合わせて、見直しやすい固定費をかんたん診断します。
          </p>
          <Link to={electricityPath} className="button button--primary button--large">
            まず電気代を診断する
          </Link>
          <p className="hero__note">無料・会員登録不要</p>
        </div>
      </section>

      <section id="categories" className="container section" tabIndex={-1} aria-labelledby="categories-title">
        <h2 id="categories-title" className="section__title">
          固定費を選ぶ
        </h2>
        <div className="card-grid card-grid--fixed-costs">
          {fixedCostCategories.map((c) => (
            <FixedCostCard key={c.id} category={c} />
          ))}
        </div>
      </section>

      <section className="container product-entry" aria-labelledby="product-entry-title">
        <div className="product-entry__body">
          <h2 id="product-entry-title">家電・生活用品を選びたい方へ</h2>
          <p>家電や生活用品について、いくつかの質問に答えるだけで自分に合う商品候補を探せます。</p>
        </div>
        <Link to={productDiagnosisListPath} className="button button--ghost">
          商品選び診断を見る
        </Link>
      </section>

      <section id="about-fixed-costs" className="container section" aria-labelledby="about-title">
        <div className="info-box">
          <h2 id="about-title" className="section__title section__title--small">
            <span>
              固定費は、<span className="phrase">一度見直すと</span>
              <span className="phrase">効果が続きやすい</span>
            </span>
          </h2>
          <p className="info-box__text">
            固定費は毎月発生するため、一度条件を見直すと、その後の家計にも影響します。まずは金額が大きくなりやすい項目から確認してみましょう。
          </p>
        </div>
      </section>
    </>
  )
}
