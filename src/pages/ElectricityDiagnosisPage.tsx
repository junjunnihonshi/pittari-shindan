import { Fragment, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { AffiliateAdHtml } from '../components/AffiliateAdHtml.tsx'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Icon } from '../components/Icon.tsx'
import { Link } from '../components/Link.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import { ElectricityIllustration } from '../components/SiteIllustrations.tsx'
import { electricityMeta } from '../config/seo.ts'
import { electricityPath, fixedCostCategories } from '../data/fixedCosts/categories.ts'
import { electricityQuestions as questions, electricityTypes, type FixedCostAnswers } from '../data/fixedCosts/electricityDiagnosis.ts'
import { electricityOffers, type ElectricityOffer } from '../data/fixedCosts/electricityOffers.ts'
import { diagnoseElectricity, priorityLabels, selectElectricityOffers, type PriorityLevel } from '../engine/fixedCostDiagnosis.ts'
import { trackEvent } from '../lib/analytics.ts'
import { useSeo } from '../lib/seo.ts'

/** 質問文を、改行してよい位置（読点・中黒・助詞の後ろ）で分ける。文節改行に未対応の Safari でも、言葉の途中で改行させないため */
function splitPhrases(text: string): string[] {
  return text.match(/.+?(?:[はがを、・]|で(?!す)|$)/g) ?? [text]
}

