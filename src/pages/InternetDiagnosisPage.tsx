import { Fragment, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { AffiliateAdHtml } from '../components/AffiliateAdHtml.tsx'
import { FixedCostCard } from '../components/FixedCostCard.tsx'
import { Icon, type IconName } from '../components/Icon.tsx'
import { Link } from '../components/Link.tsx'
import { ProgressBar } from '../components/ProgressBar.tsx'
import {
  ChecklistIllustration,
  FiberIllustration,
  HomeRouterIllustration,
  InternetHeroIllustration,
  MobileWifiIllustration,
  PreparingIllustration,
} from '../components/SiteIllustrations.tsx'
import { internetMeta } from '../config/seo.ts'
import { fixedCostCategories, internetPath } from '../data/fixedCosts/categories.ts'
import {
  internetQuestions as questions,
  internetTypes,
  type InternetAnswers,
  type InternetDiagnosisType,
} from '../data/fixedCosts/internetDiagnosis.ts'
import { internetOffers, type InternetOffer } from '../data/fixedCosts/internetOffers.ts'
import { diagnoseInternet, selectInternetOffers } from '../engine/internetDiagnosis.ts'
import { useSeo } from '../lib/seo.ts'

/** タイプごとの見た目（判定には使わない） */
const typeVisuals: Record<InternetDiagnosisType, { Illustration: () => React.JSX.Element; icon: IconName; focus?: string }> = {
  'speed-fiber': { Illustration: FiberIllustration, icon: 'gauge', focus: '通信速度' },
  'balanced-fiber': { Illustration: FiberIllustration, icon: 'wifi' },
  'cost-fiber': { Illustration: FiberIllustration, icon: 'yen', focus: '月額料金' },
  'home-router': { Illustration: HomeRouterIllustration, icon: 'home', focus: 'エリア・利用環境' },
  'mobile-wifi': { Illustration: MobileWifiIllustration, icon: 'phone', focus: 'エリア・利用環境' },
}

/** 比較するときの見方。料金や速度の数値は変わりやすいため書かない */
const compareAxes: { icon: IconName; title: string; text: string }[] = [
  { icon: 'yen', title: '月額料金', text: '通常の月額だけでなく、初期費用や特典条件も確認' },
  { icon: 'gauge', title: '通信速度', text: '最大速度だけでなく、利用環境による違いも確認' },
  { icon: 'pin', title: 'エリア・利用環境', text: '住所や建物、電波状況によって利用可否が変わります' },
  { icon: 'document', title: '契約条件', text: '契約期間・解約条件・端末条件などを確認' },
]

/** 進捗バーの下に出す一言（step は0始まり。残りの問数には表示中の質問を含む） */
function progressNote(step: number): string {
  if (step === 0) return '約1分で診断できます'
  if (step === questions.length - 1) return 'これが最後の質問です'
  return `あと${questions.length - step}問で結果がわかります`
}

/** ページ内リンクの移動先まで、なめらかにスクロールする（固定ヘッダーの分は html の scroll-padding-top で空ける） */
function jumpTo(e: MouseEvent<HTMLAnchorElement>) {
  const target = document.getElementById(e.currentTarget.hash.slice(1))
  if (!target) return
  e.preventDefault()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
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
    const top = el?.getBoundingClientRect().top ?? 0
    // 固定表示のヘッダーに隠れるときと、上の紹介で診断エリアが下に押されているときだけ動かす
    if (el && (top < 80 || top > 240)) el.scrollIntoView({ block: 'start' })
  }, [step])

  const finished = step >= questions.length
  const question = questions[step]
  const restart = () => {
    setAnswers({})
    setStep(0)
  }

  return (
    <div className="net-bg">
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
        {finished ? (
          <header className="net-title">
            <h1>
              <Icon name="wifi" size={22} />
              ネット回線ピッタリ診断
            </h1>
          </header>
        ) : (
          <header className="net-intro">
            <div className="net-intro__text">
              <p className="net-intro__label">
                <Icon name="wifi" size={16} />
                回線タイプを診断
              </p>
              <h1>
                <span className="phrase">ネット回線</span>
                <span className="phrase">ピッタリ診断</span>
              </h1>
              <p className="net-intro__lead">
                <span className="phrase">8つの質問で、</span>
                <span className="phrase">あなたに合いやすい</span>
                <span className="phrase">回線タイプをチェック</span>
              </p>
              <ul className="net-intro__badges">
                <li>
                  <Icon name="clock" size={16} />
                  約1分
                </li>
                <li>
                  <Icon name="check" size={16} />
                  無料
                </li>
                <li>
                  <Icon name="user" size={16} />
                  会員登録不要
                </li>
              </ul>
            </div>
            <div className="net-intro__visual">
              <InternetHeroIllustration />
              <ul className="net-intro__types" aria-label="診断でわかる回線の種類">
                <li>光回線</li>
                <li>ホームルーター</li>
                <li>モバイルWi-Fi</li>
              </ul>
            </div>
          </header>
        )}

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
  const { Illustration, icon, focus } = typeVisuals[type]

  return (
    <>
      <div className="net-hero">
        <div className="net-hero__visual">
          <Illustration />
        </div>
        <div className="net-hero__text">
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
            <a href="#internet-offers" className="net-hero__jump" onClick={jumpTo}>
              <span className="net-hero__jump-count">掲載中 {offers.length}件</span>
              <span className="net-hero__jump-label">条件に合うサービスを見る</span>
              <span className="net-hero__jump-icon" aria-hidden="true">
                <Icon name="arrow" size={18} />
              </span>
            </a>
          )}
        </div>
      </div>

      <div className="net-summary">
        <section className="net-type" aria-labelledby="net-type-title">
          <span className="net-type__emblem" aria-hidden="true">
            <Icon name={icon} size={30} />
          </span>
          <h3 id="net-type-title" className="net-type__name">
            <span className="net-type__you">あなたは</span>
            {label.map((phrase, i) => (
              <span key={phrase} className="phrase">
                {i === 0 && '「'}
                {phrase}
                {i === label.length - 1 && '」です'}
              </span>
            ))}
          </h3>
          <p>{description}</p>
          <ul className="net-pills" aria-label="このタイプの特徴">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>

        <section className="net-why" aria-labelledby="net-reasons-title">
          <h3 id="net-reasons-title" className="net-heading">
            この結果になった理由
          </h3>
          <ol className="net-reasons">
            {reasons.map((r, i) => (
              <li key={r}>
                <span className="net-reasons__num" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <small>診断に影響した条件</small>
                  {r}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="net-axes-section" aria-labelledby="net-axes-title">
        <h3 id="net-axes-title" className="net-heading">
          <span>
            <span className="phrase">このタイプで比較したい</span>
            <span className="phrase">4つのポイント</span>
          </span>
        </h3>
        <ul className="net-axes">
          {compareAxes.map((a) => (
            <li key={a.title} className={a.title === focus ? 'is-focus' : undefined}>
              <span className="net-axes__icon">
                <Icon name={a.icon} size={28} />
              </span>
              <h4>{a.title}</h4>
              <p>{a.text}</p>
              {a.title === focus && <span className="net-axes__tag">このタイプは特に確認</span>}
            </li>
          ))}
        </ul>
      </section>

      {offers.length === 0 ? (
        <section className="net-empty" aria-labelledby="net-empty-title">
          <div className="net-empty__visual">
            <PreparingIllustration />
          </div>
          <div>
            <p className="net-empty__eyebrow">提携先を準備中</p>
            <h3 id="net-empty-title">
              <span className="phrase">現在、このタイプ向けの</span>
              <span className="phrase">提携先を準備しています</span>
            </h3>
            <p>速度重視の場合は、提供エリアや建物条件を確認しながら光回線を比較するのがおすすめです。</p>
            <div className="net-empty__actions">
              <a href="#other-costs" className="button button--primary" onClick={jumpTo}>
                他の固定費診断を見る
              </a>
              <Link to="/" className="button button--ghost">
                トップへ戻る
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section id="internet-offers" className="net-offers" tabIndex={-1} aria-labelledby="net-offers-title">
          <h3 id="net-offers-title" className="net-heading">
            <span>
              <span className="phrase">あなたの条件で</span>
              <span className="phrase">確認したいネット回線</span>
            </span>
          </h3>
          <p className="net-offers__lead">
            診断タイプに合わせて、広告リンクのあるサービスを掲載しています。掲載順はおすすめ順位ではありません。
          </p>
          <div className={`net-offers__list${offers.length > 1 ? ' net-offers__list--two' : ''}`}>
            {offers.map((o, i) => (
              <OfferCard key={o.id} offer={o} number={i + 1} />
            ))}
          </div>
        </section>
      )}

      {offers.length > 1 && <CompareTable offers={offers} />}

      <section className="net-check" aria-labelledby="net-points-title">
        <div className="net-check__visual">
          <ChecklistIllustration />
        </div>
        <div>
          <h3 id="net-points-title" className="net-heading">
            <span>
              <span className="phrase">申し込み前に</span>
              <span className="phrase">確認したいポイント</span>
            </span>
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
        </div>
      </section>

      <p className="note-box">
        <Icon name="info" size={20} />
        <span>
          この診断は通信速度、料金、提供可否を保証するものではありません。実際の速度は利用環境や混雑状況などによって変わります。提供エリア、料金、工事条件、キャンペーン等は、各サービスのリンク先で最新情報をご確認ください。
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

/** number は画面上の並びを示すだけの番号（おすすめ順位ではない） */
function OfferCard({ offer, number }: { offer: InternetOffer; number: number }) {
  return (
    <article className="net-offer" id={`offer-${offer.id}`} tabIndex={-1} aria-labelledby={`offer-${offer.id}-name`}>
      <div className="net-offer__head">
        <p className="net-offer__meta">
          <span className="net-pr">PR</span>
          <span className="net-offer__number">候補 {number}</span>
        </p>
        <h4 id={`offer-${offer.id}-name`}>{offer.name}</h4>
        <ul className="net-pills" aria-label="特徴">
          {offer.labels.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p className="net-offer__desc">{offer.description}</p>
      </div>
      <div className="net-offer__for">
        <p>こんな方に</p>
        <ul>
          {offer.points.map((p) => (
            <li key={p}>
              <span className="net-offer__check">
                <Icon name="check" size={14} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="net-offer__cta">
        <p>
          料金・提供エリア・契約条件・特典の最新情報は、<span className="phrase">リンク先で確認できます。</span>
        </p>
        <AffiliateAdHtml html={offer.affiliateHtml} />
      </div>
    </article>
  )
}

/**
 * 候補の比較表。狭い画面では CSS で1件ずつの縦並びに変える
 * （display を変えると表として読み上げられなくなるため、role も指定する）。
 * 広告リンクは上のカードだけに置き、「詳細」からはカードに移動する。
 */
function CompareTable({ offers }: { offers: InternetOffer[] }) {
  return (
    <section className="net-compare" aria-labelledby="net-compare-title">
      <h3 id="net-compare-title" className="net-heading">
        候補をかんたん比較
      </h3>
      <table role="table" aria-labelledby="net-compare-title">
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
                <span className="net-pr">PR</span> {o.name}
              </th>
              <td role="cell" data-label="回線タイプ">
                {o.compare.line}
              </td>
              <td role="cell" data-label="工事">
                <span className={`net-tag${o.compare.construction === '不要' ? ' net-tag--ok' : ''}`}>{o.compare.construction}</span>
              </td>
              <td role="cell" data-label="主な使い方">
                {o.compare.usage}
              </td>
              <td role="cell" data-label={'確認したい\nポイント'}>
                {o.compare.check}
              </td>
              <td role="cell" className="net-compare__action">
                <a href={`#offer-${o.id}`} className="button button--ghost" onClick={jumpTo}>
                  カードを見る<span className="visually-hidden">（{o.name}）</span>
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="net-compare__note">
        料金や速度は変わりやすいため、この表には載せていません。最新の条件は、各カードのリンク先で確認してください。
      </p>
    </section>
  )
}
