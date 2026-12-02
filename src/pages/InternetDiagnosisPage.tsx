import { Fragment, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { AffiliateAdHtml } from '../components/AffiliateAdHtml.tsx'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Link } from '../components/Link.tsx'
import { internetMeta, paidInternetMeta } from '../config/seo.ts'
import { fixedCostCategories, internetPath } from '../data/fixedCosts/categories.ts'
import {
  internetQuestions as questions,
  internetTypes,
  type InternetAnswers,
  type InternetDiagnosisType,
} from '../data/fixedCosts/internetDiagnosis.ts'
import { internetOffers, paidLpOffers, type InternetOffer, type OfferConditions } from '../data/fixedCosts/internetOffers.ts'
import { diagnoseInternet, selectInternetOfferGroups } from '../engine/internetDiagnosis.ts'
import { trackInternet } from '../lib/internetEvents.ts'
import { useSeo } from '../lib/seo.ts'

/** このページの画像（public/images/internet/）。すべて装飾用で、内容は近くの文字で伝える */
const img = (name: string) => `/images/internet/${name}`

/** 回線の種類の汎用イメージ（サービスの実物ではない） */
type LineKind = 'fiber' | 'home-router' | 'mobile-wifi'
const lineImage: Record<LineKind, string> = {
  fiber: img('type-fiber.svg'),
  'home-router': img('type-home-router.svg'),
  'mobile-wifi': img('type-mobile-wifi.svg'),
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
const lineTypes: { name: string; kind: LineKind }[] = [
  { name: '光回線', kind: 'fiber' },
  { name: 'ホームルーター', kind: 'home-router' },
  { name: 'モバイルWi-Fi', kind: 'mobile-wifi' },
]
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
  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const heroCtaRef = useRef<HTMLAnchorElement>(null)
  const shownStep = useRef(0)
  const [showSticky, setShowSticky] = useState(false)

  const finished = step >= questions.length
  const result = finished ? diagnoseInternet(answers) : null
  const groups = result ? selectInternetOfferGroups(offers, result.type, answers, conditions) : { matched: [], alternatives: [] }
  const resultOffers = [...groups.matched, ...groups.alternatives]

  // 質問・結果が切り替わったら、見出しにフォーカスして診断エリアの先頭を見せる（最初の表示では動かさない）
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    headingRef.current?.focus({ preventScroll: true })
    const el = panelRef.current
    const top = el?.getBoundingClientRect().top ?? 0
    if (el && (top < 80 || top > window.innerHeight * 0.45)) el.scrollIntoView({ block: 'start' })
  }, [step])

  // 下部の固定CTA（スマホ・診断前のみ）：最初のCTAが画面外に出たときだけ表示し、診断・広告・下部CTA・フッターが見えている間は隠す
  useEffect(() => {
    // 結果画面では固定CTA自体を描画しないので、監視もしない
    if (finished || typeof IntersectionObserver === 'undefined') return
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
  }, [finished])

  const question = questions[step]
  const answer = (id: string) => {
    if (!attempt.current.started) {
      attempt.current.started = true
      trackInternet('diagnosis_start')
    }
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
    headingRef.current?.focus({ preventScroll: true })
  }

  // 結果に出した案件は、下の「掲載中のサービス」には重ねて出さない（同じ広告を同時に2回表示しない）
  const listedOffers = selectAllOffers(offers).filter((o) => !resultOffers.some((r) => r.id === o.id))

  return (
    <div className="inet">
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

      {/* 1. ファーストビュー（背景の街並みと見出しは独立。文字は HTML のまま） */}
      <section className="inet-hero" aria-labelledby="inet-title">
        <div className="inet-hero__inner">
          <div className="inet-hero__top">
            <img className="inet-hero__chara inet-hero__chara--left" src={img('guide.svg')} alt="" width="156" height="150" />
            <p className="inet-ribbon">暮らしに合わせて、かしこく選ぶ</p>
            <img className="inet-hero__chara inet-hero__chara--right" src={img('router-mascot.svg')} alt="" width="156" height="150" />
          </div>
          <div className="inet-headline">
            <p className="inet-headline__lead">もう迷わない！</p>
            <h1 id="inet-title">
              ネット回線<span>ピッタリ診断</span>
            </h1>
          </div>
          <ul className="inet-proof">
            <li>
              <small>料金はかかりません</small>完全無料
            </li>
            <li>
              <small>個人情報の入力なし</small>登録不要
            </li>
            <li>
              <small>8つの質問で</small>約1分
            </li>
          </ul>
          <p className="inet-hero__copy">
            8つの質問で、<span className="phrase">あなたの暮らしに合った</span>
            <span className="phrase">ネット回線がわかる！</span>
          </p>
          <p className="inet-hero__types">光回線・ホームルーター・モバイルWi-Fiの3種類から診断</p>
          <a ref={heroCtaRef} href="#diagnosis" className="inet-cta" onClick={startDiagnosis}>
            無料で診断する<span aria-hidden="true">▶</span>
          </a>
          <p className="inet-hero__sub">診断だけのご利用もできます。</p>
        </div>
      </section>

      {/* 2. 診断開始への導線 */}
      <section className="inet-flow" aria-label="診断の流れ">
        <ol className="inet-wrap">
          <li>
            <b>1</b>
            <span>8つの質問に答える</span>
          </li>
          <li>
            <b>2</b>
            <span>合いやすい回線タイプがわかる</span>
          </li>
          <li>
            <b>3</b>
            <span>確認ポイントとサービスをチェック</span>
          </li>
        </ol>
      </section>

      {/* 3. よくある悩み */}
      <section className="inet-section" aria-labelledby="inet-troubles-title">
        <div className="inet-wrap">
          <h2 id="inet-troubles-title" className="inet-h2">
            ネット回線、<span className="phrase">こんなお悩みありませんか？</span>
          </h2>
          <ul className="inet-troubles">
            {troubles.map((t) => (
              <li key={t.image}>
                <img src={img(t.image)} alt="" width="200" height="150" loading="lazy" />
                {t.text}
              </li>
            ))}
          </ul>
          <div className="inet-message">
            <img className="inet-message__art" src={img('guide.svg')} alt="" width="156" height="150" loading="lazy" />
            <p>
              料金だけで選ぶと、使い方に合わないこともあります。まずは、ご自宅の環境やインターネットの使い方から、合いやすい回線タイプを確認してみましょう。
            </p>
          </div>
        </div>
      </section>

      {/* 4・5. 質問と診断結果 */}
      <section id="diagnosis" className="inet-diagnosis" tabIndex={-1} aria-labelledby="inet-diagnosis-title">
        <div className="inet-wrap">
          <p className="inet-label">無料・登録不要</p>
          <h2 id="inet-diagnosis-title" className="inet-h2">
            {finished ? 'あなたの診断結果' : 'あなたに合うネット回線を診断'}
          </h2>
          <div ref={panelRef} className="inet-panel">
            {result ? (
              <InternetResult
                type={result.type}
                reasons={result.reasons}
                matched={groups.matched}
                alternatives={groups.alternatives}
                conditions={conditions}
                onConditionsChange={setConditions}
                headingRef={headingRef}
                onRestart={restart}
              />
            ) : (
              <div className="inet-quiz">
                <div className="inet-quiz__step">
                  <span>
                    質問 <b>{step + 1}</b> / {questions.length}
                  </span>
                  <span>{progressNote(step)}</span>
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
                        {o.label}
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
                  <span className="inet-quiz__hint">回答は保存されません</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. 回線タイプ別の比較表（色とラベルの両方で区別する） */}
      <section className="inet-section" aria-labelledby="inet-types-title">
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
        </div>
      </section>

      {/* 7. 回線選びの解説 */}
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

      {/* 8. 掲載中のサービス（診断結果に出したものは除く） */}
      {listedOffers.length > 0 && (
        <section className="inet-section inet-services" aria-labelledby="inet-services-title">
          <div className="inet-wrap">
            <h2 id="inet-services-title" className="inet-h2">
              {finished ? 'そのほかの掲載サービス' : '掲載中のネット回線サービス'}
            </h2>
            <p className="inet-services__lead">
              <span className="inet-pr">PR</span>
              広告リンクのあるサービスを掲載しています。掲載順はおすすめ順位ではありません。どれが合いやすいかは、上の診断で確認できます。
            </p>
            <div className="inet-offers">
              {listedOffers.map((o) => (
                <OfferCard key={o.id} offer={o} placement="list" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. よくある質問 */}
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
        </div>
      </section>

      {/* 10. ページ下部の診断誘導 */}
      <section className="inet-final" aria-labelledby="inet-final-title">
        <img className="inet-final__art" src={img('router-mascot.svg')} alt="" width="156" height="150" loading="lazy" />
        <h2 id="inet-final-title">
          自分に合ったネット回線を<span className="phrase">見つけよう</span>
        </h2>
        <p>{finished ? '回答を変えて、もう一度試すこともできます。' : 'まずは無料診断から。約1分で終わります。'}</p>
        <a href="#diagnosis" className="inet-cta" onClick={startDiagnosis}>
          {finished ? '診断結果を見る' : '無料で診断する'}
          <span aria-hidden="true">▶</span>
        </a>
      </section>

      <section id="other-costs" className="inet-wrap inet-others" tabIndex={-1} aria-labelledby="other-costs-title">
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
      </section>

      {/* 診断前だけ、最初のCTAが画面外に出たときに表示する（スマホのみ。CSS で幅を制限） */}
      {!finished && (
        <div className={`inet-sticky${showSticky ? ' is-visible' : ''}`} aria-hidden={!showSticky}>
          <a href="#diagnosis" className="inet-cta" tabIndex={showSticky ? 0 : -1} onClick={startDiagnosis}>
            無料で診断する<span aria-hidden="true">▶</span>
          </a>
        </div>
      )}
    </div>
  )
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
  conditions: OfferConditions
  onConditionsChange: (c: OfferConditions) => void
  headingRef: RefObject<HTMLHeadingElement | null>
  onRestart: () => void
}

function InternetResult({ type, reasons, matched, alternatives, conditions, onConditionsChange, headingRef, onRestart }: InternetResultProps) {
  const { line, lead, label, description, features, checkPoints } = internetTypes[type]
  const offers = [...matched, ...alternatives]
  const alternativeIds = new Set(alternatives.map((o) => o.id))

  return (
    <div className="inet-result">
      <div className="inet-result__head">
        <img className="inet-result__art" src={lineImage[resultKind[type]]} alt="" width="200" height="150" />
        <div>
          <p className="inet-result__eyebrow">診断結果</p>
          <h3 ref={headingRef} tabIndex={-1}>
            <span>
              あなたに合いやすい回線は<span className="visually-hidden">：</span>
            </span>
            <strong>{line}</strong>
          </h3>
          <p className="inet-result__lead">
            {lead.map((phrase) => (
              <span key={phrase} className="phrase">
                {phrase}
              </span>
            ))}
          </p>
          {offers.length > 0 && (
            <a href="#inet-offers" className="inet-cta inet-cta--small" onClick={jumpTo}>
              {matched.length > 0 ? '条件に合うサービスを見る' : '比較候補のサービスを見る'}
              <span aria-hidden="true">▼</span>
            </a>
          )}
        </div>
      </div>

      <div className="inet-result__grid">
        <section className="inet-box" aria-labelledby="inet-type-title">
          <h4 id="inet-type-title" className="inet-box__title">
            あなたは
            {label.map((phrase, i) => (
              <span key={phrase} className="phrase">
                {i === 0 && '「'}
                {phrase}
                {i === label.length - 1 && '」'}
              </span>
            ))}
          </h4>
          <p>{description}</p>
          <ul className="inet-tags" aria-label="このタイプの特徴">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
        <section className="inet-box" aria-labelledby="inet-reasons-title">
          <h4 id="inet-reasons-title" className="inet-box__title">
            この結果になった理由
          </h4>
          <ol className="inet-reasons">
            {reasons.map((r, i) => (
              <li key={r}>
                <b aria-hidden="true">{i + 1}</b>
                {r}
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="inet-checks" aria-labelledby="inet-checks-title">
        <h4 id="inet-checks-title">申し込み前に確認したいポイント</h4>
        <ul>
          {checkPoints.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      {resultKind[type] === 'fiber' && <OfferConditionsForm conditions={conditions} onChange={onConditionsChange} />}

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
        <section id="inet-offers" className="inet-result__offers" tabIndex={-1} aria-labelledby="inet-offers-title">
          <h4 id="inet-offers-title">{matched.length > 0 ? 'あなたの条件で確認したいネット回線' : '比較候補のサービス'}</h4>
          <p className="inet-result__offers-lead">
            <span className="inet-pr">PR</span>
            {matched.length > 0
              ? '診断タイプに合わせて、広告リンクのあるサービスを掲載しています。掲載順はおすすめ順位ではありません。'
              : 'このタイプ向けの提携先は準備中のため、回答の条件で利用できる可能性があるサービスを、比較のために掲載しています。最適な回線と断定するものではありません。'}
          </p>
          {alternatives.length > 0 && matched.length > 0 && (
            <p className="inet-result__alt-note">
              「比較候補」は、診断タイプとは回線の種類などが異なるサービスです。比較のために掲載しており、最適な回線と断定するものではありません。
            </p>
          )}
          <div className="inet-offers">
            {offers.map((o, i) => (
              <OfferCard key={o.id} offer={o} number={alternativeIds.has(o.id) ? undefined : i + 1} alternative={alternativeIds.has(o.id)} placement="result" type={type} />
            ))}
          </div>
          {offers.length > 1 && <CompareTable offers={offers} alternativeIds={alternativeIds} />}
        </section>
      )}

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
    <fieldset className="inet-conditions">
      <legend>あてはまる条件を選ぶ（任意）</legend>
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
    </fieldset>
  )
}

interface OfferCardProps {
  offer: InternetOffer
  /** 画面上の並びを示すだけの番号（おすすめ順位ではない） */
  number?: number
  /** 診断タイプ向けではない比較候補（最適とは断定しない） */
  alternative?: boolean
  placement: 'result' | 'list'
  type?: InternetDiagnosisType
}

/** 案件カード：サービス名 → 回線種別 → 合いやすい理由 → 確認したい点 → A8 の CTA の順 */
function OfferCard({ offer, number, alternative, placement, type }: OfferCardProps) {
  // 広告コードの HTML は変えず、広告リンクそのもののクリックだけを計測する（カードの他の場所では送らない）
  const onClickCapture = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest('.affiliate-ad a'))
      trackInternet('offer_click', { offer_id: offer.id, placement, ...(type ? { result_type: type } : {}) })
  }
  const id = placement === 'result' ? `offer-${offer.id}` : `listed-${offer.id}`
  return (
    <article className="inet-offer" id={id} tabIndex={-1} aria-labelledby={`${id}-name`} onClickCapture={onClickCapture}>
      <div className="inet-offer__top">
        <span className="inet-pr">PR</span>
        {alternative ? <span className="inet-offer__alt">比較候補</span> : number !== undefined && <span className="inet-offer__no">候補 {number}</span>}
      </div>
      <div className="inet-offer__body">
        <h4 id={`${id}-name`}>{offer.name}</h4>
        <div className="inet-offer__kind">
          <figure>
            <img src={lineImage[offerKind(offer)]} alt="" width="200" height="150" loading="lazy" />
            <figcaption>イメージ（実物ではありません）</figcaption>
          </figure>
          <div>
            <p className="inet-offer__line">
              回線種別：<strong>{offer.compare.line}</strong>
            </p>
            <ul className="inet-tags" aria-label="特徴">
              {offer.labels.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="inet-offer__for">
          <p>こんな方に合いやすい</p>
          <ul>
            {offer.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="inet-offer__caution">
          <p>申し込み前に確認したい点</p>
          <p>{offer.compare.check}</p>
          <p>{offer.description}</p>
        </div>
      </div>
      <div className="inet-offer__cta">
        <p>
          料金・提供エリア・契約条件・特典の最新情報は、<span className="phrase">リンク先で確認できます。</span>
        </p>
        <AffiliateAdHtml html={offer.affiliateHtml} />
      </div>
    </article>
  )
}

/** 結果の候補の比較表。狭い画面では CSS で1件ずつの縦並びに変える（表として読み上げられるよう role も指定する） */
function CompareTable({ offers, alternativeIds }: { offers: InternetOffer[]; alternativeIds: Set<string> }) {
  return (
    <div className="inet-compare">
      <h4 id="inet-compare-title">候補をかんたん比較</h4>
      <table role="table" aria-labelledby="inet-compare-title">
        <thead role="rowgroup">
          <tr role="row">
            {['サービス', '回線タイプ', '工事', '主な使い方', '確認したいポイント', '詳細'].map((h) => (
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
                {alternativeIds.has(o.id) && <span className="inet-offer__alt">比較候補</span>}
              </th>
              <td role="cell" data-label="回線タイプ">
                {o.compare.line}
              </td>
              <td role="cell" data-label="工事">
                {o.compare.construction}
              </td>
              <td role="cell" data-label="主な使い方">
                {o.compare.usage}
              </td>
              <td role="cell" data-label={'確認したい\nポイント'}>
                {o.compare.check}
              </td>
              <td role="cell" className="inet-compare__action">
                <a href={`#offer-${o.id}`} className="inet-textlink" onClick={jumpTo}>
                  カードを見る<span className="visually-hidden">（{o.name}）</span>
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
