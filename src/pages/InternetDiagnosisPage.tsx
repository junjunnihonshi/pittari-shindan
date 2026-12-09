import { Fragment, useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { PaidInternetCompare } from '../components/PaidInternetCompare.tsx'
import { AffiliateAdHtml } from '../components/AffiliateAdHtml.tsx'
import { BannerSlot, type BannerEventName, type BannerEventParams } from '../components/BannerSlot.tsx'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Link } from '../components/Link.tsx'
import { internetMeta, paidInternetMeta } from '../config/seo.ts'
import { fixedCostColumnListPath, publishedFixedCostColumns } from '../data/fixedCostColumns/index.ts'
import { fixedCostCategories, internetPath } from '../data/fixedCosts/categories.ts'
import {
  internetQuestions as questions,
  internetTypes,
  type InternetAnswers,
  type InternetDiagnosisType,
} from '../data/fixedCosts/internetDiagnosis.ts'
import { ctaStyleApprovedOfferIds, internetOfferCopy, internetOfferInvite } from '../data/fixedCosts/internetOfferCopy.ts'
import { internetOffers, paidLpOfferIds, paidLpOffers, type InternetOffer, type OfferConditions } from '../data/fixedCosts/internetOffers.ts'
import { diagnoseInternet, isOfferCompatible, isOfferEligible, selectExtraOffers, selectInternetOfferGroups } from '../engine/internetDiagnosis.ts'
import { BANNER_MARGIN, selectBanners, type BannerSelection, selectEntryRows } from '../lib/banners.ts'
import type { BannerCreative, BannerPlacement } from '../data/banners/bannerCatalog.ts'
import { trackInternet, usePaidOfferImpression } from '../lib/internetEvents.ts'
import { useSeo } from '../lib/seo.ts'
import { FixedCostColumnCard } from './FixedCostColumnPages.tsx'

/** このページの画像（public/images/internet/）。すべて装飾用で、内容は近くの文字で伝える */
const img = (name: string) => `/images/internet/${name}`

/** 回線の種類の汎用イメージ（サービスの実物ではない） */
type LineKind = 'fiber' | 'home-router' | 'mobile-wifi'
const lineImage: Record<LineKind, string> = {
  fiber: img('type-fiber.svg'),
  'home-router': img('type-home-router.svg'),
  'mobile-wifi': img('type-mobile-wifi.svg'),
}
/** 案件カードの装飾イラスト（回線の種類のイメージ。実機ではない） */
const cardImage: Record<LineKind, string> = {
  fiber: img('card-fiber.svg'),
  'home-router': img('card-home-router.svg'),
  'mobile-wifi': img('card-mobile-wifi.svg'),
}
const resultKind: Record<InternetDiagnosisType, LineKind> = {
  'speed-fiber': 'fiber',
  'balanced-fiber': 'fiber',
  'cost-fiber': 'fiber',
  'home-router': 'home-router',
  'mobile-wifi': 'mobile-wifi',
}
/** 案件の回線種別（比較表の表記）から汎用イメージを選ぶ */
const offerKind = (o: InternetOffer): LineKind =>
  o.requiresConstruction ? 'fiber' : o.portable ? 'mobile-wifi' : 'home-router'

const troubles = [
  { image: 'concern-cost.svg', text: '毎月の料金が高い' },
  { image: 'concern-speed.svg', text: 'Wi-Fiが遅い・途切れる' },
  { image: 'concern-work.svg', text: '工事をしたくない' },
  { image: 'concern-choice.svg', text: 'どの回線がいいかわからない' },
]

/** 回線の種類ごとの一般的な特徴（サービス・契約内容によって異なる。料金や速度の数値は載せない） */
const lineTypes: { name: string; kind: LineKind; hint: string }[] = [
  { name: '光回線', kind: 'fiber', hint: '自宅での利用' },
  { name: 'ホームルーター', kind: 'home-router', hint: '工事は原則不要' },
  { name: 'モバイルWi-Fi', kind: 'mobile-wifi', hint: '外出先でも' },
]
/** 広告専用LPの hero：回線タイプ別に掲載一覧を比較するリンクの補足（既存の分類 offerKind で絞り込む） */
const compareHints: Record<LineKind, string> = {
  fiber: '自宅の通信環境を重視したい',
  'home-router': '回線工事を避けたい',
  'mobile-wifi': '外出先でも利用したい',
}
const lineRows: { label: string; cells: { mark?: string; text: string; good?: boolean }[] }[] = [
  {
    label: '通信の安定性',
    cells: [
      { mark: '◎', text: '安定しやすい', good: true },
      { mark: '○', text: '電波環境による' },
      { mark: '○', text: '電波環境による' },
    ],
  },
  {
    label: '開通工事',
    cells: [{ text: '必要な場合あり' }, { text: '原則不要', good: true }, { text: '原則不要', good: true }],
  },
  {
    label: '外出先での利用',
    cells: [{ text: 'できない' }, { text: '原則自宅で利用' }, { text: '持ち運べる', good: true }],
  },
  {
    label: '向いている人',
    cells: [{ text: '自宅で動画やゲーム、在宅勤務をよくする' }, { text: '工事を避けて自宅で使いたい' }, { text: '外出先でも使いたい' }],
  },
]

const tips = [
  { title: '月額料金だけで決めない', text: '工事費や端末代、契約期間中の総額、解約時の費用もあわせて確認しましょう。' },
  { title: '自宅で使えるか確認する', text: '提供エリアや建物の設備、室内の電波状況によって、使える回線は変わります。' },
  { title: 'スマホとのセット割も確認する', text: '適用条件を確認し、スマホ代を含めた毎月の支出で比べましょう。' },
  { title: '引越しの予定も考える', text: '近いうちに引越す場合は、移転の手続きや解約時の条件も確認しておくと安心です。' },
]

const faqs = [
  { q: '診断に料金はかかりますか？', a: 'かかりません。会員登録や、氏名・電話番号などの入力も必要ありません。' },
  { q: '回答した内容は保存されますか？', a: '保存しません。回答と結果の計算はお使いのブラウザ内だけで行い、当サイトのサーバーにも送信しません。' },
  { q: '診断結果の回線を必ず契約する必要はありますか？', a: 'ありません。回線選びの参考にしていただくための診断です。' },
  {
    q: '診断すれば必ず料金が安くなりますか？',
    a: 'いいえ。契約状況や利用条件によっては、今の回線を続けるほうが合っている場合もあります。',
  },
  {
    q: '掲載しているサービスの順番は、おすすめ順ですか？',
    a: 'おすすめ順位ではありません。診断タイプに合う、広告リンクのあるサービスを掲載しています。',
  },
]

