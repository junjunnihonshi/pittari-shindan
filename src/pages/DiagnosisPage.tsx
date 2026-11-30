import { useEffect, useMemo, useRef, useState } from 'react'
import { DiagnosisOverview } from '../components/DiagnosisOverview.tsx'
import { GuideSection } from '../components/GuideSection.tsx'
import { ProductCatalog } from '../components/ProductCatalog.tsx'
import { RelatedDiagnoses } from '../components/RelatedDiagnoses.tsx'
import { SideAds } from '../components/SideAds.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import { QuestionStep } from '../components/QuestionStep.tsx'
import { ResultCard } from '../components/ResultCard.tsx'
import { diagnosisPath, productDiagnosisListPath } from '../config/seo.ts'
import { columnPath, getColumnForDiagnosis } from '../data/columns/index.ts'
import { site } from '../config/site.ts'
import { isComplete, runDiagnosis, sanitizeAnswers, visibleOptions } from '../engine/diagnosisEngine.ts'
import { trackEvent } from '../lib/analytics.ts'
import { Link } from '../components/Link.tsx'
import { useSeo } from '../lib/seo.ts'
import { addRecentDiagnosis, clearSavedAnswers, getSavedAnswers, saveAnswers } from '../lib/storage.ts'
import type { Answers, Diagnosis } from '../types/diagnosis.ts'

type Phase = 'intro' | 'quiz' | 'done' | 'result'

