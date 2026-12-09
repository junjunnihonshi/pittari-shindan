import { useEffect, useRef, useState, type RefObject, type MouseEvent } from 'react'
import { AffiliateAdHtml } from './AffiliateAdHtml.tsx'
import { ctaStyleApprovedOfferIds, internetOfferInvite, internetOfferCopy } from '../data/fixedCosts/internetOfferCopy.ts'
import type { InternetOffer, OfferConditions, OfferCarrier, OfferRegion } from '../data/fixedCosts/internetOffers.ts'
import { paidInitialKind, paidQuickKind, paidVisibleOffers, type PaidKind, type PaidPriority } from '../lib/paidInternetCompare.ts'
import { trackInternet, usePaidOfferImpression } from '../lib/internetEvents.ts'

/** 回線タイプの選択（V7：3列。「すべて」は一覧の上に置く）。アイコンは既存の回線種別SVG */
const kinds: {id: Exclude<PaidKind,'all'>; name: string; hint: string; icon: string}[] = [
  {id:'fiber',name:'おうちで快適に',hint:'光回線',icon:'type-fiber.svg'},
  {id:'home-router',name:'工事は避けたい',hint:'ホームルーター',icon:'type-home-router.svg'},
  {id:'mobile-wifi',name:'外でも使いたい',hint:'モバイルWi-Fi',icon:'type-mobile-wifi.svg'},
]
const kindName: Record<PaidKind,string> = {all:'すべての回線',fiber:'光回線','home-router':'ホームルーター','mobile-wifi':'モバイルWi-Fi'}
const priorities: {id: PaidPriority; name: string}[] = [
  {id:'all',name:'指定なし'}, {id:'cost',name:'料金条件'}, {id:'contract',name:'契約期間'}, {id:'carrier',name:'セット割'}, {id:'stability',name:'自宅の通信環境'},
]
const quickQuestions = [
  {q:'外出先でも使いたいですか？', options:[['yes','はい'],['no','自宅中心'],['unknown','未定']]},
  {q:'回線工事はできますか？', options:[['yes','できる'],['no','できない'],['unknown','わからない']]},
  {q:'何を重視しますか？', options:[['stability','自宅の通信環境'],['cost','料金条件'],['contract','契約期間'],['all','まだ決めていない']]},
]
/** 広告専用LPのカード用の短い文言（料金・特典・順位・優良性は書かない）。未登録は既存の tagline を使う */
const cardCopy: Record<string,{benefit:string; intro:string}> = {
  biglobe:{benefit:'料金と使い心地、どちらも大切に。',intro:'月額料金や工事条件を見てみよう'},
  'softbank-air':{benefit:'回線工事なしで、おうちにWi-Fi。',intro:'わが家で使えるかチェック'},
  'biglobe-wimax':{benefit:'使い方に合わせて端末を選ぼう。',intro:'端末と料金をチェック'},
  mec:{benefit:'月額料金と初期費用を比べたい方に。',intro:'月額料金と初期費用をチェック'},
  otegaru:{benefit:'引越しも考えて、契約条件から選ぶ。',intro:'料金と契約期間をチェック'},
  'monster-mobile':{benefit:'持ち歩けるネット回線を探そう。',intro:'自分に合う通信容量をチェック'},
  'au-hikari':{benefit:'スマホとネットを一緒に見直す。',intro:'セット割の条件をチェック'},
  nifty:{benefit:'毎月の料金とセット割を比較。',intro:'料金とセット割をチェック'},
  'softbank-hikari':{benefit:'スマホ代も合わせて見直す。',intro:'セット割の条件をチェック'},
  bbiq:{benefit:'地域の光回線も候補に。',intro:'提供エリアをチェック'},
}
const img = (name: string) => `/images/internet/${name}`
/** カード用の装飾イラスト（回線タイプのイメージ。製品写真・広告素材ではない）。未登録の案件は既存の回線種別イメージ */
const cardArt: Record<string,{src:string; w:number; h:number}> = {
  biglobe:{src:'v71/fiber-home.webp',w:163,h:96},
  'softbank-air':{src:'v71/home-router.webp',w:192,h:96},
  'biglobe-wimax':{src:'v71/wimax.webp',w:149,h:96},
  mec:{src:'v71/fiber-work.webp',w:169,h:95},
  otegaru:{src:'v71/fiber-moving.webp',w:160,h:96},
  'monster-mobile':{src:'v71/mobile-outside.webp',w:170,h:95},
}
/** 回線の種類（既存の分類と同じ。カードの色とイメージ用） */
const cardKind = (o: InternetOffer) => o.requiresConstruction ? 'fiber' : o.portable ? 'mobile-wifi' : 'home-router'
function PaidCard({offer, first}: {offer: InternetOffer; first: boolean}) {
  const ref=useRef<HTMLElement>(null)
  usePaidOfferImpression(ref,offer.id,'list',true)
  const kind=cardKind(offer)
  const copy=cardCopy[offer.id]
  const art=cardArt[offer.id] ?? {src:`card-${kind}.svg`,w:88,h:76}
  const traits=[
    offer.requiresConstruction ? offer.compare.line : '工事不要',
    offer.regions ? '九州7県の一部地域' : offer.requiresConstruction ? `工事：${offer.compare.construction}` : offer.compare.usage,
  ]
  return <article ref={ref} className={`paid-cro-card pv7-offer pv7-offer--${kind}`} id={`listed-${offer.id}`} aria-labelledby={`paid-name-${offer.id}`} onClickCapture={(e) => {
    if ((e.target as Element).closest('.affiliate-ad a')) trackInternet('offer_click',{offer_id:offer.id,placement:'list'})
  }}>
    <div className="pv7-ribbon"><span>{internetOfferCopy[offer.id]?.label ?? offer.compare.line}</span><span className="pv7-ad">広告</span></div>
    <div className="pv7-offer-body">
      <div className="pv7-lead"><div className="pv7-lead-text">
        <div className="pv7-offer-title"><h3 id={`paid-name-${offer.id}`}>{offer.name}</h3></div>
        <p className="pv7-benefit">{copy?.benefit ?? internetOfferCopy[offer.id]?.tagline ?? offer.points[0]}</p>
      </div><img className="pv7-card-art" src={img(art.src)} alt="" width={art.w} height={art.h} loading={first ? 'eager' : 'lazy'} decoding="async"/></div>
      <div className="pv7-traits">{traits.map(t=><span key={t}>{t}</span>)}</div>
      <p className="pv7-note">申込前に確認：{offer.compare.check}</p>
      <div className="pv7-cta-block">
        {copy && <p className="pv7-cta-intro">{copy.intro}<span aria-hidden="true">{" ›"}</span></p>}
        <div className={`aff-cta-shell${ctaStyleApprovedOfferIds.has(offer.id) ? ' aff-style-approved' : ''}`}><AffiliateAdHtml html={offer.affiliateHtml}/></div>
        <p className="pv7-after">最新の料金・提供エリア・契約条件はリンク先でご確認ください。</p>
      </div>
      <details><summary>特徴・契約前の確認事項</summary><p>工事：{offer.compare.construction} ／ 利用場所：{offer.compare.usage}</p><p>{internetOfferInvite[offer.id]}</p><ul>{offer.points.map(p=><li key={p}>{p}</li>)}</ul><p>{offer.description}</p></details>
    </div>
  </article>
}
export function PaidInternetCompare({offers, heroRef, onFullDiagnosis, finished}: {offers: InternetOffer[]; heroRef: RefObject<HTMLAnchorElement|null>; onFullDiagnosis:(e:MouseEvent<HTMLAnchorElement>)=>void; finished:boolean}) {
  const [kind,setKind]=useState<PaidKind>(()=>paidInitialKind(typeof window==='undefined'?'':window.location.search))
  const [priority,setPriority]=useState<PaidPriority>('all')
  const [conditions,setConditions]=useState<OfferConditions>({})
  const [quick,setQuick]=useState<string[]|null>(null)
  const [noConstruction,setNoConstruction]=useState(false)
  const [quickDone,setQuickDone]=useState(false)
  const [showTable,setShowTable]=useState(false)
  const resultRef=useRef<HTMLHeadingElement>(null)
  const quickAnswered=useRef(-1)
  useEffect(()=>{quickAnswered.current=-1},[quick?.length])
  const visible=paidVisibleOffers(offers,kind,priority,conditions,noConstruction)
  const initialKind=useRef(kind)
  const viewSent=useRef(false)
  useEffect(()=>{ if (!viewSent.current) { viewSent.current=true; trackInternet('paid_lp_view',{line_kind:initialKind.current}) } },[]) // 初期回線のみ。フィルター操作とは別
  function selectKind(k:PaidKind){setKind(k);setNoConstruction(false);setQuickDone(false);trackInternet('inpage_nav_click',{nav_id:'list_filter',line_kind:k})}
  function answer(value:string){
    if(!quick || quick.length>=3 || quickAnswered.current===quick.length)return
    quickAnswered.current=quick.length
    const next=[...quick,value];setQuick(next)
    trackInternet('paid_quick_step',{step_number:next.length})
    if(next.length===3){
      setKind(paidQuickKind(next[0],next[1],next[2]));setNoConstruction(next[1]==='no');setPriority(next[2] as PaidPriority);setQuickDone(true);setQuick(null)
      trackInternet('paid_quick_complete')
      requestAnimationFrame(()=>{resultRef.current?.focus({preventScroll:true});resultRef.current?.scrollIntoView({block:'start'})})
    }
  }
  function chooseKind(k:PaidKind){selectKind(k);requestAnimationFrame(()=>{resultRef.current?.focus({preventScroll:true});resultRef.current?.scrollIntoView({block:'start'})})}
  function startQuick(e:MouseEvent<HTMLAnchorElement>){e.preventDefault();setQuick([]);trackInternet('paid_quick_start');requestAnimationFrame(()=>document.getElementById('paid-quick')?.scrollIntoView({block:'nearest'}))}
  const active=[kind!=='all'?kindName[kind]:'',priority!=='all'?priorities.find(p=>p.id===priority)?.name:'',conditions.carrier==='au'?'au・UQ mobile':conditions.carrier==='softbank'?'SoftBank・Y!mobile':'',conditions.region==='kyushu'?'九州':'',noConstruction?'工事なし':''].filter(Boolean)
  return <div className="paid-cro pv7">
    <section className="pv7-hero" id="paid-top" aria-labelledby="inet-title">
      <div className="pv7-hero-copy">
        <p className="pv7-eyebrow">新規契約・乗り換えをお考えの方へ</p>
        <h1 id="inet-title">ネット回線、<br/><span>わが家にぴったり！</span></h1>
        <p className="pv7-lede">料金も使い心地も、比べて選ぼう。</p>
      </div>
      <img className="pv7-hero-art" src={img('hero-v7.webp')} alt="" width="1050" height="591" decoding="async"/>
      <div className="pv7-choice-area">
        <p className="pv7-choice-title">どんなふうに使いたい？</p>
        <div className="pv7-choices" role="group" aria-label="回線の種類">{kinds.map(k=><button key={k.id} type="button" aria-pressed={kind===k.id} onClick={()=>chooseKind(k.id)}><img src={img(k.icon)} alt="" width="48" height="48"/><b>{k.name}</b><small>{k.hint}</small><span aria-hidden="true">⌄</span></button>)}</div>
        <a ref={heroRef} href="#paid-quick" className="pv7-quiz-start paid-cro-primary" role="button" onClick={startQuick}>迷ったら、無料の3問診断<span aria-hidden="true">›</span></a>
        <a href="#diagnosis" className="pv7-full-start" onClick={onFullDiagnosis}>じっくり選びたい方は8問診断<span aria-hidden="true">›</span></a>
      </div>
    </section>
    {quick!==null && <section id="paid-quick" className="pv7-quiz paid-cro-quick" aria-labelledby="paid-quick-title" aria-live="polite">
      <small>かんたん診断 {quick.length+1} / 3</small>
      <h2 id="paid-quick-title">{quickQuestions[quick.length].q}</h2>
      <div className="pv7-answers">{quickQuestions[quick.length].options.map(([v,label])=><button key={v} type="button" onClick={()=>answer(v)}>{label}</button>)}</div>
      <div className="pv7-quiz-foot"><button type="button" className="pv7-quiet" onClick={()=>setQuick(quick.length?quick.slice(0,-1):null)}>{quick.length?'戻る':'閉じる'}</button><span>登録不要。回答は保存・送信しません。</span></div>
    </section>}
    <section id="inet-services" className="inet-services pv7-offers" tabIndex={-1} aria-labelledby="inet-services-title">
      <div className="pv7-heading"><h2 id="inet-services-title" ref={resultRef} tabIndex={-1}>{finished?'そのほかの掲載サービス':<>気になる回線を見つけよう<span>！</span></>}</h2><span className="pv7-count" role="status">{visible.length}件</span></div>
      <p className="pv7-disclosure"><span className="pv7-ad">広告</span> 提携サービスを掲載。おすすめ順位ではありません。</p>
      {quickDone && <p className="paid-cro-note pv7-small">簡易診断の条件で候補を表示しています。提供可否や料金は未判定です。</p>}
      <div className="pv7-filter-row">
        <button type="button" className="pv7-quiet" aria-pressed={kind==='all'} onClick={()=>selectKind('all')}>すべての回線</button>
        <details className="pv7-filter"><summary><span>スマホ・地域・条件で絞り込む{active.length>0 && <small className="pv7-active">（{active.join('・')}）</small>}</span><span aria-hidden="true">＋</span></summary>
          <div className="pv7-fields">
            <div role="group" aria-label="重視する条件" className="pv7-priorities">{priorities.map(p=><button key={p.id} type="button" aria-pressed={priority===p.id} onClick={()=>{setPriority(p.id);trackInternet('paid_compare_filter')}}>{p.name}</button>)}</div>
            <label>携帯会社（任意）<select value={conditions.carrier??''} onChange={e=>{setConditions(c=>({...c,carrier:(e.target.value||undefined) as OfferCarrier|undefined}));trackInternet('paid_compare_filter')}}><option value="">指定なし</option><option value="au">au・UQ mobile</option><option value="softbank">SoftBank・Y!mobile</option></select></label>
            <label>地域（任意）<select value={conditions.region??''} onChange={e=>{setConditions(c=>({...c,region:(e.target.value||undefined) as OfferRegion|undefined}));trackInternet('paid_compare_filter')}}><option value="">指定なし</option><option value="kyushu">九州</option></select></label>
            <small>条件に合う案件を追加・優先表示します。料金の安い順ではありません。選択した携帯会社・地域は送信しません。</small>
            <button type="button" className="pv7-quiet" onClick={()=>{setKind('all');setPriority('all');setConditions({});setNoConstruction(false);setQuickDone(false)}}>条件をリセット</button>
          </div>
        </details>
      </div>
      <div className="pv7-cards">{visible.length ? visible.map((o,i)=><PaidCard key={o.id} offer={o} first={i===0}/>) : <p className="paid-cro-note pv7-small">現在の条件で表示できる掲載案件がありません。条件を変えるか、詳しい診断をご利用ください。</p>}</div>
      {visible.length>1 && <div className="pv7-table-wrap"><button type="button" className="pv7-quiet" aria-expanded={showTable} onClick={()=>{setShowTable(v=>!v);trackInternet('paid_compare_table')}}>{showTable?'比較表を閉じる':'サービスの違いを比較する'}</button>{showTable&&<div className="pv7-table"><table><thead><tr><th scope="col">サービス</th><th scope="col">工事・利用場所</th><th scope="col">確認事項</th></tr></thead><tbody>{visible.map(o=><tr key={o.id}><th scope="row"><a href={`#listed-${o.id}`}>{o.name}</a></th><td>{o.compare.construction}・{o.compare.usage}</td><td>{o.compare.check}</td></tr>)}</tbody></table></div>}</div>}
      <p className="pv7-footnote">イラストは回線タイプのイメージです。実際の製品ではありません。</p>
      <a className="pv7-back" href="#paid-top">回線タイプを選び直す ↑</a>
    </section>
    <section className="pv7-more" aria-labelledby="paid-more-title">
      <h2 id="paid-more-title">じっくり選びたい方へ</h2>
      <p>8つの質問で、使い方に合う回線タイプと候補を診断します。</p>
      <a href="#diagnosis" onClick={onFullDiagnosis}>8問の詳しい診断・診断結果を見る ›</a>
      <p className="pv7-small">登録不要。回答はブラウザ内で処理し、回答内容は保存・送信しません。</p>
    </section>
  </div>
}
