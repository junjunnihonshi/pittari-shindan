import { useEffect, useRef, useState } from 'react'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Link } from '../components/Link.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import { electricityMeta } from '../config/seo.ts'
import { electricityPath, fixedCostCategories } from '../data/fixedCosts/categories.ts'
import { electricityQuestions as questions, electricityTypes, type FixedCostAnswers } from '../data/fixedCosts/electricityDiagnosis.ts'
import { electricityOffers, type ElectricityOffer } from '../data/fixedCosts/electricityOffers.ts'
import { diagnoseElectricity, priorityLabels, selectElectricityOffers } from '../engine/fixedCostDiagnosis.ts'
import { useSeo } from '../lib/seo.ts'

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
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' })
  }, [step])

  const finished = step >= questions.length
  const question = questions[step]
  const answer = (value: string) => setAnswers((prev) => ({ ...prev, [question.id]: value }))
  const restart = () => {
    setAnswers({})
    setStep(0)
  }

  return (
    <div className="container page">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">ホーム</Link>
          </li>
          <li aria-current="page">電気代診断</li>
        </ol>
      </nav>
      <header className="diagnosis-header">
        <span className="diagnosis-header__icon" aria-hidden="true">
          💡
        </span>
        <h1>電気代ピッタリ診断</h1>
      </header>

      <div className="panel" ref={panelRef}>
        {finished ? (
          <>
            <h2 className="cost-result__title" ref={headingRef} tabIndex={-1}>
              あなたの電気代診断結果
            </h2>
            <ElectricityResult answers={answers} />
            <div className="result-actions">
              <button type="button" className="button button--ghost" onClick={restart}>
                もう一度診断する
              </button>
            </div>
          </>
        ) : (
          <>
            <ProgressBar current={step + 1} total={questions.length} />
            <h2 className="question__text" id="question-title" ref={headingRef} tabIndex={-1}>
              {question.text}
            </h2>
            {question.input === 'select' ? (
              <form
                className="question__options"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (answers[question.id]) setStep(step + 1)
                }}
              >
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

      {finished && (
        <section className="section" aria-labelledby="other-costs-title">
          <h2 id="other-costs-title" className="section__title section__title--small">
            ほかの固定費もチェック
          </h2>
          <div className="card-grid">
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

function ElectricityResult({ answers }: { answers: FixedCostAnswers }) {
  const { priority, type, reasons } = diagnoseElectricity(answers)
  const { label, description, checkPoints } = electricityTypes[type]
  const { direct, comparison } = selectElectricityOffers(electricityOffers, answers.prefecture, type)

  return (
    <div className="cost-result">
      <p className={`cost-result__priority cost-result__priority--${priority}`}>
        見直し優先度：<strong>{priorityLabels[priority]}</strong>
      </p>
      {/* タイプ名（すべて「家庭」で終わる）の途中で改行されないよう、区切りのよい位置で分ける */}
      <p className="cost-result__type">
        あなたは<span className="phrase">「{label.replace(/家庭$/, '')}</span>
        <span className="phrase">{label.endsWith('家庭') && '家庭'}タイプ」です</span>
      </p>
      <p>{description}</p>

      <h3>診断の理由</h3>
      {reasons.length > 0 ? (
        <ul className="check-list">
          {reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      ) : (
        <p>今回の回答では、見直し優先度が上がる項目はありませんでした。</p>
      )}

      <h3>まず確認したいポイント</h3>
      <ul className="check-list">
        {checkPoints.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>

      <div className="cost-result__offers">
        {direct.length === 0 && !comparison && (
          <p className="cost-result__no-offer">現在、この条件でご案内できる提携先を準備しています。</p>
        )}
        {direct.length > 0 && (
          <>
            <h3>あなたの条件で確認したい電力プラン</h3>
            {direct.map((o) => (
              <OfferCard key={o.id} offer={o} cta="この条件で料金を確認する" />
            ))}
          </>
        )}
        {comparison && (
          <>
            <h3>複数の電力プランを比較する</h3>
            <OfferCard offer={comparison} cta="電力プランを比較する" />
          </>
        )}
      </div>

      <p className="muted">
        この診断は料金の削減額を保証するものではありません。実際の料金は地域、契約内容、使用量、料金プランなどによって異なります。
      </p>
    </div>
  )
}

function OfferCard({ offer, cta }: { offer: ElectricityOffer; cta: string }) {
  return (
    <div className="info-box">
      <h4>
        <span className="ad-notice__label">PR</span>
        {offer.name}
      </h4>
      {offer.description && <p>{offer.description}</p>}
      <a
        href={offer.affiliateUrl}
        className="button button--primary cost-result__offer-cta"
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
      >
        {cta}
      </a>
    </div>
  )
}
