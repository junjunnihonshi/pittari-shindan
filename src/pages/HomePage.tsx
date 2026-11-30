import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Link } from '../components/Link.tsx'
import { staticPages } from '../config/seo.ts'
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

      {/* id は旧診断ページの「/#categories」リンクの移動先としても使う */}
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

      <section id="about-fixed-costs" className="container section" aria-labelledby="about-title">
        <div className="info-box">
          <h2 id="about-title" className="section__title section__title--small">
            固定費は、一度見直すと効果が続きやすい
          </h2>
          <p className="info-box__text">
            固定費は毎月発生するため、一度条件を見直すと、その後の家計にも影響します。まずは金額が大きくなりやすい項目から確認してみましょう。
          </p>
        </div>
      </section>
    </>
  )
}
