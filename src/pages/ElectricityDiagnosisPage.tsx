import { Fragment, useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { AffiliateAdHtml } from '../components/AffiliateAdHtml.tsx'
import { BannerSlot, type BannerEventName, type BannerEventParams } from '../components/BannerSlot.tsx'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Icon, type IconName } from '../components/Icon.tsx'
import { Link } from '../components/Link.tsx'
import { ElectricityIllustration } from '../components/SiteIllustrations.tsx'
import { electricityMeta } from '../config/seo.ts'
import { electricityPath, fixedCostCategories } from '../data/fixedCosts/categories.ts'
import { electricityQuestions as questions, electricityTypes, type FixedCostAnswers } from '../data/fixedCosts/electricityDiagnosis.ts'
import { electricityOffers, type ElectricityOffer } from '../data/fixedCosts/electricityOffers.ts'
import { diagnoseElectricity, priorityLabels, selectElectricityOffers, type PriorityLevel } from '../engine/fixedCostDiagnosis.ts'
import { trackEvent } from '../lib/analytics.ts'
import { selectBanners } from '../lib/banners.ts'
import { useSeo } from '../lib/seo.ts'

/**
 * 電気代診断。見た目と操作はネット回線診断（.inet の部品・CSS）に合わせ、配色だけ暖色（.ele）にする。
 * 質問・タイプ・判定・提携先の選び方は従来どおり（src/data/fixedCosts/electricityDiagnosis.ts・src/engine/fixedCostDiagnosis.ts）。回答は保存しない
 */
const heroImage = '/images/electricity/electricity-hero.webp'

/** 質問文を、改行してよい位置（読点・中黒・助詞の後ろ）で分ける。文節改行に未対応の Safari でも、言葉の途中で改行させないため */
function splitPhrases(text: string): string[] {
  return text.match(/.+?(?:[はがを、・]|で(?!す)|$)/g) ?? [text]
}

/** 進み具合に合わせた一言（質問数は8問） */
function progressNote(step: number): string {
  if (step === 0) return '約1分で診断できます'
  if (step >= questions.length - 2) return 'あと少しで結果が出ます'
  return '気軽に選んでください'
}

/** 固定表示のヘッダーの下端（固定されていない幅では 0） */
function fixedHeaderBottom(): number {
  const header = document.querySelector('.site-header')
  if (!header || !/fixed|sticky/.test(getComputedStyle(header).position)) return 0
  return Math.max(0, header.getBoundingClientRect().bottom)
}

function scrollToId(id: string): boolean {
  const el = document.getElementById(id)
  if (!el) return false
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - fixedHeaderBottom() - 8, behavior: 'smooth' })
  return true
}

const troubles: { icon: IconName; text: string }[] = [
  { icon: 'yen', text: '毎月の電気代が高い' },
  { icon: 'clock', text: '家にいる時間が長い' },
  { icon: 'bolt', text: 'オール電化・EVを使っている' },
  { icon: 'document', text: '契約の見直し方がわからない' },
]

const faqs = [
  { q: '診断に料金はかかりますか？', a: '無料です。会員登録や個人情報の入力も必要ありません。' },
  { q: '回答した内容は保存されますか？', a: '保存されません。ページを閉じたり、もう一度診断したりすると回答は消えます。' },
  {
    q: '診断すると電気代は必ず安くなりますか？',
    a: 'この診断は、見直しの優先度と確認したいポイントの目安をお伝えするものです。削減額や契約条件を保証するものではありません。実際の料金は地域、契約内容、使用量、料金プランなどによって異なります。',
  },
  { q: 'オール電化や太陽光発電、EVがある家庭でも使えますか？', a: 'はい。質問の中で、オール電化、太陽光発電・蓄電池、EV・PHEVの自宅充電について回答できます。' },
]