export function DiagnosisPage({ diagnosis }: { diagnosis: Diagnosis }) {
  useSeo({
    path: diagnosisPath(diagnosis.slug),
    title: diagnosis.seo.title,
    description: diagnosis.seo.description,
    ogImage: diagnosis.seo.ogImage,
    ogType: 'article',
  })

  const { questions } = diagnosis
  const column = getColumnForDiagnosis(diagnosis.id)
  const [phase, setPhase] = useState<Phase>('intro')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [saved, setSaved] = useState<Answers | null>(() => {
    const a = sanitizeAnswers(diagnosis, getSavedAnswers(diagnosis.slug))
    return isComplete(diagnosis, a) ? a : null
  })
  const panelRef = useRef<HTMLDivElement>(null)
  const resultHeadingRef = useRef<HTMLHeadingElement>(null)

  const result = useMemo(
    () => (phase === 'result' ? runDiagnosis(diagnosis, answers) : null),
    [phase, diagnosis, answers],
  )

  // 画面の切り替え時に診断エリアの先頭が見えるようにする
  useEffect(() => {
    const el = panelRef.current
    // 固定表示のヘッダーに隠れる位置も含める
    if (el && el.getBoundingClientRect().top < 80) el.scrollIntoView({ block: 'start' })
    if (phase === 'result') resultHeadingRef.current?.focus({ preventScroll: true })
  }, [phase, step])

  const start = () => {
    setAnswers({})
    setStep(0)
    setPhase('quiz')
    addRecentDiagnosis(diagnosis.slug)
    trackEvent('diagnosis_start', { diagnosis_id: diagnosis.id })
  }

  const select = (optionId: string) => {
    const q = questions[step]
    // 回答を変えたことで表示されなくなった後ろの質問の回答は取り消す（選択肢の出し分けがある診断向け）
    setAnswers((prev) => sanitizeAnswers(diagnosis, { ...prev, [q.id]: optionId }))
    if (step < questions.length - 1) setStep(step + 1)
    else setPhase('done')
  }

  const back = () => {
    if (phase === 'done') setPhase('quiz')
    else if (step > 0) setStep(step - 1)
    else setPhase('intro')
  }

  const showResult = (a: Answers) => {
    setAnswers(a)
    setPhase('result')
    saveAnswers(diagnosis.slug, a)
    setSaved(a)
    trackEvent('diagnosis_complete', { diagnosis_id: diagnosis.id })
  }

  const restart = () => {
    clearSavedAnswers(diagnosis.slug)
    setSaved(null)
    start()
  }

  // 通常ランキング（条件をすべて満たす商品）と、足りないときだけの補完候補（別枠・順位なし）
  const top = result?.ranked ?? []
  const supplements = result?.supplements ?? []
  const shown = new Set([...top, ...supplements].map((r) => r.product.id))
  const others = result?.results.filter((r) => !shown.has(r.product.id)) ?? []
  // 補完候補が予算超えだけなら「予算を少し超える候補」、条件（コードレスなど）を満たさない商品を含むなら汎用の見出し
  const onlyOverBudget = supplements.every((r) => r.overBudget && !r.ineligible)

  return (
    <div className="side-ad-host">
      <SideAds />
      <div className="container page">
        <nav className="breadcrumb" aria-label="パンくずリスト">
          <ol>
            <li>
              <Link to="/">ホーム</Link>
            </li>
            <li aria-current="page">{diagnosis.name}</li>
          </ol>
        </nav>

        <header className="diagnosis-header">
          <span className="diagnosis-header__icon" aria-hidden="true">
            {diagnosis.icon}
          </span>
          <h1>{diagnosis.name}</h1>
        </header>

        <div className={`panel${phase === 'result' ? ' panel--result' : ''}`} ref={panelRef}>
          {questions.length === 0 ? (
            <div className="empty-state">
              <h2>この診断は準備中です</h2>
              <p>質問データが登録されていないため、現在ご利用いただけません。</p>
              <Link to="/" className="button button--primary">
                ほかの診断を見る
              </Link>
            </div>
          ) : phase === 'intro' ? (
            <div className="intro">
              <p className="intro__text">{diagnosis.intro}</p>
              <ul className="intro__meta">
                <li>質問 {questions.length} 問</li>
                <li>約30秒</li>
                <li>無料・登録不要</li>
              </ul>
              <button type="button" className="button button--primary button--large" onClick={start}>
                診断をはじめる
              </button>
              {saved && (
                <button type="button" className="button button--ghost" onClick={() => showResult(saved)}>
                  前回の診断結果を見る
                </button>
              )}
            </div>
          ) : phase === 'quiz' ? (
            <>
              <ProgressBar current={step + 1} total={questions.length} />
              <QuestionStep
                question={questions[step]}
                options={visibleOptions(questions[step], answers)}
                selectedId={answers[questions[step].id]}
                onSelect={select}
                onBack={back}
                backLabel={step === 0 ? '説明に戻る' : '前の質問に戻る'}
              />
            </>
          ) : phase === 'done' ? (
            <>
              <ProgressBar current={questions.length} total={questions.length} />
              <div className="done">
                <p className="done__icon" aria-hidden="true">
                  ✓
                </p>
                <h2>すべての質問に回答しました</h2>
                <button type="button" className="button button--primary button--large" onClick={() => showResult(answers)}>
                  診断結果を見る
                </button>
                <button type="button" className="button button--ghost" onClick={back}>
                  ← 最後の質問に戻る
                </button>
              </div>
            </>
          ) : (
            <section aria-labelledby="result-title">
              <h2 id="result-title" className="result-title" ref={resultHeadingRef} tabIndex={-1}>
                診断結果
              </h2>
              <p className="result-lead">
                あなたの回答と商品の特徴を照らし合わせ、<strong>相性の高い順</strong>
                に表示しています。人気や売上のランキングではありません。
              </p>
              {/* 条件に合う商品が0件のとき（strictEligibility の診断のみ）は「〜からおすすめを表示しています」を出さない */}
              {!result?.noMatchConditions && result?.notices.map((n) => (
                <p key={n} className="result-notice">
                  {n}
                </p>
              ))}

              <details className="answer-summary">
                <summary>あなたの回答を確認する</summary>
                <dl>
                  {questions.map((q) => {
                    const option = q.options.find((o) => o.id === answers[q.id])
                    return (
                      <div key={q.id}>
                        <dt>{q.shortLabel}</dt>
                        <dd>{option?.label ?? '未回答'}</dd>
                      </div>
                    )
                  })}
                </dl>
              </details>

              {result?.noMatchConditions ? (
                <div className="empty-state">
                  <h3>条件に合う商品が見つかりませんでした</h3>
                  <p>選んだ条件を確認し、予算や必要な容量、重量などを変更して再診断してください。</p>
                  <ul className="empty-state__conditions" aria-label="選んだ条件">
                    {result.noMatchConditions.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              ) : top.length === 0 && supplements.length === 0 ? (
                <div className="empty-state">
                  <h3>現在表示できる商品がありません</h3>
                  <p>商品情報を準備中です。時間をおいて再度お試しください。</p>
                </div>
              ) : (
                top.length > 0 && (
                  <div className="result-list">
                    {top.map((r, i) => (
                      <ResultCard key={r.product.id} result={r} rank={i + 1} diagnosis={diagnosis} />
                    ))}
                  </div>
                )
              )}

              {supplements.length > 0 && (
                <section className="supplements" aria-labelledby="supplements-title">
                  <h3 id="supplements-title" className="supplements__title">
                    {onlyOverBudget ? '予算を少し超える候補' : '条件の一部を満たさない候補'}
                  </h3>
                  <p className="supplements__lead">
                    {onlyOverBudget
                      ? '予算条件は超えますが、それ以外の条件との相性が高い商品です。'
                      : '条件に合う商品が少ないため、条件の一部を満たさない商品を参考として表示しています。'}
                  </p>
                  <div className="result-list">
                    {supplements.map((r) => (
                      <ResultCard key={r.product.id} result={r} rank={0} diagnosis={diagnosis} variant="reference" />
                    ))}
                  </div>
                </section>
              )}

              {others.length > 0 && (
                <details className="others">
                  <summary>そのほかの候補（{others.length}件）</summary>
                  <ol start={top.length + supplements.length + 1}>
                    {others.map((r) => (
                      <li key={r.product.id}>
                        <span>{r.product.name}</span>
                        <span className="others__score">
                          {r.overBudget || r.ineligible ? '参考相性' : '相性'} {r.matchPercent}%
                        </span>
                        {(r.supplementLabels ?? []).map((label) => (
                          <span key={label} className="others__tag">
                            {label}
                          </span>
                        ))}
                      </li>
                    ))}
                  </ol>
                </details>
              )}

              <div className="notes">
                <p>※ {site.priceNotice}</p>
                {diagnosis.notice && <p>※ {diagnosis.notice}</p>}
                <p>※ 相性スコアは回答内容と商品の特徴から機械的に計算した目安です。</p>
              </div>

              <div className="result-actions">
                <button type="button" className="button button--primary" onClick={restart}>
                  もう一度診断する
                </button>
                <Link to={productDiagnosisListPath} className="button button--ghost">
                  ほかの診断を見る
                </Link>
              </div>
            </section>
          )}
        </div>

        <DiagnosisOverview diagnosis={diagnosis} />
        <GuideSection guide={diagnosis.guide} />
        <ProductCatalog diagnosis={diagnosis} />
        {column && (
          <p className="column-link">
            <Link to={columnPath(column.slug)}>{column.relatedLinkLabel ?? column.shortTitle} →</Link>
          </p>
        )}
        <RelatedDiagnoses slug={diagnosis.slug} />
      </div>
    </div>
  )
}
