import type { FixedCostCategory } from '../data/fixedCosts/categories.ts'
import { Icon } from './Icon.tsx'
import { Link } from './Link.tsx'

export function FixedCostCard({ category }: { category: FixedCostCategory }) {
  const { id, name, icon, description, cta, path } = category
  const head = (
    <span className="cost-card__head">
      <span className="cost-card__icon">
        <Icon name={icon} size={30} />
      </span>
      <span className={`cost-card__badge${path ? ' is-open' : ''}`}>{path ? '診断できます' : '準備中'}</span>
    </span>
  )

  // 準備中は、リンクではない要素で表示する（クリック・Tab移動ができない）
  if (!path) {
    return (
      <div className={`cost-card cost-card--${id}`}>
        {head}
        <span className="cost-card__title">{name}</span>
      </div>
    )
  }
  return (
    <Link to={path} className={`cost-card cost-card--${id}`}>
      {head}
      <span className="cost-card__title">{name}</span>
      <span className="cost-card__desc">{description}</span>
      <span className="cost-card__cta">
        {cta}
        <Icon name="arrow" size={18} />
      </span>
    </Link>
  )
}
