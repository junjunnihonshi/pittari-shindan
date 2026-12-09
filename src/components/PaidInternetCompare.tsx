import { useEffect, useRef, useState, type RefObject, type MouseEvent } from 'react'
import { AffiliateAdHtml } from './AffiliateAdHtml.tsx'
import { ctaStyleApprovedOfferIds, internetOfferInvite, internetOfferCopy } from '../data/fixedCosts/internetOfferCopy.ts'
import type { InternetOffer, OfferConditions, OfferCarrier, OfferRegion } from '../data/fixedCosts/internetOffers.ts'
import { paidInitialKind, paidQuickKind, paidVisibleOffers, type PaidKind, type PaidPriority } from '../lib/paidInternetCompare.ts'
import { trackInternet, usePaidOfferImpression } from '../lib/internetEvents.ts'

const kinds: {id: PaidKind; name: string; hint: string}[] = [
  {id:'all',name:'すべて',hint:'種類から比較'},
  {id:'fiber',name:'光回線',hint:'自宅の通信環境'},
  {id:'home-router',name:'ホームルーター',hint:'回線工事を避ける'},
  {id:'mobile-wifi',name:'モバイルWi-Fi',hint:'外出先でも利用'},
]
const priorities: {id: PaidPriority; name: string}[] = [
  {id:'all',name:'指定なし'}, {id:'cost',name:'料金条件'}, {id:'contract',name:'契約期間'}, {id:'carrier',name:'セット割'}, {id:'stability',name:'自宅の通信環境'},
]
const quickQuestions = [
  {q:'外出先でも使いたいですか？', options:[['yes','はい'],['no','自宅中心'],['unknown','未定']]},
  {q:'回線工事はできますか？', options:[['yes','できる'],['no','できない'],['unknown','わからない']]},
  {q:'何を重視しますか？', options:[['stability','自宅の通信環境'],['cost','料金条件'],['contract','契約期間'],['all','まだ決めていない']]},
]
function PaidCard({offer}: {offer: InternetOffer}) {
  const ref=useRef<HTMLElement>(null)
  usePaidOfferImpression(ref,offer.id,'list',true)
  return <article ref={ref} className="inet-card paid-cro-card" id={`listed-${offer.id}`} aria-labelledby={`paid-name-${offer.id}`} onClickCapture={(e) => {
    if ((e.target as Element).closest('.affiliate-ad a')) trackInternet('offer_click',{offer_id:offer.id,placement:'list'})
  }}>
    <div className="paid-cro-card-top"><span>{offer.compare.line}</span><span className="inet-pr">広告</span></div>
    <h3 id={`paid-name-${offer.id}`}>{offer.name}</h3>
    <p className="paid-cro-reason">{internetOfferCopy[offer.id]?.label ?? offer.points[0]}</p>
    <p className="paid-cro-check"><strong>申込前に確認：</strong>{offer.compare.check}</p>
    <p className="paid-cro-conditions">工事：{offer.compare.construction} ／ 利用場所：{offer.compare.usage}{offer.regions ? ' ／ 対象：九州の一部地域' : ''}{offer.carrierOnly ? ` ／ ${offer.labels.filter(l=>l.includes('向け')).join('・') || 'セット割の条件を確認'}` : ''}</p>
    <div className={`aff-cta-shell${ctaStyleApprovedOfferIds.has(offer.id) ? ' aff-style-approved' : ''}`}><AffiliateAdHtml html={offer.affiliateHtml}/></div>
    <p className="paid-cro-dest">最新の料金・提供エリア・契約条件はリンク先でご確認ください。</p>
    <details><summary>特徴・契約前の確認事項</summary><p>{internetOfferInvite[offer.id]}</p><ul>{offer.points.map(p=><li key={p}>{p}</li>)}</ul><p>{offer.description}</p></details>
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
  return <div className="paid-cro">
    <section className="paid-cro-hero" aria-labelledby="inet-title">
      <div className="paid-cro-wrap">
        <p className="paid-cro-eyebrow">新規契約・乗り換えをご検討中の方へ</p>
        <h1 id="inet-title">暮らしに合うネット回線を比較</h1>
        <p>光回線・工事不要の回線を、使い方や契約条件から探せます。</p>
        <div className="paid-cro-kind" role="group" aria-label="回線の種類">{kinds.map(k=><button key={k.id} type="button" aria-pressed={kind===k.id} onClick={()=>selectKind(k.id)}><strong>{k.name}</strong><small>{k.hint}</small></button>)}</div>
        <p className="paid-cro-disclosure"><span className="inet-pr">広告</span> 提携サービスの比較です。掲載順はおすすめ順位ではありません。</p>
        <a ref={heroRef} href="#inet-services" className="paid-cro-jump" onClick={()=>trackInternet('inpage_nav_click',{nav_id:'service_list'})}>条件に合う掲載サービスを見る ↓</a> <a href="#paid-quick" className="paid-cro-jump">回線選びに迷ったら3問診断 ›</a>
      </div>
    </section>
    <section id="inet-services" className="inet-services paid-cro-wrap paid-cro-list" tabIndex={-1} aria-labelledby="inet-services-title">
      <div className="paid-cro-listhead"><h2 id="inet-services-title" ref={resultRef} tabIndex={-1}>{finished?'そのほかの掲載サービス':'掲載サービス'}</h2><span role="status">{visible.length}件</span></div>
      {quickDone && <p className="paid-cro-note">簡易診断の条件で候補を表示しています。提供可否や料金は未判定です。</p>}
      <details className="paid-cro-filter"><summary>料金・契約条件・携帯会社・地域で比較する</summary>
        <div role="group" aria-label="重視する条件" className="paid-cro-priorities">{priorities.map(p=><button key={p.id} type="button" aria-pressed={priority===p.id} onClick={()=>{setPriority(p.id);trackInternet('paid_compare_filter')}}>{p.name}</button>)}</div>
        <label>携帯会社（任意）<select value={conditions.carrier??''} onChange={e=>{setConditions(c=>({...c,carrier:(e.target.value||undefined) as OfferCarrier|undefined}));trackInternet('paid_compare_filter')}}><option value="">指定なし</option><option value="au">au・UQ mobile</option><option value="softbank">SoftBank・Y!mobile</option></select></label>
        <label>地域（任意）<select value={conditions.region??''} onChange={e=>{setConditions(c=>({...c,region:(e.target.value||undefined) as OfferRegion|undefined}));trackInternet('paid_compare_filter')}}><option value="">指定なし</option><option value="kyushu">九州</option></select></label>
        <p>条件に合う案件を追加・優先表示します。料金の安い順ではありません。選択した携帯会社・地域は送信しません。</p>
        <button type="button" onClick={()=>{setKind('all');setPriority('all');setConditions({});setNoConstruction(false);setQuickDone(false)}}>条件をリセット</button>
      </details>
      <div className="paid-cro-grid">{visible.length ? visible.map(o=><PaidCard key={o.id} offer={o}/>) : <p className="paid-cro-note">現在の条件で表示できる掲載案件がありません。条件を変えるか、詳しい診断をご利用ください。</p>}</div>
      {visible.length>1 && <div className="paid-cro-filter"><button type="button" aria-expanded={showTable} onClick={()=>{setShowTable(v=>!v);trackInternet('paid_compare_table')}}>{showTable?'比較表を閉じる':'サービスの違いを比較する'}</button>{showTable&&<div className="paid-cro-table"><table><thead><tr><th scope="col">サービス</th><th scope="col">工事・利用場所</th><th scope="col">確認事項</th></tr></thead><tbody>{visible.map(o=><tr key={o.id}><th scope="row"><a href={`#listed-${o.id}`}>{o.name}</a></th><td>{o.compare.construction}・{o.compare.usage}</td><td>{o.compare.check}</td></tr>)}</tbody></table></div>}</div>}
    </section>
    <section id="paid-quick" className="paid-cro-wrap paid-cro-quick" aria-labelledby="paid-quick-title">
      <h2 id="paid-quick-title">回線の種類から迷っている方へ</h2>
      {quick===null?<><p>3つの質問で比較する回線タイプを絞り込めます。</p><button className="paid-cro-primary" type="button" onClick={()=>{setQuick([]);trackInternet('paid_quick_start')}}>3問でかんたん診断</button></>:<><p>{quick.length+1} / 3</p><h3>{quickQuestions[quick.length].q}</h3><div className="paid-cro-priorities">{quickQuestions[quick.length].options.map(([v,label])=><button key={v} type="button" onClick={()=>answer(v)}>{label}</button>)}</div><button type="button" onClick={()=>setQuick(quick.length?quick.slice(0,-1):null)}>戻る</button></>}
      <a href="#diagnosis" onClick={onFullDiagnosis}>8問の詳しい診断・診断結果を見る ›</a>
      <p className="paid-cro-note">登録不要。回答はブラウザ内で処理し、回答内容は保存・送信しません。</p>
    </section>
  </div>
}