/** 進捗の一言（step は0始まり。残りの問数には表示中の質問を含む） */
function progressNote(step: number): string {
  if (step === 0) return '約1分で診断できます'
  if (step === questions.length - 1) return 'これが最後の質問です'
  return `あと${questions.length - step}問で結果がわかります`
}

/** ページ内リンクの移動先まで、なめらかにスクロールする（固定ヘッダーの分は html の scroll-padding-top で空ける） */
function scrollToId(id: string) {
  const target = document.getElementById(id)
  if (!target) return false
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
  return true
}
/** 画面上部に固定されているサイトのヘッダーの下端（固定されていなければ 0） */
function fixedHeaderBottom(): number {
  const header = document.querySelector('.site-header')
  if (!header || !/fixed|sticky/.test(getComputedStyle(header).position)) return 0
  return Math.max(0, header.getBoundingClientRect().bottom)
}
function jumpTo(e: MouseEvent<HTMLAnchorElement>) {
  if (scrollToId(e.currentTarget.hash.slice(1))) e.preventDefault()
}

/** paid: 有料広告からの流入専用ページ（/lp/internet/）。許可リストの案件だけを表示する */
export function InternetDiagnosisPage({ paid = false }: { paid?: boolean }) {
  useSeo(paid ? paidInternetMeta : internetMeta)
  const offers = paid ? paidLpOffers : internetOffers
  /** 表示中の質問番号（0始まり）。質問数と同じになったら結果を表示する */
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<InternetAnswers>({})
  /** 結果画面で任意に選ぶ携帯会社・地域（判定には使わず、計測にも送らない） */
  const [conditions, setConditions] = useState<OfferConditions>({})
  /** 計測：開始・完了は1回の診断（再診断までの間）につき1回だけ送る */
  const attempt = useRef({ started: false, completed: false })
  /** 連打対策：同じ質問への回答は、画面が次へ切り替わるまで1回だけ受け付ける */
  const answeredStep = useRef<number | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const heroCtaRef = useRef<HTMLAnchorElement>(null)
  const shownStep = useRef(0)
  const [showSticky, setShowSticky] = useState(false)

  const finished = step >= questions.length
  const result = finished ? diagnoseInternet(answers) : null
  const groups = result ? selectInternetOfferGroups(offers, result.type, answers, conditions) : { matched: [], alternatives: [] }
  // その他の比較候補（結果カード2件とは別枠。広告専用ページでは出さない）
  const extraOffers = result && !paid ? selectExtraOffers(offers, result.type, answers, conditions) : []
  const resultOffers = [...groups.matched, ...groups.alternatives, ...extraOffers]

  // 質問・結果が切り替わったら、見出しにフォーカスして診断エリアの先頭を見せる（最初の表示では動かさない）
  useEffect(() => {
    answeredStep.current = null
    if (shownStep.current === step) return
    shownStep.current = step
    headingRef.current?.focus({ preventScroll: true })
    const el = panelRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top
    const offset = fixedHeaderBottom() + 12
    if (finished || top < offset || top > window.innerHeight * 0.45) window.scrollTo({ top: top + window.scrollY - offset })
  }, [step, finished])

  // 下部の固定CTA（スマホ・診断を始める前だけ）：最初のCTAが画面外に出たときだけ表示し、診断・掲載サービス・下部CTA・フッターが見えている間は隠す
  const beforeStart = step === 0 && !finished
  useEffect(() => {
    // 診断を始めたら固定CTA自体を描画しないので、監視もしない
    if (!beforeStart || typeof IntersectionObserver === 'undefined') return
    const hero = heroCtaRef.current
    const blockers = [document.getElementById('diagnosis'), document.querySelector('.inet-services'), document.querySelector('.inet-final'), document.querySelector('.site-footer')]
    const targets = [hero, ...blockers].filter((t): t is HTMLElement => !!t)
    const visible = new Map<Element, boolean>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting)
      const heroVisible = !hero || visible.get(hero) !== false
      setShowSticky(!heroVisible && !blockers.some((b) => b && visible.get(b)))
    })
    targets.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [beforeStart])

  const resultOfferCount = groups.matched.length + groups.alternatives.length
  const [showResultSticky, setShowResultSticky] = useState(false)
  useEffect(() => {
    if (!finished || resultOfferCount === 0 || typeof IntersectionObserver === 'undefined') return
    const offersEl = document.getElementById('inet-offers')
    const footer = document.querySelector('.site-footer')
    const targets = [offersEl, footer].filter((t): t is HTMLElement => !!t)
    if (!offersEl) return
    const visible = new Map<Element, boolean>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting)
      setShowResultSticky(!targets.some((t) => visible.get(t) !== false))
    })
    targets.forEach((t) => io.observe(t))
    return () => {
      io.disconnect()
      setShowResultSticky(false)
    }
  }, [finished, resultOfferCount])
  // 診断前：掲載一覧の回線種別の絞り込み（表示だけ。案件の選定・順番・計測は変えない）
  const [listFilter, setListFilter] = useState<LineKind | 'all'>('all')

  // 広告専用LPの hero：回線タイプ別リンク。既存の絞り込みを選んだ状態で掲載一覧へ移動する（計測は1操作1件。絞り込みボタンの計測は送らない）
  const compareType = (e: MouseEvent<HTMLAnchorElement>, kind: LineKind) => {
    setListFilter(kind)
    jumpTo(e)
    requestAnimationFrame(() => document.getElementById('inet-services')?.focus({ preventScroll: true }))
    trackInternet('inpage_nav_click', { nav_id: 'hero_type_compare', line_kind: kind })
  }

  const question = questions[step]
  const answer = (id: string) => {
    if (answeredStep.current === step) return
    answeredStep.current = step
    if (!attempt.current.started) {
      attempt.current.started = true
      trackInternet('diagnosis_start')
    }
    if (paid) trackInternet('paid_full_step', { step_number: step + 1 })
    const next = { ...answers, [question.id]: id }
    setAnswers(next)
    if (step + 1 === questions.length && !attempt.current.completed) {
      attempt.current.completed = true
      trackInternet('diagnosis_complete', { result_type: diagnoseInternet(next).type })
    }
    setStep(step + 1)
  }
  const restart = () => {
    attempt.current = { started: false, completed: false }
    setAnswers({})
    setConditions({})
    setStep(0)
  }
  const startDiagnosis = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    if (!scrollToId('diagnosis')) return
    if (paid) trackInternet('paid_full_cta')
    headingRef.current?.focus({ preventScroll: true })
  }

  // 関連コラム（ネット回線の固定費見直しコラム。新しい順に3本まで）
  const internetColumns = publishedFixedCostColumns.filter((c) => c.category === 'internet').slice(0, 3)

  // 結果に出した案件は、下の「掲載中のサービス」には重ねて出さない（同じ広告を同時に2回表示しない）
  const listedOffers = selectAllOffers(offers).filter((o) => !resultOffers.some((r) => r.id === o.id))

  // バナー広告：診断を始める前と結果だけ（質問の途中は出さない）。本文の幅は変えず、実測した余白に収まる素材だけを出す
  const bannerPhase = paid ? null : finished ? 'result' : step === 0 ? 'entry' : null
  const layout = useBannerLayout(bannerPhase)
  const resultOfferKey = resultOffers.map((o) => o.id).join()
  const banners = useMemo<BannerSelection>(() => {
    if (!bannerPhase || !layout) return {}
    return selectBanners({
      category: 'internet',
      page: paid ? 'paid' : 'organic',
      phase: bannerPhase,
      sideGutter: layout.sideGutter,
      contentWidth: layout.contentWidth,
      mobile: layout.mobile,
      allowOfferIds: paid ? paidLpOfferIds : undefined,
      // 結果カードと同じ案件のバナーは出さない
      excludeOfferIds: resultOfferKey ? resultOfferKey.split(',') : [],
      // 結果では、回答と明確に合わない案件（工事できないのに光回線など）や、条件の合わない案件のバナーも出さない
      isOfferAllowed:
        bannerPhase === 'result'
          ? (id) => {
              const o = internetOffers.find((x) => x.id === id)
              return !!o && isOfferCompatible(o, answers) && isOfferEligible(o, conditions)
            }
          : undefined,
    })
  }, [bannerPhase, layout, paid, resultOfferKey, answers, conditions])
  // 診断前の追加枠（FV直下・診断説明後）：既存の枠で使っていない素材から。診断説明後は、診断開始CTA下の枠（entry_inline）と合わせて上限まで
  const entryRows = useMemo(
    () =>
      bannerPhase === 'entry' && layout
        ? selectEntryRows(
            {
              category: 'internet',
              page: paid ? 'paid' : 'organic',
              phase: 'entry',
              sideGutter: layout.sideGutter,
              contentWidth: layout.contentWidth,
              mobile: layout.mobile,
              allowOfferIds: paid ? paidLpOfferIds : undefined,
              viewportWidth: document.documentElement.clientWidth,
              viewportHeight: window.innerHeight,
            },
            Object.values(banners).map((c) => c!.id),
            (layout.mobile ? 1 : 2) - (banners.entry_inline ? 1 : 0),
            entryRowHeight(),
          )
        : { fv: [], intro: [] },
    [bannerPhase, layout, paid, banners],
  )
  const entryRowKey = [...entryRows.fv, ...entryRows.intro].map((c) => c.id).join()
  const [adRowVisible, setAdRowVisible] = useState(false)
  useEffect(() => {
    if (!entryRowKey || typeof IntersectionObserver === 'undefined') return
    const visible = new Map<Element, boolean>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting)
      setAdRowVisible([...visible.values()].some(Boolean))
    })
    document.querySelectorAll('.inet-adrow').forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      setAdRowVisible(false)
    }
  }, [entryRowKey])
  const entrySticky = showSticky && !adRowVisible
  // FV直下の枠は、診断前は最初の HTML から高さを確保しておく（後から広告が入っても下の内容を動かさない）
  const entryRow = (row: BannerCreative[], name: 'fv' | 'intro') =>
    (row.length > 0 || (name === 'fv' && bannerPhase === 'entry')) && (
      <div className={`inet-wrap inet-adrow inet-adrow--${name}`}>
        {row.map((c, i) => {
          const placement = `entry_${name}_${i + 1}` as BannerPlacement
          return <BannerSlot key={`${placement}-${c.id}`} creative={c} placement={placement} track={trackBanner} />
        })}
      </div>
    )
  // 左右の余白の枠（group 1：入口の説明 / 結果、2：比較表、3：よくある質問）
  const sides = (group: '' | '_2' | '_3') =>
    layout &&
    (['left', 'right'] as const).map((side) => {
      const placement = `side_${side}${group}` as BannerPlacement
      const c = banners[placement]
      return (
        c && (
          <BannerSlot
            key={`${placement}-${c.id}`}
            creative={c}
            placement={placement}
            track={trackBanner}
            className="ad-banner--side"
            style={{ [side]: Math.max(BANNER_MARGIN / 2, (layout.sideGutter - c.width) / 2) }}
          />
        )
      )
    })
  const inline = (placement: BannerPlacement) => {
    const c = banners[placement]
    return c && <BannerSlot key={`${placement}-${c.id}`} creative={c} placement={placement} track={trackBanner} />
  }

  return (
    <div className={`inet${paid ? ' inet--paid-cro' : ''}`}>
      {paid ? <PaidInternetCompare offers={listedOffers} heroRef={heroCtaRef} onFullDiagnosis={startDiagnosis} finished={finished} /> : <>
      <div className="inet-crumb">
        <nav className="inet-wrap breadcrumb" aria-label="パンくずリスト">
          <ol>
            <li>
              <Link to="/">ホーム</Link>
            </li>
            <li aria-current="page">ネット回線診断</li>
          </ol>
        </nav>
      </div>

      {/* 1. ファーストビュー：スマホはコピー → 安心要素 → CTA → イラストの順（DOM 順と表示順を合わせる） */}
      <section className="inet-fv" aria-labelledby="inet-title">
        <div className="inet-wrap inet-fv__inner">
          <div className="inet-fv__copy">
            <p className="inet-fv__brand">ネット回線ピッタリ診断</p>
            {paid ? (
              <>
                {/* 広告専用LPだけの hero（自然検索のページは従来どおり） */}
                <p className="inet-fv__eyebrow">ネット料金・通信速度・工事のことでお悩みの方へ</p>
                <h1 id="inet-title">
                  <span className="phrase">あなたに合うネット回線を</span>
                  <em className="phrase">約1分で診断</em>
                </h1>
                <p className="inet-fv__lead">
                  光回線・ホームルーター・モバイルWi-Fi。8つの質問で、
                  <span className="phrase">暮らしに合いやすい回線タイプと</span>
                  <span className="phrase">サービス候補がわかります。</span>
                </p>
                <ul className="inet-chips" aria-label="この診断の特徴">
                  <li>完全無料</li>
                  <li>登録不要</li>
                  <li>8問だけ</li>
                </ul>
              </>
            ) : (
              <>
                <p className="inet-fv__eyebrow">ネット回線選びで迷っている方へ</p>
                <h1 id="inet-title">
                  <span className="phrase">あなたの暮らしに合う</span>
                  <em className="phrase">ネット回線はどれ？</em>
                </h1>
                <p className="inet-fv__lead">
                  光回線・ホームルーター・モバイルWi-Fi。8つの質問で、
                  <span className="phrase">使い方に合いやすい回線と</span>
                  <span className="phrase">確認したいサービスがわかります。</span>
                </p>
                <ul className="inet-chips" aria-label="この診断の特徴">
                  <li>完全無料</li>
                  <li>登録不要</li>
                  <li>約1分</li>
                </ul>
              </>
            )}
            <a ref={heroCtaRef} href="#diagnosis" className="inet-cta inet-fv__cta" onClick={startDiagnosis}>
              無料で自分に合う回線を調べる<span aria-hidden="true">›</span>
            </a>
            <p className="inet-fv__sub">個人情報の入力不要・診断だけでもOK</p>
            {listedOffers.length > 0 && (
              <a
                href="#inet-services"
                className="inet-textlink inet-fv__list"
                onClick={(e) => {
                  jumpTo(e)
                  trackInternet('inpage_nav_click', { nav_id: 'service_list' })
                }}
              >
                掲載中のサービス一覧を見る<span aria-hidden="true"> ↓</span>
              </a>
            )}
          </div>
          {paid ? (
            // 広告専用LP：回線タイプが決まっている方向けに、掲載一覧（既存の絞り込み）へのリンク。診断開始CTAが主役
            <nav className="inet-v5nav" aria-labelledby="inet-v5nav-title">
              <p id="inet-v5nav-title" className="inet-v5nav__title">
                回線タイプが決まっている方へ
              </p>
              <p className="inet-v5nav__sub">診断せずに掲載サービスを比較できます。</p>
              <div className="inet-v5nav__list">
                {lineTypes.map((t) => (
                  <a key={t.kind} href="#inet-services" className="inet-v5nav__choice" onClick={(e) => compareType(e, t.kind)}>
                    <img src={cardImage[t.kind]} alt="" width="48" height="48" />
                    <span>
                      <strong>{t.name}を比較する</strong>
                      <small>{compareHints[t.kind]}</small>
                    </span>
                    <span className="inet-v5nav__chevron" aria-hidden="true">
                      ›
                    </span>
                  </a>
                ))}
              </div>
              <p className="inet-v5nav__note">イラストは回線タイプのイメージです。</p>
            </nav>
          ) : (
          <div className="inet-fv__art">
            <p className="inet-fv__art-title">3種類から、暮らしに合う回線を診断</p>
            <ul>
              {lineTypes.map((t) => (
                <li key={t.kind}>
                  <img src={lineImage[t.kind]} alt="" width="200" height="150" />
                  <b>{t.name}</b>
                  <small>{t.hint}</small>
                </li>
              ))}
            </ul>
            <p className="inet-fv__art-note">回線タイプのイメージ（実際の製品ではありません）</p>
          </div>
          )}
        </div>
      </section>
      {entryRow(entryRows.fv, 'fv')}

      {/* 2. よくある悩みと診断の流れ → 再CTA */}
      <section className="inet-section inet-intro" aria-labelledby="inet-troubles-title">
        <div className="inet-wrap">
          <h2 id="inet-troubles-title" className="inet-h2">
            <span className="phrase">こんなとき、</span>
            <span className="phrase">まずは診断から。</span>
          </h2>
          <p className="inet-intro__lead">自分の使い方を整理してから、サービスを比較できます。</p>
          <ul className="inet-troubles">
            {troubles.map((t) => (
              <li key={t.image}>
                <img src={img(t.image)} alt="" width="200" height="150" loading="lazy" />
                {t.text}
              </li>
            ))}
          </ul>
          <ol className="inet-steps" aria-label="診断の流れ">
            <li>
              <b aria-hidden="true">1</b>
              <div>
                <strong>8つの質問に回答</strong>
                <span>暮らしや使い方について選ぶだけ。</span>
              </div>
            </li>
            <li>
              <b aria-hidden="true">2</b>
              <div>
                <strong>回線タイプを診断</strong>
                <span>あなたの条件に合いやすい回線がわかります。</span>
              </div>
            </li>
            <li>
              <b aria-hidden="true">3</b>
              <div>
                <strong>サービス候補を確認</strong>
                <span>料金や提供条件はリンク先でチェック。</span>
              </div>
            </li>
          </ol>
          <a href="#diagnosis" className="inet-cta inet-intro__cta" onClick={startDiagnosis}>
            無料診断を始める<span aria-hidden="true">›</span>
          </a>
          {banners.entry_inline && (
            <BannerSlot key={`entry_inline-${banners.entry_inline.id}`} creative={banners.entry_inline} placement="entry_inline" track={trackBanner} />
          )}
        </div>
        {bannerPhase === 'entry' && sides('')}
      </section>
      {entryRow(entryRows.intro, 'intro')}
      </>}

      {/* 3. 質問と診断結果 */}
      <section id="diagnosis" className={`inet-diagnosis${finished ? ' is-result' : ''}`} tabIndex={-1} aria-labelledby="inet-diagnosis-title">
        <div className={`inet-wrap ${finished ? 'inet-wrap--result' : 'inet-wrap--quiz'}`}>
          <h2 id="inet-diagnosis-title" className={finished ? 'visually-hidden' : 'inet-diagnosis__title'}>
            {finished ? 'あなたの診断結果' : 'あなたに合うネット回線を診断'}
          </h2>
          <div ref={panelRef} className={finished ? 'inet-result-wrap' : 'inet-panel'}>
            {result ? (
              <InternetResult
                type={result.type}
                reasons={result.reasons}
                matched={groups.matched}
                alternatives={groups.alternatives}
                extras={extraOffers}
                conditions={conditions}
                onConditionsChange={setConditions}
                headingRef={headingRef}
                onRestart={restart}
              />
            ) : (
              <div className="inet-quiz" key={step}>
                <div className="inet-quiz__step">
                  <span>ネット回線診断</span>
                  <span>
                    <b>{step + 1}</b> / {questions.length}
                  </span>
                </div>
                <div
                  className="inet-quiz__track"
                  role="progressbar"
                  aria-label="診断の進み具合"
                  aria-valuemin={0}
                  aria-valuemax={questions.length}
                  aria-valuenow={step + 1}
                  aria-valuetext={`全${questions.length}問中${step + 1}問目`}
                >
                  <span style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
                </div>
                <p className="inet-quiz__note">{progressNote(step)}</p>
                <h3 id="inet-question" ref={headingRef} tabIndex={-1}>
                  {question.phrases.map((phrase, i) => (
                    <Fragment key={phrase}>
                      {i > 0 && <wbr />}
                      {phrase}
                    </Fragment>
                  ))}
                </h3>
                <div className="inet-answers" role="group" aria-labelledby="inet-question">
                  {question.options.map((o) => {
                    const selected = answers[question.id] === o.id
                    return (
                      <button
                        key={`${question.id}-${o.id}`}
                        type="button"
                        className={selected ? 'is-selected' : undefined}
                        aria-pressed={selected}
                        onClick={() => answer(o.id)}
                      >
                        <span>{o.label}</span>
                        <span className="inet-answers__mark" aria-hidden="true">
                          {selected ? '✓' : ''}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <div className="inet-quiz__foot">
                  {step > 0 ? (
                    <button type="button" className="inet-back" onClick={() => setStep(step - 1)}>
                      ← 前の質問に戻る
                    </button>
                  ) : (
                    <span />
                  )}
                  <span className="inet-quiz__hint">選ぶと次の質問へ進みます。回答は保存されません</span>
                </div>
              </div>
            )}
          </div>
          {finished && banners.result_bottom && !banners.result_bottom_2 && inline('result_bottom')}
          {finished && banners.result_bottom && banners.result_bottom_2 && (
            <div className="ad-banner-pair">
              {inline('result_bottom')}
              {inline('result_bottom_2')}
            </div>
          )}
        </div>
        {bannerPhase === 'result' && sides('')}
      </section>

      {/* 4. 回線タイプ別の比較表（色とラベルの両方で区別する） */}
      <section className="inet-section inet-types" aria-labelledby="inet-types-title">
        <div className="inet-wrap">
          <h2 id="inet-types-title" className="inet-h2">
            3種類のネット回線、<span className="phrase">何が違う？</span>
          </h2>
          <table className="inet-table">
            <thead>
              <tr>
                <th scope="col">比較項目</th>
                {lineTypes.map((t) => (
                  <th key={t.name} scope="col" className={`is-${t.kind}`}>
                    <img src={lineImage[t.kind]} alt="" width="200" height="150" loading="lazy" />
                    {t.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lineRows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  {r.cells.map((c, i) => (
                    <td key={lineTypes[i].name} className={c.good ? 'is-good' : undefined}>
                      {c.mark && <strong aria-hidden="true">{c.mark}</strong>}
                      {c.text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="inet-note">一般的な特徴です。速度・容量・利用場所・工事の条件は、サービスや契約内容によって異なります。イラストはイメージです。</p>
          {inline('body_inline')}
        </div>
        {sides('_2')}
      </section>

      {/* 5. 回線選びの解説 */}
      <section className="inet-tips" aria-labelledby="inet-tips-title">
        <div className="inet-wrap">
          <h2 id="inet-tips-title" className="inet-h2">
            契約前に確認したい<span className="phrase">4つのポイント</span>
          </h2>
          <ol className="inet-tips__list">
            {tips.map((t, i) => (
              <li key={t.title}>
                <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. 掲載中のサービス（診断結果に出したものは除く） */}
      {!paid && listedOffers.length > 0 && (
        <section id="inet-services" className="inet-section inet-services" tabIndex={-1} aria-labelledby="inet-services-title">
          <div className="inet-wrap">
            <h2 id="inet-services-title" className="inet-h2">
              {finished ? 'そのほかの掲載サービス' : '掲載中のネット回線サービス'}
            </h2>
            <p className="inet-disclosure">
              <span className="inet-pr">PR</span>
              広告リンクのあるサービスを掲載しています。掲載順はおすすめの順位ではありません。どれが合いやすいかは、上の診断で確認できます。画像は回線タイプのイメージで、実際の製品ではありません。
            </p>
            {!finished && (
              <div className="inet-filter" role="group" aria-label="回線の種類で絞り込む">
                {(
                  [
                    ['all', 'すべて'],
                    ['fiber', '光回線'],
                    ['home-router', 'ホームルーター'],
                    ['mobile-wifi', 'モバイル回線'],
                  ] as const
                ).map(([k, name]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={listFilter === k}
                    onClick={() => {
                      if (listFilter === k) return
                      setListFilter(k)
                      trackInternet('inpage_nav_click', { nav_id: 'list_filter', line_kind: k })
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
            <div className="inet-cards">
              {listedOffers
                .filter((o) => finished || listFilter === 'all' || offerKind(o) === listFilter)
                .map((o) => (
                  <OfferCard key={o.id} offer={o} placement="list" />
                ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. よくある質問 */}
      <section className="inet-section inet-faq" aria-labelledby="inet-faq-title">
        <div className="inet-wrap">
          <h2 id="inet-faq-title" className="inet-h2">
            よくある質問
          </h2>
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>
                <span aria-hidden="true">Q</span>
                {f.q}
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
          {inline('body_inline_2')}
        </div>
        {sides('_3')}
      </section>

      {/* 7-2. ネット回線の見直しコラム（自然検索用ページだけ。広告専用ページには出さない） */}
      {!paid && internetColumns.length > 0 && (
        <section className="inet-section inet-columns" aria-labelledby="inet-columns-title">
          <div className="inet-wrap fc-col">
            <h2 id="inet-columns-title" className="inet-h2">
              ネット回線の見直しコラム
            </h2>
            <ul className="fc-grid">
              {internetColumns.map((c) => (
                <li key={c.slug}>
                  <FixedCostColumnCard c={c} compact />
                </li>
              ))}
            </ul>
            <p className="inet-columns__more">
              <Link to={fixedCostColumnListPath}>固定費見直しコラムをすべて見る →</Link>
            </p>
          </div>
        </section>
      )}

      {/* 8. ページ下部の診断誘導 */}
      <section className="inet-final" aria-labelledby="inet-final-title">
        <img className="inet-final__art" src={img('router-mascot.svg')} alt="" width="156" height="150" loading="lazy" />
        <h2 id="inet-final-title">
          自分に合ったネット回線を<span className="phrase">見つけよう</span>
        </h2>
        <p>{finished ? '回答を変えて、もう一度試すこともできます。' : 'まずは無料診断から。約1分で終わります。'}</p>
        <a href="#diagnosis" className="inet-cta" onClick={startDiagnosis}>
          {finished ? '診断結果を見る' : '無料診断を始める'}
          <span aria-hidden="true">›</span>
        </a>
      </section>

      {!paid && <section id="other-costs" className="inet-wrap inet-others" tabIndex={-1} aria-labelledby="other-costs-title">
        <h2 id="other-costs-title" className="section__title section__title--small">
          ほかの固定費もチェック
        </h2>
        <div className="cost-grid cost-grid--three">
          {fixedCostCategories
            .filter((c) => c.path !== internetPath)
            .map((c) => (
              <FixedCostCard key={c.id} category={c} />
            ))}
        </div>
      </section>}

      {/* 診断を始める前だけ、最初のCTAが画面外に出たときに表示する（スマホのみ。診断への内部リンクで、広告リンクは置かない） */}
      {finished && resultOfferCount > 0 && (
        <div className={`inet-sticky${showResultSticky ? ' is-visible' : ''}`} aria-hidden={!showResultSticky}>
          <a
            href="#inet-offers"
            className="inet-cta"
            tabIndex={showResultSticky ? 0 : -1}
            onClick={(e) => {
              jumpTo(e)
              trackInternet('inpage_nav_click', { nav_id: 'result_offers_sticky', ...(result ? { result_type: result.type } : {}) })
            }}
          >
            あなたに合う候補を見る<span aria-hidden="true">›</span>
          </a>
        </div>
      )}
      {beforeStart && (
        <div className={`inet-sticky${entrySticky ? ' is-visible' : ''}`} aria-hidden={!entrySticky}>
          <a href={paid ? '#inet-services' : '#diagnosis'} className="inet-cta" tabIndex={entrySticky ? 0 : -1} onClick={paid ? (e) => { jumpTo(e); trackInternet('inpage_nav_click', {nav_id:'service_list'}) } : startDiagnosis}>
            {paid ? '掲載サービスを比較する' : '無料診断を始める'}<span aria-hidden="true">›</span>
          </a>
        </div>
      )}
    </div>
  )
}

/** バナーの計測。診断の種類・流入区分（広告専用ページでは paid_lp）は trackInternet が付ける */
function trackBanner(name: BannerEventName, params: BannerEventParams) {
  trackInternet(name, params)
}

/** スマホ（サイド枠なし・本文1枠まで）として扱う画面幅の上限 */
const BANNER_MOBILE_MAX = 767

interface BannerLayout {
  sideGutter: number
  contentWidth: number
  mobile: boolean
}

/**
 * バナーを置ける余白を実測する（本文の幅は変えない）。最初の表示（プリレンダリング）ではバナーを出さず、
 * 表示後に測る。画面幅が変わっても、値が変わらなければ再描画しない
 */
/** FV直下の枠で確保した高さ（CSS の min-height から上下の余白を除いたもの）。並びの広告はこの高さに収める */
function entryRowHeight(): number {
  const el = document.querySelector('.inet-adrow--fv')
  if (!el) return 0
  const s = getComputedStyle(el)
  return parseFloat(s.minHeight) - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)
}

function useBannerLayout(phase: 'entry' | 'result' | null): BannerLayout | null {
  const [layout, setLayout] = useState<BannerLayout | null>(null)
  useEffect(() => {
    if (!phase) return
    const measure = () => {
      // サイド枠の余白は、ページ全体で最も広い本文（.inet-wrap）を基準にする。結果下部の幅は診断結果の本文で測る
      const page = document.querySelector('.inet-intro .inet-wrap')
      const body = document.querySelector(phase === 'result' ? '#diagnosis .inet-wrap' : '.inet-intro .inet-wrap')
      if (!page || !body) return
      const inner = (el: Element) => {
        const r = el.getBoundingClientRect()
        const s = getComputedStyle(el)
        return { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight) }
      }
      const p = inner(page)
      const b = inner(body)
      const vw = document.documentElement.clientWidth
      const next = {
        sideGutter: Math.floor(Math.min(p.left, vw - p.right)),
        contentWidth: Math.floor(b.right - b.left),
        mobile: vw <= BANNER_MOBILE_MAX,
      }
      setLayout((prev) =>
        prev && prev.sideGutter === next.sideGutter && prev.contentWidth === next.contentWidth && prev.mobile === next.mobile ? prev : next,
      )
    }
    const frame = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', measure)
    }
  }, [phase])
  return phase ? layout : null
}

/** 公開中の案件すべて（広告コードが未登録のものは出さない）。並びは priority の高い順 */
function selectAllOffers(offers: InternetOffer[]): InternetOffer[] {
  return offers.filter((o) => o.enabled && o.affiliateHtml !== '').sort((a, b) => b.priority - a.priority)
}

interface InternetResultProps {
  type: InternetDiagnosisType
  reasons: string[]
  matched: InternetOffer[]
  alternatives: InternetOffer[]
  /** その他の比較候補（結果カード2件とは別枠） */
  extras: InternetOffer[]
  conditions: OfferConditions
  onConditionsChange: (c: OfferConditions) => void
  headingRef: RefObject<HTMLHeadingElement | null>
  onRestart: () => void
}

/** 結果：コンパクトな結果ヘッダー → すぐに候補カード → 短い比較 → 詳しい理由・確認ポイント */
function InternetResult({ type, reasons, matched, alternatives, extras, conditions, onConditionsChange, headingRef, onRestart }: InternetResultProps) {
  const { line, lead, label, features, checkPoints, description } = internetTypes[type]
  const offers = [...matched, ...alternatives]
  const alternativeIds = new Set(alternatives.map((o) => o.id))

  return (
    <div className="inet-result">
      <section className="inet-rhead" aria-labelledby="inet-result-title">
        <div>
          <p className="inet-rhead__eyebrow">
            <span aria-hidden="true">✓ </span>診断完了<span aria-hidden="true">｜</span>
            <span className="visually-hidden">。</span>診断結果
          </p>
          <h3 id="inet-result-title" ref={headingRef} tabIndex={-1}>
            <span className="inet-rhead__pre">
              あなたに合いやすい回線は<span className="visually-hidden">：</span>
            </span>
            <strong>{line}</strong>
          </h3>
          <p className="inet-rhead__type">
            {label.map((phrase, i) => (
              <span key={phrase} className="phrase">
                {i === 0 && '「'}
                {phrase}
                {i === label.length - 1 && '」'}
              </span>
            ))}
          </p>
          <p className="inet-rhead__lead">
            {lead.map((phrase) => (
              <span key={phrase} className="phrase">
                {phrase}
              </span>
            ))}
          </p>
          <ul className="inet-rhead__tags" aria-label="このタイプの特徴">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <img className="inet-rhead__art" src={lineImage[resultKind[type]]} alt="" width="200" height="150" />
      </section>

      <section className="inet-rdetails inet-rdetails--reasons" aria-labelledby="inet-reasons-title">
        <h4 id="inet-reasons-title">この診断結果になった理由</h4>
        <ol className="inet-reasons">
          {reasons.map((r, i) => (
            <li key={r}>
              <b aria-hidden="true">{i + 1}</b>
              {r}
            </li>
          ))}
        </ol>
      </section>

      {offers.length === 0 ? (
        <section className="inet-empty" aria-labelledby="inet-empty-title">
          <img className="inet-empty__art" src={img('guide.svg')} alt="" width="156" height="150" />
          <div>
            <p className="inet-empty__label">提携先を準備中</p>
            <h4 id="inet-empty-title">
              <span className="phrase">現在、このタイプ向けの</span>
              <span className="phrase">提携先を準備しています</span>
            </h4>
            <p>速度重視の場合は、提供エリアや建物条件を確認しながら光回線を比較するのがおすすめです。</p>
            <div className="inet-empty__actions">
              <a href="#other-costs" className="inet-cta inet-cta--small" onClick={jumpTo}>
                他の固定費診断を見る
              </a>
              <Link to="/" className="inet-textlink">
                トップへ戻る
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section id="inet-offers" className="inet-roffers" tabIndex={-1} aria-labelledby="inet-offers-title">
          <div className="inet-next">
            <span className="inet-next__num" aria-hidden="true">
              次
            </span>
            <div>
              <h4 id="inet-offers-title">{matched.length > 0 ? 'あなたの条件で確認したいサービス' : '比較候補のサービス'}</h4>
              <p>
                {matched.length > 0
                  ? '使い方に合う候補から、料金・提供条件を確認しましょう。'
                  : 'このタイプ向けの提携先は準備中のため、回答の条件で利用できる可能性があるサービスを、比較のために掲載しています。最適な回線と断定するものではありません。'}
              </p>
            </div>
          </div>
          <p className="inet-disclosure">
            <span className="inet-pr">PR</span>
            広告リンクのあるサービスを掲載しています。掲載順はおすすめの順位ではありません。画像は回線タイプのイメージで、実際の製品ではありません。
          </p>
          {alternatives.length > 0 && matched.length > 0 && (
            <p className="inet-result__alt-note">
              「比較候補」は、診断タイプとは回線の種類などが異なるサービスです。比較のために掲載しており、最適な回線と断定するものではありません。
            </p>
          )}
          {resultKind[type] === 'fiber' && <OfferConditionsForm conditions={conditions} onChange={onConditionsChange} />}
          <div className={`inet-cards${offers.length === 1 ? ' is-single' : ''}`}>
            {offers.map((o) => (
              <OfferCard key={o.id} offer={o} alternative={alternativeIds.has(o.id)} placement="result" type={type} />
            ))}
          </div>
          {offers.length > 1 && <CompareTable offers={offers} alternativeIds={alternativeIds} />}
          {extras.length > 0 && (
            <div className="inet-extra" aria-labelledby="inet-extra-title">
              <h4 id="inet-extra-title">その他の比較候補</h4>
              <p className="inet-extra__note">
                上の候補とは別に、この診断タイプで比較できるサービスです。掲載順はおすすめの順位ではありません。料金・提供エリア・通信条件はリンク先でご確認ください。
              </p>
              <div className="inet-cards is-single">
                {extras.map((o) => (
                  <OfferCard key={o.id} offer={o} placement="result_extra" type={type} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="inet-rdetails" aria-labelledby="inet-checks-title">
        <p className="inet-rdetails__desc">{description}</p>
        <h4 id="inet-checks-title">申し込み前に確認したいポイント</h4>
        <ul className="inet-rdetails__checks" aria-labelledby="inet-checks-title">
          {checkPoints.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <p className="inet-disclaimer">
        この診断は通信速度、料金、提供可否を保証するものではありません。実際の速度は利用環境や混雑状況などによって変わります。提供エリア、料金、工事条件、キャンペーン等は、各サービスのリンク先で最新情報をご確認ください。
      </p>
      <div className="inet-result__actions">
        <button type="button" className="inet-back" onClick={onRestart}>
          もう一度診断する
        </button>
      </div>
    </div>
  )
}

/** 光回線タイプの結果で、任意に選べる条件（セット割・提供地域が限られるサービスを、条件が合う人にだけ表示する） */
function OfferConditionsForm({ conditions, onChange }: { conditions: OfferConditions; onChange: (c: OfferConditions) => void }) {
  return (
    <details className="inet-conditions" open={!!(conditions.carrier || conditions.region)}>
      <summary>スマホのセット割・お住まいの地域で候補を確認（任意）</summary>
      <p>スマホとのセット割や、提供地域が限られるサービスも候補に加えます。選んだ内容は保存・送信しません。</p>
      <div className="inet-conditions__fields">
        <label>
          <span>お使いのスマホ</span>
          <select
            value={conditions.carrier ?? ''}
            onChange={(e) => onChange({ ...conditions, carrier: (e.target.value || undefined) as OfferConditions['carrier'] })}
          >
            <option value="">選択しない・その他</option>
            <option value="au">au・UQ mobile</option>
            <option value="softbank">SoftBank・Y!mobile</option>
          </select>
        </label>
        <label>
          <span>お住まいの地域</span>
          <select
            value={conditions.region ?? ''}
            onChange={(e) => onChange({ ...conditions, region: (e.target.value || undefined) as OfferConditions['region'] })}
          >
            <option value="">選択しない・九州以外</option>
            <option value="kyushu">九州</option>
          </select>
        </label>
      </div>
    </details>
  )
}

interface OfferCardProps {
  offer: InternetOffer
  /** 診断タイプ向けではない比較候補（最適とは断定しない） */
  alternative?: boolean
  placement: 'result' | 'result_extra' | 'list'
  type?: InternetDiagnosisType
}

/** カードのタグに出すラベル。回線種別・工事は別に出し、ヘッダーのラベルと重なるもの（携帯会社向け）や、分類だけのものは出さない */
const conditionLabels = new Set(['九州7県の一部地域', '端末により持ち運び可', '愛知・岐阜・三重・静岡・長野の一部地域限定', '一部地域限定'])

/**
 * 案件カード：ラベル → サービス名・短い説明・回線の種類と条件 → 特徴 → 申し込み前に確認 → A8 の広告リンク → 補足説明（折りたたみ）。
 * 広告リンクは A8.net の広告コードをそのまま出す（文言・href・計測用画像は変えない。カード全体はリンクにしない）。
 * 提供条件・制限（申し込み前に確認・工事・地域）は折りたたまない
 */
function OfferCard({ offer, alternative, placement, type }: OfferCardProps) {
  const impressionRef = useRef<HTMLElement>(null)
  usePaidOfferImpression(impressionRef, offer.id, placement, typeof location !== 'undefined' && location.pathname.replace(/\/+$/, '') === '/lp/internet')
  // 広告コードの HTML は変えず、広告リンクそのもののクリックだけを計測する（カードの他の場所では送らない）
  const onClickCapture = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest('.affiliate-ad a'))
      trackInternet('offer_click', { offer_id: offer.id, placement, ...(type ? { result_type: type } : {}) })
  }
  const id = placement === 'result' ? `offer-${offer.id}` : placement === 'result_extra' ? `extra-${offer.id}` : `listed-${offer.id}`
  const copy = internetOfferCopy[offer.id]
  const invite = internetOfferInvite[offer.id]
  return (
    <article ref={impressionRef} className="inet-card" id={id} tabIndex={-1} aria-labelledby={`${id}-name`} onClickCapture={onClickCapture}>
      <div className={`inet-card__head${alternative ? ' is-alt' : ''}`}>
        <span>{alternative ? '比較候補（診断タイプとは異なる回線）' : copy?.label}</span>
        <span className="inet-pr">PR</span>
      </div>
      <div className="inet-card__body">
        <div className="inet-card__top">
          <figure>
            <img src={cardImage[offerKind(offer)]} alt="" width="88" height="76" loading="lazy" />
            <figcaption>イメージ</figcaption>
          </figure>
          <div>
            <h4 id={`${id}-name`}>{offer.name}</h4>
            {copy && <p className="inet-card__tagline">{copy.tagline}</p>}
            <ul className="inet-card__chips" aria-label="回線の種類と条件">
              <li>{offer.compare.line}</li>
              <li>工事：{offer.compare.construction}</li>
              {offer.labels
                .filter((l) => conditionLabels.has(l))
                .map((l) => (
                  <li key={l}>{l}</li>
                ))}
            </ul>
          </div>
        </div>
        <ul className="inet-card__points" aria-label="こんな方に合いやすい">
          {offer.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="inet-card__check">
          <b>申し込み前に確認：</b>
          {offer.compare.check}
        </p>
        <div className="inet-card__action">
          {invite && <p className="inet-card__invite">{invite}</p>}
          <div className={`aff-cta-shell${ctaStyleApprovedOfferIds.has(offer.id) ? ' aff-style-approved' : ''}`}>
            <AffiliateAdHtml html={offer.affiliateHtml} />
          </div>
          <p className="inet-card__dest">最新の料金・提供エリア・契約条件はリンク先でご確認ください。</p>
          <details className="inet-card__more">
            <summary>サービスの補足説明</summary>
            <p>{offer.description}</p>
          </details>
        </div>
      </div>
    </article>
  )
}

/** 結果の候補の短い比較。狭い画面では CSS で1件ずつの縦並びに変える（表として読み上げられるよう role も指定する） */
function CompareTable({ offers, alternativeIds }: { offers: InternetOffer[]; alternativeIds: Set<string> }) {
  return (
    <div className="inet-compare">
      <h4 id="inet-compare-title">どちらの使い方が自分に近い？</h4>
      <table role="table" aria-labelledby="inet-compare-title">
        <thead role="rowgroup">
          <tr role="row">
            {['サービス', '回線タイプ', '工事', '確認したいポイント', '詳細'].map((h) => (
              <th key={h} role="columnheader" scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {offers.map((o) => (
            <tr key={o.id} role="row">
              <th role="rowheader" scope="row">
                <span className="inet-pr">PR</span> {o.name}
                {alternativeIds.has(o.id) && <span className="inet-card__alt">比較候補</span>}
              </th>
              <td role="cell" data-label="回線タイプ">
                {o.compare.line}
              </td>
              <td role="cell" data-label="工事">
                {o.compare.construction}
              </td>
              <td role="cell" data-label={'確認したい\nポイント'}>
                {o.compare.check}
              </td>
              <td role="cell" className="inet-compare__action">
                <a href={`#offer-${o.id}`} className="inet-textlink" onClick={jumpTo}>
                  サービスカードへ<span className="visually-hidden">（{o.name}）</span> ↑
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
