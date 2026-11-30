import { Fragment, useEffect, useRef, useState, type RefObject } from 'react'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Icon } from '../components/Icon.tsx'
import { Link } from '../components/Link.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import { InternetIllustration } from '../components/SiteIllustrations.tsx'
import { internetMeta } from '../config/seo.ts'
import { fixedCostCategories, internetPath } from '../data/fixedCosts/categories.ts'
import { internetQuestions as questions, internetTypes, type InternetAnswers } from '../data/fixedCosts/internetDiagnosis.ts'
import { internetOffers } from '../data/fixedCosts/internetOffers.ts'
import { diagnoseInternet, selectInternetOffers } from '../engine/internetDiagnosis.ts'
import { useSeo } from '../lib/seo.ts'

export function InternetDiagnosisPage() {
  useSeo(internetMeta)
  /** 表示中の質問番号（0始まり）。質問数と同じになったら結果を表示する */
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<InternetAnswers>({})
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
          <li aria-current="page">ネット回線診断</li>
        </ol>
      </nav>
      <div className="panel" ref={panelRef}>
        <header className="quiz-head">
          <h1>
            <Icon name="wifi" size={22} />
            ネット回線ピッタリ診断
          </h1>
          {/* 結果画面では、タイプの説明に同じ挿絵を表示するため省く */}
          {!finished && (
            <div className="quiz-head__visual">
              <InternetIllustration />
            </div>
          )}
        </header>
        <div className="quiz-body">
          {finished ? (
            <>
              <InternetResult answers={answers} headingRef={headingRef} />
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
                {question.phrases.map((phrase, i) => (
                  <Fragment key={phrase}>
                    {i > 0 && <wbr />}
                    {phrase}
                  </Fragment>
                ))}
              </h2>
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
                        setAnswers((prev) => ({ ...prev, [question.id]: o.id }))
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
              .filter((c) => c.path !== internetPath)
              .map((c) => (
                <FixedCostCard key={c.id} category={c} />
              ))}
          </div>
        </section>
      )}
    </div>
  )
}

function InternetResult({ answers, headingRef }: { answers: InternetAnswers; headingRef: RefObject<HTMLHeadingElement | null> }) {
  const { type, reasons } = diagnoseInternet(answers)
  const { line, label, description, checkPoints } = internetTypes[type]
  const offers = selectInternetOffers(internetOffers, type)

  return (
    <div className="cost-result">
      <div className="cost-hero cost-hero--line">
        <p className="cost-hero__eyebrow" lang="en">
          YOUR RESULT
        </p>
        <h2 ref={headingRef} tabIndex={-1}>
          あなたのネット回線診断結果
        </h2>
        <p className="cost-hero__priority">
          <span>
            合いやすい回線<span className="visually-hidden">：</span>
          </span>
          <strong>{line}</strong>
        </p>
      </div>

      <div className="cost-type">
        <div className="cost-type__visual">
          <InternetIllustration />
        </div>
        <div>
          <p className="cost-result__type">
            あなたは
            {label.map((phrase, i) => (
              <span key={phrase} className="phrase">
                {i === 0 && '「'}
                {phrase}
                {i === label.length - 1 && '」です'}
              </span>
            ))}
          </p>
          <p>{description}</p>
        </div>
      </div>

      <h3>この結果になった主な理由</h3>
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
        {offers.length === 0 ? (
          <p className="cost-result__no-offer">
            <Icon name="clock" />
            <span>現在、この条件でご案内できる提携先を準備しています。</span>
          </p>
        ) : (
          <>
            <h3>あなたの条件で確認したいネット回線</h3>
            {offers.map((o) => (
              <div className="info-box" key={o.id}>
                <h4>
                  <span className="ad-notice__label">PR</span>
                  {o.name}
                </h4>
                <p>{o.description}</p>
                <a
                  href={o.affiliateUrl}
                  className="button button--primary cost-result__offer-cta"
                  target="_blank"
                  rel="sponsored nofollow noopener noreferrer"
                >
                  このサービスの詳細を確認する
                </a>
              </div>
            ))}
          </>
        )}
      </div>

      <p className="note-box">
        <Icon name="info" size={20} />
        <span>
          この診断は通信速度、料金、提供可否を保証するものではありません。実際の速度は利用環境や混雑状況などによって変わります。提供エリア、料金、工事条件、キャンペーン等は各サービスの公式サイトで最新情報をご確認ください。
        </span>
      </p>
    </div>
  )
}
