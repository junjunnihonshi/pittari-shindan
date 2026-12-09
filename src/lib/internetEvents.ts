import { useEffect, type RefObject } from 'react'
import type { BannerPlacement } from '../data/banners/bannerCatalog.ts'
import { paidInternetPath } from '../data/fixedCosts/categories.ts'
import { trackEvent } from './analytics.ts'

/**
 * ネット回線診断の計測イベント。既存の trackEvent（src/lib/analytics.ts）を通し、
 * サイトに設定済みの Google アナリティクスがあるときだけ送信する（GA の ID や設定はここでは変えない）。
 * 送るのは診断の種類・結果のタイプID・案件ID・表示位置だけ。回答内容や個人情報は送らない。
 * A8.net のクリックは成果ではない（成果の確認は A8.net のレポートで行う）。
 */
export type InternetEventName = 'diagnosis_start' | 'diagnosis_complete' | 'offer_click' | 'banner_impression' | 'banner_click' | 'inpage_nav_click' | 'offer_impression' | 'paid_lp_view' | 'paid_quick_start' | 'paid_quick_step' | 'paid_quick_complete' | 'paid_full_cta' | 'paid_full_step' | 'paid_compare_filter' | 'paid_compare_table'

export interface InternetEventParams {
  step_number?: number
  result_type?: string
  offer_id?: string
  /** result / result_extra（その他の比較候補）/ list は案件カード、それ以外はバナーの掲載場所 */
  placement?: 'result' | 'result_extra' | 'list' | BannerPlacement
  /** バナーの素材（案件キー＋素材ID）と、A8.net の素材ID */
  banner_id?: string
  material_id?: string
  /** ページ内移動（inpage_nav_click）：service_list（診断前の掲載一覧へ）/ list_filter（回線種別の絞り込み）/ result_offers_sticky（結果後の固定CTA）/ hero_type_compare（広告専用LPの hero の回線タイプ別リンク） */
  nav_id?: 'service_list' | 'list_filter' | 'result_offers_sticky' | 'hero_type_compare'
  /** 絞り込みで選んだ回線の種類 */
  line_kind?: string
}

export function trackInternet(name: InternetEventName, params: InternetEventParams = {}) {
  // 有料広告からの流入専用ページでは、流入区分 traffic_type: 'paid_lp' を加える（自然検索用ページの送信内容は変えない）
  const paid = typeof location !== 'undefined' && location.pathname.replace(/\/+$/, '') === paidInternetPath.replace(/\/+$/, '')
  trackEvent(name, { diagnosis_kind: 'internet', ...params, ...(paid ? { traffic_type: 'paid_lp' } : {}) })
}

/** 実際の広告リンクが50%以上可視で1秒継続した場合のみ。1マウントにつき1回。回答やURLは送らない。 */
export function usePaidOfferImpression(ref: RefObject<HTMLElement | null>, id: string, placement: 'list'|'result'|'result_extra', enabled: boolean) {
  useEffect(() => {
    const link = ref.current?.querySelector('.affiliate-ad a')
    if (!enabled || !link || typeof IntersectionObserver === 'undefined') return
    let sent = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let visible = false
    const stop = () => { if (timer !== undefined) clearTimeout(timer); timer = undefined }
    const update = () => {
      if (!visible || document.visibilityState !== 'visible') { stop(); return }
      if (!sent && timer === undefined) timer = setTimeout(() => {
        timer = undefined
        if (!visible || document.visibilityState !== 'visible' || sent) return
        sent = true
        trackInternet('offer_impression', {offer_id:id, placement})
        observer.disconnect()
      },1000)
    }
    const observer = new IntersectionObserver(entries => {
      visible = entries.some(e => e.isIntersecting && e.intersectionRatio >= .5)
      update()
    },{threshold:[0,.5]})
    observer.observe(link)
    document.addEventListener('visibilitychange',update)
    return () => { stop(); observer.disconnect(); document.removeEventListener('visibilitychange',update) }
  },[ref,id,placement,enabled])
}
