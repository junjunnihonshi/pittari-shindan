import { Fragment, useEffect, useRef, useState, type RefObject } from 'react'
import { AffiliateAdHtml } from '../components/AffiliateAdHtml.tsx'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Icon } from '../components/Icon.tsx'
import { Link } from '../components/Link.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import { InternetIllustration } from '../components/SiteIllustrations.tsx'
import { internetMeta } from '../config/seo.ts'
import { fixedCostCategories, internetPath } from '../data/fixedCosts/categories.ts'
import { internetQuestions as questions, internetTypes, type InternetAnswers } from '../data/fixedCosts/internetDiagnosis.ts'
import { internetOffers, type InternetOffer } from '../data/fixedCosts/internetOffers.ts'
import { diagnoseInternet, selectInternetOffers } from '../engine/internetDiagnosis.ts'
import { useSeo } from '../lib/seo.ts'

/** 進捗バーの下に出す一言（step は0始まり。残りの問数には表示中の質問を含む） */
function progressNote(step: number): string {
  if (step === 0) return '約1分で診断できます'
  if (step === questions.length - 1) return 'これが最後の質問です'
  return `あと${questions.length - step}問で結果がわかります`
}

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
    <div className="container page net-page">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <ol>
          <li>
            <Link to="/">ホーム</Link>
          </li>
          <li aria-current="page">ネット回線診断</li>
        </ol>
      </nav>

      {/* 結果画面では、診断結果を主役にするため見出しだけにする */}
      <header className={`net-intro${finished ? ' net-intro--compact' : ''}`}>
        {!finished && (
          <div className="net-intro__visual">
            <InternetIllustration />
          </div>
        )}
        <div>
          <h1>
            <Icon name="wifi" size={24} />
            ネット回線ピッタリ診断
          </h1>
          {!finished && (
            <p>
              <span className="phrase">8つの質問で、</span>
              <span className="phrase">あなたに合いやすい</span>
              <span className="phrase">回線タイプをチェックします。</span>
            </p>
          )}
        </div>
      </header>

      <div className={finished ? 'net-result' : 'net-quiz'} ref={panelRef}>
        {finished ? (
          <InternetResult answers={answers} headingRef={headingRef} onRestart={restart} />
        ) : (
          <>
            <ProgressBar current={step + 1} total={questions.length} />
            <p className="net-quiz__note">
              <Icon name="clock" size={16} />
              {progressNote(step)}
            </p>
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
                    <span className="net-quiz__arrow">
                      <Icon name="arrow" size={18} />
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

      {finished && (
        <section id="other-costs" className="section" tabIndex={-1} aria-labelledby="other-costs-title">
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

interface InternetResultProps {
  answers: InternetAnswers
  headingRef: RefObject<HTMLHeadingElement | null>
  onRestart: () => void
}

function InternetResult({ answers, headingRef, onRestart }: InternetResultProps) {
  const { type, reasons } = diagnoseInternet(answers)
  const { line, lead, label, description, features, checkPoints } = internetTypes[type]
  const offers = selectInternetOffers(internetOffers, type)

  return (
    <>
      <div className="net-hero">
        <span className="net-hero__icon">
          <Icon name="wifi" size={30} />
        </span>
        <p className="net-hero__eyebrow" lang="en">
          DIAGNOSIS RESULT
        </p>
        <h2 className="net-hero__title" ref={headingRef} tabIndex={-1}>
          <span>
            あなたに合いやすい回線<span className="visually-hidden">：</span>
          </span>
          <strong>{line}</strong>
        </h2>
        <p className="net-hero__lead">
          {lead.map((phrase) => (
            <span key={phrase} className="phrase">
              {phrase}
            </span>
          ))}
        </p>
        {offers.length > 0 && (
          <a href="#internet-offers" className="button button--ghost net-hero__jump">
            条件に合うサービスを見る
          </a>
        )}
      </div>

      <div className="net-type">
        <div className="net-type__visual">
          <InternetIllustration />
        </div>
        <div>
          <p className="net-type__name">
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
          <ul className="net-chips" aria-label="このタイプの特徴">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>

      <section className="net-section" aria-labelledby="net-reasons-title">
        <h3 id="net-reasons-title">この結果になった主な理由</h3>
        <ol className="net-reasons">
          {reasons.map((r, i) => (
            <li key={r}>
              <span className="net-reasons__num" aria-hidden="true">
                {i + 1}
              </span>
              {r}
            </li>
          ))}
        </ol>
      </section>

      <section className="net-section" aria-labelledby="net-points-title">
        <h3 id="net-points-title">
          <span className="phrase">申し込み前に</span>
          <span className="phrase">確認したいポイント</span>
        </h3>
        <ul className="net-points">
          {checkPoints.map((p) => (
            <li key={p}>
              <span className="net-points__icon">
                <Icon name="check" size={20} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </section>

      {offers.length === 0 ? (
        <section className="net-empty" aria-labelledby="net-empty-title">
          <span className="net-empty__icon">
            <Icon name="clock" size={28} />
          </span>
          <h3 id="net-empty-title">
            <span className="phrase">現在、このタイプ向けの</span>
            <span className="phrase">提携先を準備しています</span>
          </h3>
          <p>ご案内できるサービスが決まるまで、上の確認ポイントを回線選びの参考にしてください。</p>
          <a href="#other-costs" className="button button--ghost">
            他の固定費診断もチェックする
          </a>
        </section>
      ) : (
        <section id="internet-offers" className="net-offers" tabIndex={-1} aria-labelledby="net-offers-title">
          <h3 id="net-offers-title">
            <span className="phrase">あなたの条件で</span>
            <span className="phrase">確認したいネット回線</span>
          </h3>
          <p className="net-offers__lead">
            診断タイプに合わせて、広告リンクのあるサービスを掲載しています。掲載順はおすすめ順位ではありません。
          </p>
          <div className={`net-offers__list${offers.length > 1 ? ' net-offers__list--two' : ''}`}>
            {offers.map((o) => (
              <OfferCard key={o.id} offer={o} />
            ))}
          </div>
        </section>
      )}

      <p className="note-box">
        <Icon name="info" size={20} />
        <span>
          この診断は通信速度、料金、提供可否を保証するものではありません。実際の速度は利用環境や混雑状況などによって変わります。提供エリア、料金、工事条件、キャンペーン等は各サービスの公式サイトで最新情報をご確認ください。
        </span>
      </p>
      <div className="result-actions">
        <button type="button" className="button button--ghost" onClick={onRestart}>
          もう一度診断する
        </button>
      </div>
    </>
  )
}

function OfferCard({ offer }: { offer: InternetOffer }) {
  return (
    <article className="net-offer" aria-labelledby={`offer-${offer.id}`}>
      <div className="net-offer__body">
        <div className="net-offer__tags">
          <span className="net-offer__pr">PR</span>
          {offer.labels.map((l) => (
            <span key={l} className="net-offer__label">
              {l}
            </span>
          ))}
        </div>
        <h4 id={`offer-${offer.id}`}>{offer.name}</h4>
        <p>{offer.description}</p>
        <div className="net-offer__for">
          <p>こんな方に</p>
          <ul>
            {offer.points.map((p) => (
              <li key={p}>
                <Icon name="check" size={18} />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="net-offer__cta">
        <p>
          <span className="phrase">料金・エリア・契約条件などの</span>
          <span className="phrase">詳細は、リンク先で確認できます。</span>
        </p>
        <AffiliateAdHtml html={offer.affiliateHtml} />
      </div>
    </article>
  )
}
