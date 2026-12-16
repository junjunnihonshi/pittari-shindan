import type { ReactNode } from 'react'
import { Link } from './Link.tsx'

/** 商品の選び方コラム（/column/）の表示部品（支給の product-column-upgrade/ColumnParts.tsx を既存の Link・データに合わせて移植） */
export type ColumnCtaPlacement = 'column_top' | 'column_mid' | 'column_end'
export interface ColumnDiagnosisData {
  /** 診断名から「診断」を除いたもの（例：シャンプー） */
  name: string
  /** 既存の診断ページの URL */
  href: string
  /** 既存の診断の説明文 */
  description?: string
  /** 既存の診断データの質問数 */
  questionCount?: number
}

export function ColumnCTA({ diagnosis, placement }: { diagnosis: ColumnDiagnosisData; placement: ColumnCtaPlacement }) {
  const { name, href, questionCount } = diagnosis
  const heading = placement === 'column_top' ? `${name}選びに迷ったら` : placement === 'column_mid' ? '自分に合う条件を整理してみませんか？' : `あなたに合う${name}を探してみよう`
  return (
    <aside className={`pc-cta pc-cta--${placement}`} aria-label={`${name}診断の案内`}>
      <p className="pc-cta__eyebrow">商品選び診断</p>
      <p className="pc-cta__title">{heading}</p>
      <p className="pc-cta__description">{diagnosis.description || '使い方や希望条件から、自分に合う商品候補を絞れます。'}</p>
      {questionCount != null && (
        <ul className="pc-cta__facts">
          <li>{questionCount}問</li>
        </ul>
      )}
      <Link className="pc-cta__button" to={href}>
        {name}診断をする <span aria-hidden="true">›</span>
      </Link>
    </aside>
  )
}

export function ColumnRelated({ links }: { links: { title: string; href: string }[] }) {
  if (!links.length) return null
  return (
    <nav className="pc-related" aria-label="関連記事">
      <p className="pc-related__title">あわせて読みたい</p>
      <div className="pc-related__grid">
        {links.slice(0, 4).map((link) => (
          <Link key={link.href} to={link.href} className="pc-related__item">
            {link.title}
            <span aria-hidden="true">›</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}

/** 広告の枠。中身（PR 表記・寸法・計測・A8 の広告コード）は既存の BannerSlot。reserve は最初の表示で高さを確保する */
export function ColumnAd({ children, reserve, placement }: { children?: ReactNode; reserve?: boolean; placement: string }) {
  if (!reserve && (children == null || children === false)) return null
  return (
    <div className={`pc-ad pc-ad--${placement}${reserve ? ' pc-ad--reserve' : ''}`}>
      <div className="pc-ad__grid">{children}</div>
    </div>
  )
}
