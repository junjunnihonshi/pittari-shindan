import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react'
import type { BannerCreative, BannerPlacement } from '../data/banners/bannerCatalog.ts'
import { AffiliateAdHtml } from './AffiliateAdHtml.tsx'

/** 表示とみなす条件：バナーの面積の50%以上が、1秒以上続けて画面に入っていること */
const VIEW_RATIO = 0.5
const VIEW_MS = 1000

export type BannerEventName = 'banner_impression' | 'banner_click'
export interface BannerEventParams {
  banner_id: string
  material_id: string
  offer_id: string
  placement: BannerPlacement
}

interface BannerSlotProps {
  creative: BannerCreative
  placement: BannerPlacement
  /** 計測の送信先（診断ごとに、診断の種類・流入区分を付けて送る） */
  track: (name: BannerEventName, params: BannerEventParams) => void
  style?: CSSProperties
  className?: string
}

/**
 * バナー広告の枠。A8.net の広告コードを一文字も変えずに出力し、枠の外側に PR 表記を付ける。
 * 計測：banner_impression は1つの表示につき1回、banner_click は広告リンクそのもののクリック（キーボード操作を含む）ごとに1回。
 */
export function BannerSlot({ creative, placement, track, style, className }: BannerSlotProps) {
  const ref = useRef<HTMLElement>(null)
  const params: BannerEventParams = { banner_id: creative.id, material_id: creative.materialId, offer_id: creative.offerId, placement }
  const paramsRef = useRef(params)
  const trackRef = useRef(track)
  useEffect(() => {
    paramsRef.current = params
    trackRef.current = track
  })

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    let timer: number | undefined
    let sent = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (sent) return
        if (entry.intersectionRatio >= VIEW_RATIO) {
          if (timer === undefined)
            timer = window.setTimeout(() => {
              sent = true
              trackRef.current('banner_impression', paramsRef.current)
              io.disconnect()
            }, VIEW_MS)
        } else if (timer !== undefined) {
          window.clearTimeout(timer)
          timer = undefined
        }
      },
      { threshold: [0, VIEW_RATIO, 1] },
    )
    io.observe(el.querySelector('.ad-banner__frame') ?? el)
    return () => {
      window.clearTimeout(timer)
      io.disconnect()
    }
  }, [creative.id, placement])

  const onClickCapture = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest('.ad-banner__code a')) track('banner_click', params)
  }

  return (
    <aside ref={ref} className={`ad-banner ad-banner--${placement}${creative.kind === 'text' ? ' ad-banner--text' : ''}${className ? ` ${className}` : ''}`} style={style} aria-label="広告" onClickCapture={onClickCapture}>
      <p className="ad-banner__label">
        <span className="ad-banner__pr">PR</span>広告
      </p>
      <div className="ad-banner__frame" style={creative.kind === 'text' ? undefined : { width: creative.width, height: creative.height }}>
        <AffiliateAdHtml html={creative.html} className="ad-banner__code" />
      </div>
      {creative.notes && (
        <ul className="ad-banner__notes">
          {creative.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </aside>
  )
}