export function ElectricityDiagnosisPage() {
  useSeo(electricityMeta)
  /** 表示中の質問番号（0始まり）。質問数と同じになったら結果を表示する */
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<FixedCostAnswers>({})
  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shownStep = useRef(0)

  // 質問・結果が切り替わったら、見出しにフォーカスして診断エリアの先頭を見せる（最初の表示では動かさない）
  useEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    headingRef.current?.focus({ preventScroll: true })
    const el = panelRef.current
    // 固定表示のヘッダーに隠れる位置も含める
    if (el && el.getBoundingClientRect().top < 80) el.scrollIntoView({ block: 'start' })
  }, [step])

  const finished = step >= questions.length
  const question = questions[step]
  const answer = (value: string) => setAnswers((prev) => ({ ...prev, [question.id]: value }))
  const restart = () => {
    setAnswers({})
    setStep(0)
  }

  return (
    <div className="container page page--quiz">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">ホーム</Link>
          </li>
          <li aria-current="page">電気代診断</li>
        </ol>
      </nav>
      <div className="panel" ref={panelRef}>
        <header className="quiz-head">
          <h1>
            <Icon name="bolt" size={22} />
            電気代ピッタリ診断
          </h1>
          {/* 結果画面では、タイプの説明に同じ挿絵を表示するため省く */}
          {!finished && (
            <div className="quiz-head__visual">
              <ElectricityIllustration />
            </div>
          )}
        </header>
        <div className="quiz-body">
          {finished ? (
            <>
              <ElectricityResult answers={answers} headingRef={headingRef} />
              <div className="result-actions">
                <button type="button" className="button button--ghost" onClick={restart}>
                  もう一度診断する
                </button>
              </div>
            </>
          ) : (
            <>
              <ProgressBar current={step + 1} total={questions.length} />
              <h2 className="question__text question__text--phrases" id="question-title" ref={headingRef} tabIndex={-1}>
                {splitPhrases(question.text).map((phrase, i) => (
                  <Fragment key={i}>
                    {i > 0 && <wbr />}
                    {phrase}
                  </Fragment>
                ))}
              </h2>
              {question.input === 'select' ? (
                <form
                  className="question__form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (answers[question.id]) setStep(step + 1)
                  }}
                >
                  <div className="select-wrap">
                    <select
                      className="select-box"
                      aria-labelledby="question-title"
                      value={answers[question.id] ?? ''}
                      onChange={(e) => answer(e.target.value)}
                    >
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
                  <button type="submit" className="button button--primary" disabled={!answers[question.id]}>
                    次へ
                  </button>
                </form>
              ) : (
                <div className="question__options" role="group" aria-labelledby="question-title">
                  {question.options.map((o) => {
                    const selected = answers[question.id] === o.id
                    return (
                      <button
                        key={`${question.id}-${o.id}`}
                        type="button"
                        className={`option-button${selected ? ' is-selected' : ''}`}
                        aria-pressed={selected}
                        onClick={() => {
                          answer(o.id)
                          setStep(step + 1)
                        }}
                      >
                        <span className="option-button__check" aria-hidden="true">
                          {selected ? '✓' : ''}
                        </span>
                        <span className="option-button__body">
                          <span className="option-button__label">{o.label}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
              {step > 0 && (
                <div className="question__nav">
                  <button type="button" className="button button--ghost" onClick={() => setStep(step - 1)}>
                    ← 戻る
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {finished && (
        <section className="section" aria-labelledby="other-costs-title">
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
      )}
    </div>
  )
}

const priorityLevels: PriorityLevel[] = ['low', 'middle', 'high']

function ElectricityResult({ answers, headingRef }: { answers: FixedCostAnswers; headingRef: RefObject<HTMLHeadingElement | null> }) {
  const { priority, type, reasons } = diagnoseElectricity(answers)
  const { label, description, checkPoints } = electricityTypes[type]
  const { direct, comparison } = selectElectricityOffers(electricityOffers, answers.prefecture, type)

  return (
    <div className="cost-result">
      <div className={`cost-hero cost-hero--${priority}`}>
        <p className="cost-hero__eyebrow" lang="en">
          YOUR RESULT
        </p>
        <h2 ref={headingRef} tabIndex={-1}>
          あなたの電気代診断結果
        </h2>
        <p className="cost-hero__priority">
          <span>
            見直し優先度<span className="visually-hidden">：</span>
          </span>
          <strong>{priorityLabels[priority]}</strong>
        </p>
        <div className="cost-hero__scale" aria-hidden="true">
          {priorityLevels.map((level, i) => (
            <span
              key={level}
              className={`${i <= priorityLevels.indexOf(priority) ? 'is-filled' : ''}${level === priority ? ' is-current' : ''}`}
            >
              {priorityLabels[level]}
            </span>
          ))}
        </div>
      </div>

      <div className="cost-type">
        <div className="cost-type__visual">
          <ElectricityIllustration />
        </div>
        <div>
          {/* タイプ名（すべて「家庭」で終わる）の途中で改行されないよう、区切りのよい位置で分ける */}
          <p className="cost-result__type">
            あなたは<span className="phrase">「{label.replace(/家庭$/, '')}</span>
            <span className="phrase">{label.endsWith('家庭') && '家庭'}タイプ」です</span>
          </p>
          <p>{description}</p>
        </div>
      </div>

      <h3>この結果になった主な理由</h3>
      {reasons.length > 0 ? (
        <ol className="cost-reasons">
          {reasons.map((r, i) => (
            <li key={r}>
              <span className="cost-reasons__num" aria-hidden="true">
                0{i + 1}
              </span>
              {r}
            </li>
          ))}
        </ol>
      ) : (
        <p>今回の回答では、見直し優先度が上がる項目はありませんでした。</p>
      )}

      <h3>まず確認したいポイント</h3>
      <ul className="cost-points">
        {checkPoints.map((p) => (
          <li key={p}>
            <span className="cost-points__icon">
              <Icon name="check" size={18} />
            </span>
            {p}
          </li>
        ))}
      </ul>

      <div className="cost-result__offers">
        {direct.length === 0 && !comparison && (
          <p className="cost-result__no-offer">
            <Icon name="clock" />
            <span>現在、この条件でご案内できる提携先を準備しています。</span>
          </p>
        )}
        {direct.length > 0 && (
          <>
            <h3>あなたの条件で確認したい電力プラン</h3>
            {direct.map((o) => (
              <OfferCard key={o.id} offer={o} type={type} />
            ))}
          </>
        )}
        {comparison && (
          <>
            <h3>複数の電力プランを比較する</h3>
            <OfferCard offer={comparison} type={type} />
          </>
        )}
      </div>

      <p className="note-box">
        <Icon name="info" size={20} />
        <span>
          この診断は料金の削減額を保証するものではありません。実際の料金は地域、契約内容、使用量、料金プランなどによって異なります。
        </span>
      </p>
    </div>
  )
}

function OfferCard({ offer, type }: { offer: ElectricityOffer; type: string }) {
  // 広告コードの HTML は変えず、広告リンクそのもののクリックだけを計測する。回答内容（都道府県など）は送らない
  const onClickCapture = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest('.affiliate-ad a'))
      trackEvent('offer_click', { diagnosis_kind: 'electricity', offer_id: offer.id, placement: 'result', result_type: type })
  }
  return (
    <div className="info-box" onClickCapture={onClickCapture}>
      <h4>
        <span className="ad-notice__label">PR</span>
        {offer.name}
      </h4>
      {offer.description && <p>{offer.description}</p>}
      <div className="cost-result__offer-cta">
        <AffiliateAdHtml html={offer.affiliateHtml} />
      </div>
    </div>
  )
}
