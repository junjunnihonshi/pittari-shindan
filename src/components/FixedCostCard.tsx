import type { FixedCostCategory } from '../data/fixedCosts/categories.ts'
import { Link } from './Link.tsx'

export function FixedCostCard({ category }: { category: FixedCostCategory }) {
  const { name, icon, description, cta, path } = category
  if (!path) {
    return (
      <div className="diagnosis-card is-disabled">
        <span className="diagnosis-card__icon" aria-hidden="true">
          {icon}
        </span>
        <span className="diagnosis-card__body">
          <span className="diagnosis-card__title">
            {name}
            <span className="badge--soon">準備中</span>
          </span>
        </span>
      </div>
    )
  }
  return (
    <Link to={path} className="diagnosis-card">
      <span className="diagnosis-card__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="diagnosis-card__body">
        <span className="diagnosis-card__title">{name}</span>
        <span className="diagnosis-card__desc">{description}</span>
        <span className="diagnosis-card__meta">{cta}</span>
      </span>
      <span className="diagnosis-card__arrow" aria-hidden="true">
        →
      </span>
    </Link>
  )
}