export function ElectricityDiagnosisPage() {
  useSeo(electricityMeta)
  /** 表示中の質問番号（0始まり）。質問数と同じになったら結果を表示する */
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<FixedCostAnswers>({})
  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const heroCtaRef = useRef<HTMLAnchorElement>(null)
  const shownStep = useRef(0)
  const [showSticky, setShowSticky] = useState(false)

  const finished = step >= questions.length
  const question = questions[step]

  // 質問・結果が切り替わったら、見出しにフォーカスして診断エリアの先頭を見せる（最初の表示では動かさない）
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    headingRef.current?.focus({ preventScroll: true })
    const el = panelRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top
    const offset = fixedHeaderBottom() + 12
    if (finished || top < offset || top > window.innerHeight * 0.45) window.scrollTo({ top: top + window.scrollY - offset })
  }, [step, finished])

  // 下部の固定CTA（スマホ・診断を始める前だけ）：最初のCTAが画面外に出たときだけ表示し、診断・下部CTA・フッターが見えている間は隠す
  const beforeStart = step === 0 && !finished
  useEffect(() => {
    if (!beforeStart || typeof IntersectionObserver === 'undefined') return
    const hero = heroCtaRef.current
    const blockers = [document.getElementById('diagnosis'), document.querySelector('.inet-final'), document.querySelector('.site-footer')]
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

  // 診断開始前のバナー：表示後に本文の幅を測って選ぶ（最初の表示・プリレンダリングでは出さない）
  const [entryWidth, setEntryWidth] = useState(0)
  useEffect(() => {
    const measure = () => {
      const wrap = document.querySelector('.inet-intro .inet-wrap')
      if (!wrap) return
      const s = getComputedStyle(wrap)
      setEntryWidth(Math.floor(wrap.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const entryBanner = useMemo(
    () =>
      entryWidth
        ? selectBanners({ category: 'electricity', page: 'organic', phase: 'entry', sideGutter: 0, contentWidth: entryWidth, mobile: window.innerWidth <= 767 }).entry_inline
        : undefined,
    [entryWidth],
  )

  const answer = (value: string) => setAnswers((prev) => ({ ...prev, [question.id]: value }))
  const restart = () => {
    setAnswers({})
    setStep(0)
  }
  const startDiagnosis = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    if (!scrollToId('diagnosis')) return
    headingRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="inet ele">
      <div className="inet-crumb">
        <nav className="inet-wrap breadcrumb" aria-label="パンくずリスト">
          <ol>
            <li>
              <Link to="/">ホーム</Link>
            </li>
            <li aria-current="page">電気代診断</li>
          </ol>
        </nav>
      </div>

      {/* 1. ファーストビュー：スマホはコピー → 安心要素 → CTA → イラストの順 */}
      <section className="inet-fv" aria-labelledby="ele-title">
        <div className="inet-wrap inet-fv__inner">
          <div className="inet-fv__copy">
            <p className="inet-fv__brand">電気代ピッタリ診断</p>
            <p className="inet-fv__eyebrow">電気代の見直しで迷っている方へ</p>
            <h1 id="ele-title">
              <span className="phrase">暮らしに合う電気代の</span>
              <em className="phrase">見直し方を診断</em>
            </h1>
            <p className="inet-fv__lead">
              <span className="phrase">8つの質問に答えて、</span>
              <span className="phrase">電気の使い方や生活スタイルに合った</span>
              <span className="phrase">見直しのポイントを確認しましょう。</span>
            </p>
            <ul className="inet-chips" aria-label="この診断の特徴">
              <li>完全無料</li>
              <li>登録不要</li>
              <li>約1分</li>
            </ul>
            <a ref={heroCtaRef} href="#diagnosis" className="inet-cta inet-fv__cta" onClick={startDiagnosis}>
              無料で診断する<span aria-hidden="true">›</span>
            </a>
            <p className="inet-fv__sub">個人情報の入力不要・診断だけでもOK</p>
          </div>
          <div className="ele-fv__art">
            <img src={heroImage} alt="" width="1536" height="1024" fetchPriority="high" decoding="async" />
          </div>
        </div>
      </section>

      {/* 2. よくある悩みと診断の流れ → 再CTA */}
      <section className="inet-section inet-intro" aria-labelledby="ele-troubles-title">
        <div className="inet-wrap">
          <h2 id="ele-troubles-title" className="inet-h2">
            <span className="phrase">こんなとき、</span>
            <span className="phrase">まずは診断から。</span>
          </h2>
          <p className="inet-intro__lead">電気の使い方を整理してから、料金プランを比較できます。</p>
          <ul className="inet-troubles ele-troubles">
            {troubles.map((t) => (
              <li key={t.text}>
                <span className="ele-troubles__icon" aria-hidden="true">
                  <Icon name={t.icon} size={34} />
                </span>
                {t.text}
              </li>
            ))}
          </ul>
          <ol className="inet-steps" aria-label="診断の流れ">
            <li>
              <b aria-hidden="true">1</b>
              <div>
                <strong>8つの質問に回答</strong>
                <span>暮らしや電気の使い方を選ぶだけ。</span>
              </div>
            </li>
            <li>
              <b aria-hidden="true">2</b>
              <div>
                <strong>見直し優先度とタイプを診断</strong>
                <span>あなたの家庭に近い電気の使い方がわかります。</span>
              </div>
            </li>
            <li>
              <b aria-hidden="true">3</b>
              <div>
                <strong>確認したいポイントをチェック</strong>
                <span>料金や契約条件はリンク先で確認。</span>
              </div>
            </li>
          </ol>
          <a href="#diagnosis" className="inet-cta inet-intro__cta" onClick={startDiagnosis}>
            無料で診断する<span aria-hidden="true">›</span>
          </a>
          {beforeStart && entryBanner && (
            <BannerSlot key={`entry_inline-${entryBanner.id}`} creative={entryBanner} placement="entry_inline" track={trackElectricityBanner} />
          )}
        </div>
      </section>

      {/* 3. 質問と診断結果 */}
      <section id="diagnosis" className={`inet-diagnosis${finished ? ' is-result' : ''}`} tabIndex={-1} aria-labelledby="ele-diagnosis-title">
        <div className={`inet-wrap ${finished ? 'inet-wrap--result' : 'inet-wrap--quiz'}`}>
          <h2 id="ele-diagnosis-title" className={finished ? 'visually-hidden' : 'inet-diagnosis__title'}>
            {finished ? 'あなたの診断結果' : 'あなたの電気代の見直し方を診断'}
          </h2>
          <div ref={panelRef} className={finished ? 'inet-result-wrap' : 'inet-panel'}>
            {finished ? (
              <ElectricityResult answers={answers} headingRef={headingRef} onRestart={restart} />
            ) : (
              <div className="inet-quiz" key={step}>
                <div className="inet-quiz__step">
                  <span>電気代診断</span>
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
                <h3 id="ele-question" ref={headingRef} tabIndex={-1}>
                  {splitPhrases(question.text).map((phrase, i) => (
                    <Fragment key={i}>
                      {i > 0 && <wbr />}
                      {phrase}
                    </Fragment>
                  ))}
                </h3>
                {question.input === 'select' ? (
                  <form
                    className="ele-select"
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (answers[question.id]) setStep(step + 1)
                    }}
                  >
                    <div className="select-wrap">
                      <select className="select-box" aria-labelledby="ele-question" value={answers[question.id] ?? ''} onChange={(e) => answer(e.target.value)}>
                        <option value="" disabled>
                          選択してください
                        </option>
                        {question.options.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" className="inet-cta inet-cta--small" disabled={!answers[question.id]}>
                      次へ<span aria-hidden="true">›</span>
                    </button>
                  </form>
                ) : (
                  <div className="inet-answers" role="group" aria-labelledby="ele-question">
                    {question.options.map((o) => {
                      const selected = answers[question.id] === o.id
                      return (
                        <button
                          key={`${question.id}-${o.id}`}
                          type="button"
                          className={selected ? 'is-selected' : undefined}
                          aria-pressed={selected}
                          onClick={() => {
                            answer(o.id)
                            setStep(step + 1)
                          }}
                        >
                          <span>{o.label}</span>
                          <span className="inet-answers__mark" aria-hidden="true">
                            {selected ? '✓' : ''}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
                <div className="inet-quiz__foot">
                  {step > 0 ? (
                    <button type="button" className="inet-back" onClick={() => setStep(step - 1)}>
                      ← 前の質問に戻る
                    </button>
                  ) : (
                    <span />
                  )}
                  <span className="inet-quiz__hint">{question.input === 'select' ? '選んで「次へ」を押してください。' : '選ぶと次の質問へ進みます。'}回答は保存されません</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. よくある質問 */}
      <section className="inet-section inet-faq" aria-labelledby="ele-faq-title">
        <div className="inet-wrap">
          <h2 id="ele-faq-title" className="inet-h2">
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

      {/* 5. ページ下部の診断誘導 */}
      <section className="inet-final" aria-labelledby="ele-final-title">
        <div className="ele-final__art" aria-hidden="true">
          <ElectricityIllustration />
        </div>
        <h2 id="ele-final-title">
          暮らしに合う電気代の<span className="phrase">見直し方を知ろう</span>
        </h2>
        <p>{finished ? '回答を変えて、もう一度試すこともできます。' : 'まずは無料診断から。約1分で終わります。'}</p>
        <a href="#diagnosis" className="inet-cta" onClick={startDiagnosis}>
          {finished ? '診断結果を見る' : '無料で診断する'}
          <span aria-hidden="true">›</span>
        </a>
      </section>

      <section id="other-costs" className="inet-wrap inet-others" tabIndex={-1} aria-labelledby="other-costs-title">
        <h2 id="other-costs-title" className="section__title section__title--small">
          ほかの固定費もチェック
        </h2>
        <div className="cost-grid cost-grid--three">
          {fixedCostCategories
            .filter((c) => c.path !== electricityPath)
            .map((c) => (
              <FixedCostCard key={c.id} category={c} />
            ))}
        </div>
      </section>

      {/* 診断を始める前だけ、最初のCTAが画面外に出たときに表示する（スマホのみ。診断への内部リンクで、広告リンクは置かない） */}
      {beforeStart && (
        <div className={`inet-sticky${showSticky ? ' is-visible' : ''}`} aria-hidden={!showSticky}>
          <a href="#diagnosis" className="inet-cta" tabIndex={showSticky ? 0 : -1} onClick={startDiagnosis}>
            無料で診断する<span aria-hidden="true">›</span>
          </a>
        </div>
      )}
    </div>
  )
}

const priorityLevels: PriorityLevel[] = ['low', 'middle', 'high']

/** 電気代診断のバナーの計測（診断の種類を付ける） */
function trackElectricityBanner(name: BannerEventName, params: BannerEventParams) {
  trackEvent(name, { diagnosis_kind: 'electricity', ...params })
}

function ElectricityResult({ answers, headingRef, onRestart }: { answers: FixedCostAnswers; headingRef: RefObject<HTMLHeadingElement | null>; onRestart: () => void }) {
  const { priority, type, reasons } = diagnoseElectricity(answers)
  const { label, description, checkPoints } = electricityTypes[type]
  const { direct, comparison } = selectElectricityOffers(electricityOffers, answers.prefecture, type)
  const offers = [...direct, ...(comparison ? [comparison] : [])]
  // 結果下部のバナー（既存の選び方。電気代カテゴリの有効な素材だけ。表示後に本文の幅を測って選ぶ）
  const rootRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const measure = () => setWidth(rootRef.current?.clientWidth ?? 0)
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const offerKey = offers.map((o) => o.id).join()
  const banner = useMemo(
    () =>
      width
        ? selectBanners({
            category: 'electricity',
            page: 'organic',
            phase: 'result',
            sideGutter: 0,
            contentWidth: width,
            mobile: window.innerWidth <= 767,
            // 結果に表示した案件と同じ案件のバナーは出さない（同じ案件の広告を同時に2回表示しない）
            excludeOfferIds: offerKey.split(','),
          }).result_bottom
        : undefined,
    [width, offerKey],
  )

  return (
    <div className="inet-result" ref={rootRef}>
      <section className="inet-rhead" aria-labelledby="ele-result-title">
        <div>
          <p className="inet-rhead__eyebrow">
            <span aria-hidden="true">✓ </span>診断完了<span aria-hidden="true">｜</span>
            <span className="visually-hidden">。</span>診断結果
          </p>
          <h3 id="ele-result-title" ref={headingRef} tabIndex={-1}>
            <span className="inet-rhead__pre">
              電気代の見直し優先度は<span className="visually-hidden">：</span>
            </span>
            <strong>{priorityLabels[priority]}</strong>
          </h3>
          {/* タイプ名（すべて「家庭」で終わる）の途中で改行されないよう、区切りのよい位置で分ける */}
          <p className="inet-rhead__type">
            <span className="phrase">「{label.replace(/家庭$/, '')}</span>
            <span className="phrase">{label.endsWith('家庭') && '家庭'}タイプ」</span>
          </p>
          <p className="inet-rhead__lead">{description}</p>
          <ul className="inet-rhead__tags ele-scale" aria-label="見直し優先度の段階">
            {priorityLevels.map((level, i) => (
              <li key={level} className={`${i <= priorityLevels.indexOf(priority) ? 'is-filled' : ''}${level === priority ? ' is-current' : ''}`} aria-current={level === priority ? 'true' : undefined}>
                {priorityLabels[level]}
              </li>
            ))}
          </ul>
        </div>
        <div className="inet-rhead__art ele-rhead__art" aria-hidden="true">
          <ElectricityIllustration />
        </div>
      </section>

      {offers.length === 0 ? (
        <section className="inet-empty" aria-labelledby="ele-empty-title">
          <div>
            <p className="inet-empty__label">提携先を準備中</p>
            <h4 id="ele-empty-title">
              <span className="phrase">現在、この条件でご案内できる</span>
              <span className="phrase">提携先を準備しています</span>
            </h4>
            <p>下の「まず確認したいポイント」を参考に、今の契約や検針票を確認してみてください。</p>
            <div className="inet-empty__actions">
              <a href="#other-costs" className="inet-cta inet-cta--small">
                他の固定費診断を見る
              </a>
              <Link to="/" className="inet-textlink">
                トップへ戻る
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section id="ele-offers" className="inet-roffers" tabIndex={-1} aria-labelledby="ele-offers-title">
          <div className="inet-next">
            <span className="inet-next__num" aria-hidden="true">
              次
            </span>
            <div>
              <h4 id="ele-offers-title">比較候補の電力サービス</h4>
              <p>このタイプ向けの提携先を掲載しています。料金や契約条件、対象エリアはリンク先で最新情報をご確認ください。最適な電力会社を断定するものではありません。</p>
            </div>
          </div>
          <p className="inet-disclosure">
            <span className="inet-pr">PR</span>
            広告リンクのあるサービスを掲載しています。掲載順はおすすめ順ではありません。料金・特典・契約条件は必ずリンク先でご確認ください。
          </p>
          <p className="ele-roffers__hint">電力プランを比較するときは、地域や電気の使い方も確認しましょう。</p>
          <div className={`inet-cards${offers.length === 1 ? ' is-single' : ''}`}>
            {offers.map((o) => (
              <OfferCard key={o.id} offer={o} type={type} />
            ))}
          </div>
        </section>
      )}

      <section className="inet-rdetails" aria-labelledby="ele-reasons-title">
        <h4 id="ele-reasons-title">この結果になった主な理由</h4>
        {reasons.length > 0 ? (
          <ol className="inet-reasons">
            {reasons.map((r, i) => (
              <li key={r}>
                <b aria-hidden="true">{i + 1}</b>
                {r}
              </li>
            ))}
          </ol>
        ) : (
          <p className="inet-rdetails__desc">今回の回答では、見直し優先度が上がる項目はありませんでした。</p>
        )}
        <h4 id="ele-checks-title">まず確認したいポイント</h4>
        <ul className="inet-rdetails__checks" aria-labelledby="ele-checks-title">
          {checkPoints.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <p className="inet-disclaimer">この診断は料金の削減額を保証するものではありません。実際の料金は地域、契約内容、使用量、料金プランなどによって異なります。</p>
      {banner && <BannerSlot key={`result_bottom-${banner.id}`} creative={banner} placement="result_bottom" track={trackElectricityBanner} />}
      <div className="inet-result__actions">
        <button type="button" className="inet-back" onClick={onRestart}>
          もう一度診断する
        </button>
      </div>
    </div>
  )
}

function OfferCard({ offer, type }: { offer: ElectricityOffer; type: string }) {
  // 広告コードの HTML は変えず、広告リンクそのもののクリックだけを計測する。回答内容（都道府県など）は送らない
  const onClickCapture = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest('.affiliate-ad a'))
      trackEvent('offer_click', { diagnosis_kind: 'electricity', offer_id: offer.id, placement: 'result', result_type: type })
  }
  const card = offer.card
  return (
    <article className="inet-card ele-card" aria-labelledby={`ele-offer-${offer.id}`} onClickCapture={onClickCapture}>
      <div className="inet-card__head">
        <span>{card?.label ?? (offer.kind === 'comparison' ? '複数の電力プランを比較する' : 'あなたの条件で確認したい電力プラン')}</span>
        <span className="inet-pr">PR</span>
      </div>
      <div className="inet-card__body">
        {card ? (
          <>
            {/* ネット回線診断の案件カードと同じ構成：名前・サブタイトル・タグ → こんな方に → 申し込み前に確認 */}
            <div className="inet-card__top">
              <figure>
                <span className="ele-card__art" aria-hidden="true">
                  <ElectricityIllustration />
                </span>
                <figcaption>イメージ</figcaption>
              </figure>
              <div>
                <h4 id={`ele-offer-${offer.id}`}>{offer.name}</h4>
                <p className="inet-card__tagline">{card.tagline}</p>
                <ul className="inet-card__chips" aria-label="サービスの種類">
                  {card.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
            {card.lead && <p className="ele-card__desc">{card.lead}</p>}
            {card.features && (
              <ul className="inet-card__points" aria-label="特徴">
                {card.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <ul className="inet-card__points" aria-label="こんな方に合いやすい">
              {card.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {card.caution && <p className="ele-card__desc">{card.caution}</p>}
            <p className="inet-card__check">
              <b>申し込み前に確認：</b>
              {card.check}
            </p>
          </>
        ) : (
          <>
            <h4 id={`ele-offer-${offer.id}`}>{offer.name}</h4>
            {offer.description && <p className="ele-card__desc">{offer.description}</p>}
          </>
        )}
        <div className="inet-card__action">
          {card?.ctaLabel && <p className="inet-card__dest">{card.ctaLabel}</p>}
          <AffiliateAdHtml html={offer.affiliateHtml} />
          <p className="inet-card__dest">{card ? '最新の料金・契約条件・対象エリアはリンク先でご確認ください。' : '最新の料金・契約条件はリンク先でご確認ください。'}</p>
        </div>
      </div>
    </article>
  )
}
