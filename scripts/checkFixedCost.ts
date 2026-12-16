/** 固定費診断（電気代・ネット回線）のロジック確認。npm run check から実行する */
import assert from 'node:assert/strict'
import { electricityQuestions, prefectures, type ElectricityTypeId, type FixedCostAnswers } from '../src/data/fixedCosts/electricityDiagnosis.ts'
import { electricityOffers, type ElectricityOffer } from '../src/data/fixedCosts/electricityOffers.ts'
import { internetQuestions, internetTypeIds, type InternetAnswers, type InternetDiagnosisType } from '../src/data/fixedCosts/internetDiagnosis.ts'
import { createHash } from 'node:crypto'
import { bannerCreatives, bannerOnlyOffers, bannerPlacements, bannerPrograms, type BannerPlacement } from '../src/data/banners/bannerCatalog.ts'
import fs from 'node:fs'
import { fixedCostColumnListMeta, getAllPages } from '../src/config/seo.ts'
import { getColumnBySlug } from '../src/data/columns/index.ts'
import { blockPositions, columnAdAnchors, headingPosition, parseFixedCostBody } from '../src/lib/fixedCostColumnBody.ts'
import { offerLineTypes, selectColumnBanners, selectCatalogBanners } from '../src/lib/banners.ts'
import { columnAdLineTypes } from '../src/data/fixedCostColumns/index.ts'
import { findFixedCostColumnProblems, fixedCostColumnCategories, fixedCostColumnListPath, fixedCostColumns, publishedFixedCostColumns, type FixedCostColumn } from '../src/data/fixedCostColumns/index.ts'
import { selectBanners, type BannerContext } from '../src/lib/banners.ts'
import { isOfferEligible } from '../src/engine/internetDiagnosis.ts'
import { internetOfferCopy } from '../src/data/fixedCosts/internetOfferCopy.ts'
import { internetOffers, paidLpOfferIds, paidLpOffers, type OfferConditions } from '../src/data/fixedCosts/internetOffers.ts'
import { diagnoseInternet, isOfferCompatible, selectExtraOffers, selectInternetOfferGroups } from '../src/engine/internetDiagnosis.ts'
import { diagnoseElectricity, getPriority, selectElectricityOffers } from '../src/engine/fixedCostDiagnosis.ts'

assert.equal(electricityQuestions.length, 8)
assert.equal(new Set(prefectures).size, 47)
assert.deepEqual(
  electricityQuestions.slice(1).map((q) => q.options.map((o) => o.score)),
  [[0, 1, 1, 2, 2], [0, 1, 2, 3, 4, 1], [1, 0, 1], [0, 1, 2], [2, 0, 0], [0, 0, 0, 0], [2, 0]],
)

assert.deepEqual([0, 3, 4, 7, 8, 13].map(getPriority), ['low', 'low', 'middle', 'middle', 'high', 'high'])

const base: FixedCostAnswers = {
  prefecture: '東京都',
  household: '1',
  monthlyCost: 'under-5000',
  company: 'new',
  daytime: 'rarely',
  allElectric: 'no',
  solarStorage: 'none',
  ev: 'no',
}
const run = (a: FixedCostAnswers) => diagnoseElectricity({ ...base, ...a })

assert.deepEqual(run({}), { score: 0, priority: 'low', type: 'standard', reasons: [] })
const max = run({ household: '5', monthlyCost: 'over-20000', company: 'major', daytime: 'all-day', allElectric: 'yes', ev: 'yes' })
assert.equal(max.score, 13)
assert.equal(max.reasons.length, 3)
assert.deepEqual(run({ household: '4', monthlyCost: '12000-20000', daytime: 'all-day' }).reasons, [
  '毎月の電気代が12,000円以上',
  '4人以上で暮らしている',
  '日中も電気を使う時間が長い',
])

// タイプ判定：下位の条件も同時に満たす回答で、優先順位を確認する
const low: FixedCostAnswers = { solarStorage: 'both', daytime: 'all-day' }
assert.equal(run({ ...low, allElectric: 'yes', ev: 'yes' }).type, 'night-power-heavy')
assert.equal(run({ ...low, allElectric: 'yes' }).type, 'all-electric')
assert.equal(run({ ...low, ev: 'yes' }).type, 'ev-home')
for (const solarStorage of ['solar', 'storage', 'both']) assert.equal(run({ ...low, solarStorage }).type, 'solar-storage')
assert.equal(run({ daytime: 'all-day' }).type, 'daytime-home')
assert.equal(run({ allElectric: 'unknown', daytime: 'half' }).type, 'standard')

// 登録済みの提携案件
assert.deepEqual(electricityOffers.map((o) => o.id), ['enechange', 'looop', 'octopus', 'idemitsu', 'remix'])
for (const o of electricityOffers) {
  assert.ok(!o.enabled || o.affiliateHtml !== '', `${o.id}: enabled にするには affiliateHtml が必要です`)
  for (const p of o.excludedPrefectures ?? []) assert.ok(prefectures.includes(p), `${o.id}: 都道府県名が正しくありません（${p}）`)
}

// Looopでんき（市場連動型）：日中在宅型だけ。結果カードは C0IZM、バナー4素材は OFF
{
  const looop = electricityOffers.find((o) => o.id === 'looop')!
  assert.deepEqual(looop.supportedTypes, ['daytime-home'])
  assert.equal(looop.enabled, true)
  assert.deepEqual(bannerCreatives.filter((b) => b.offerId === 'looop').map((b) => [b.id, b.organicEnabled, b.paidEnabled]), [['looop-122', false, false], ['looop-COJ6Q', false, false], ['looop-029', false, false], ['looop-042', false, false]])
  assert.deepEqual(bannerPrograms.looop, { organic: false, paid: false })
  const card = JSON.stringify(looop.card)
  for (const ng of ['基本料金0円', '必ず安く', '即日開通', '保証']) assert.ok(!card.includes(ng), `Looopでんき：禁止表現 ${ng}`)
  assert.ok(looop.card?.caution?.includes('高くなる場合があります'), 'Looopでんき：注意書き')
}

// 登録済みの案件をすべて公開したと仮定したときの、タイプ・地域ごとの表示（URL は確認用で、画面には出ない）
const published = electricityOffers.map((o) => ({ ...o, enabled: true, affiliateHtml: '#test' }))
const select = (offers: ElectricityOffer[], prefecture: string, type: ElectricityTypeId) => {
  const { direct, comparison } = selectElectricityOffers(offers, prefecture, type)
  return { direct: direct.map((o) => o.id), comparison: comparison?.id }
}
const expected: Record<ElectricityTypeId, { tokyo: string[]; okinawa: string[] }> = {
  standard: { tokyo: ['octopus', 'remix'], okinawa: [] },
  'daytime-home': { tokyo: ['looop', 'octopus'], okinawa: ['looop'] },
  'all-electric': { tokyo: ['octopus', 'idemitsu'], okinawa: [] },
  'night-power-heavy': { tokyo: ['octopus', 'idemitsu'], okinawa: [] },
  'ev-home': { tokyo: ['octopus', 'idemitsu'], okinawa: [] },
  'solar-storage': { tokyo: [], okinawa: [] },
}
const none = { direct: [], comparison: undefined }
for (const [type, { tokyo, okinawa }] of Object.entries(expected) as [ElectricityTypeId, { tokyo: string[]; okinawa: string[] }][]) {
  assert.deepEqual(select(published, '東京都', type), { direct: tokyo, comparison: 'enechange' })
  assert.deepEqual(select(published, '沖縄県', type), { direct: okinawa, comparison: 'enechange' })
  // enabled と affiliateHtml の両方がそろうまで表示しない
  assert.deepEqual(select(published.map((o) => ({ ...o, enabled: false })), '東京都', type), none)
  assert.deepEqual(select(published.map((o) => ({ ...o, affiliateHtml: '' })), '東京都', type), none)
}

// 件数の上限：direct は最大2件、comparison は別枠で最大1件（それぞれ priority の高い順）
const base2 = { ...published[0], supportedTypes: ['standard'] as ElectricityTypeId[] }
assert.deepEqual(
  select(
    [
      { ...base2, id: 'd1', kind: 'direct', priority: 1 },
      { ...base2, id: 'd3', kind: 'direct', priority: 3 },
      { ...base2, id: 'c8', kind: 'comparison', priority: 8 },
      { ...base2, id: 'd2', kind: 'direct', priority: 2 },
      { ...base2, id: 'c9', kind: 'comparison', priority: 9 },
    ],
    '東京都',
    'standard',
  ),
  { direct: ['d3', 'd2'], comparison: 'c9' },
)

console.log('固定費診断（電気代）のロジック確認: OK')

// ---------- ネット回線診断 ----------
assert.equal(internetQuestions.length, 8)
// 配点（タイプの並びは internetTypeIds の順）
assert.deepEqual(
  internetQuestions.map((q) => q.options.map((o) => internetTypeIds.map((t) => o.scores[t] ?? 0).join())),
  [
    ['2,1,1,0,0', '1,2,2,1,1'],
    ['3,3,3,0,0', '0,0,0,4,4', '1,1,1,2,2'],
    ['0,0,2,1,2', '0,2,1,1,1', '2,2,0,0,0', '3,2,0,0,0'],
    ['0,0,2,2,2', '1,2,0,1,0', '2,2,0,1,0', '4,1,0,0,0'],
    ['3,1,0,-1,-2', '0,0,0,0,0'],
    ['0,0,0,0,5', '0,1,0,1,0'],
    ['0,0,0,3,3', '0,0,1,1,1', '1,1,1,0,0'],
    ['4,1,0,0,0', '0,1,4,0,1', '0,0,0,4,3', '0,4,1,1,0'],
  ],
)

const internet = (...values: string[]) =>
  diagnoseInternet(Object.fromEntries(internetQuestions.map((q, i) => [q.id, values[i]])) as InternetAnswers)

const speed = internet('house', 'yes', '3-4', 'heavy', 'often', 'no', 'none', 'speed')
assert.equal(speed.type, 'speed-fiber')
assert.equal(speed.score, 19)
assert.equal(internet('apartment', 'yes', '2', 'video', 'rarely', 'no', 'none', 'balance').type, 'balanced-fiber')
assert.equal(internet('apartment', 'yes', '1', 'web', 'rarely', 'no', 'none', 'cost').type, 'cost-fiber')
assert.equal(internet('apartment', 'no', '2', 'video', 'rarely', 'no', '3months', 'easy').type, 'home-router')
const mobile = internet('apartment', 'no', '1', 'web', 'rarely', 'yes', '3months', 'easy')
assert.equal(mobile.type, 'mobile-wifi')
assert.deepEqual(mobile.reasons, ['回線工事をしない条件を選んでいる', '自宅の外でも利用したい', '近いうちに引越しを予定している'])
assert.ok(internetTypeIds.indexOf(internet('house', 'no', '5', 'heavy', 'often', 'no', 'none', 'speed').type) >= 3)

// 全回答パターン：工事できないときは光回線にならず、理由は必ず1〜3件。5タイプとも結果になり得る
const reached = new Set<InternetDiagnosisType>()
let patterns = 0
const visit = (values: string[]) => {
  const q = internetQuestions[values.length]
  if (q) return q.options.forEach((o) => visit([...values, o.id]))
  const { type, reasons } = internet(...values)
  patterns++
  reached.add(type)
  assert.ok(reasons.length >= 1 && reasons.length <= 3)
  if (values[1] === 'no') {
    assert.ok(type === 'home-router' || type === 'mobile-wifi')
    assert.equal(reasons[0], '回線工事をしない条件を選んでいる')
  }
}
visit([])
assert.equal(patterns, 4608)
assert.equal(reached.size, internetTypeIds.length)

// 提携案件：登録内容。A8.net の広告コード（a8mat、計測用画像のサーバー、リンク文字列）が発行されたままか確認する
const a8 = (mat: string, server: string, text: string, sep = '\n') =>
  `<a href="https://px.a8.net/svt/ejp?a8mat=${mat}" rel="nofollow">${text}</a>${sep}<img border="0" width="1" height="1" src="https://${server}.a8.net/0.gif?a8mat=${mat}" alt="">`
const a8Codes: [id: string, a8mat: string, server: string, text: string, sep?: string][] = [
  ['biglobe', '4BIGAZ+1SBLE+B4+2NC53M', 'www17', '【公式】BIGLOBE光　高速・高品質な光回線'],
  ['gmo-hikari', '4BIGAZ+1ELV76+50+6M7QUQ', 'www12', 'シンプルに安い速いGMOとくとくBB光！高性能なWi-Fiルーターレンタル無料！'],
  ['gmo-wimax', '4BIGAZ+1KK78Y+50+3H4VXE', 'www17', 'おトクなインターネットは【GMOとくとくBB】'],
  ['softbank-air', '4BIGAZ+28YZ1U+3NMM+HY06A', 'www15', 'SoftBank Air キャンペーン'],
  ['au-hikari', '4BIH3G+51L8AA+348K+3H3676', 'www19', '★★★キャッシュバック還元が早いauひかりサイトはここ！★★★'],
  ['nifty', '4BIH3G+AWY41E+348K+25GX8I', 'www17', 'nifty光申込で高額キャッシュバック！'],
  ['bbiq', '4BIH3G+D15LGY+348K+2Z68LU', 'www19', 'BBIQに新規申込すると現金キャッシュバック30,000円'],
  ['softbank-hikari', '4BIH3G+1Y965U+3NMM+61Z82', 'www12', '【最短1ヵ月キャッシュバック！】SoftBank光キャンペーン'],
  ['mec', '4BIH3G+3ITCMQ+7JY+2NCKJ6', 'www10', '【BB.excite光 MEC】初期・工事費無料のインターネット光回線光回線（IPv6 IPoE）'],
  ['otegaru', '4BIH3G+2Z61O2+4SHG+5YJRM', 'www16', '複雑な条件なし！契約期間しばりなし光回線【おてがる光】'],
  ['biglobe-wimax', '4BIH3G+18NJ5E+B4+2BKM6Q', 'www10', 'WiMAX +5GをはじめるならBIGLOBE'],
  ['monster-mobile', '4BIH3G+4KX3CI+348K+3YW8WI', 'www16', 'モンスターモバイル'],
  ['freemax', '4BIH3G+4OHOZ6+3MKA+NTJWY', 'www19', 'データ容量制限なし！FreeMax+5G'],
  // 2026-12-10 追加（素材 dti-hikari-002・commufa-002・fon-hikari-002。コミュファ光はリンクと計測用画像の間が空行のまま）
  ['dti-hikari', '4BIML9+FHAIA+1QFI+356XJ6', 'www15', '最低利用期間も違約金もないお得なインターネット回線は「DTI 光」'],
  ['commufa', '4BIND2+8IM9BM+3SPO+BQPZ82', 'www14', '超高速インターネットが1年間ずっと月額980円〜！【コミュファ光】', '\n\n'],
  ['fon-hikari', '4BIND2+AJUKQA+548I+5Z6WY', 'www17', '下り最大2Gbpsの超高速光回線【Fon光】'],
]
assert.deepEqual(internetOffers.map((o) => o.id), ['nuro', ...a8Codes.map(([id]) => id)])
for (const o of internetOffers) {
  assert.ok(!o.enabled || o.affiliateHtml !== '', `${o.id}: enabled にするには affiliateHtml が必要です`)
  const code = a8Codes.find(([id]) => id === o.id)
  assert.equal(o.affiliateHtml, code ? a8(code[1], code[2], code[3], code[4]) : '', `${o.id}: A8.net の広告コードが、確認用に登録したコードと一致しません`)
}
assert.deepEqual(internetOffers.filter((o) => o.enabled).map((o) => o.id), a8Codes.map(([id]) => id))
// 計測用画像（a8mat）は案件ごとに別のもの
assert.equal(new Set(a8Codes.map(([, mat]) => mat)).size, a8Codes.length)
// 電気：有効なのはエネチェンジ（比較）とリミックスでんき（リンク文字列の先頭のタブも発行されたまま）
assert.deepEqual(electricityOffers.filter((o) => o.enabled).map((o) => o.id), ['enechange', 'looop', 'remix'])
assert.equal(electricityOffers.find((o) => o.id === 'looop')!.affiliateHtml, "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BGXIO+3NKTGY+4H9U+C0IZM\" rel=\"nofollow\">【Looopでんき】30分ごとに電源料金単価が変わる！</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www10.a8.net/0.gif?a8mat=4BGXIO+3NKTGY+4H9U+C0IZM\" alt=\"\">")
assert.equal(
  electricityOffers.find((o) => o.id === 'remix')!.affiliateHtml,
  a8('4BGXIO+6F07HU+4KIS+BWVTE', 'www19', '\t全世帯対象！毎月の電気代をおトクに！【リミックスでんき】'),
)
for (const type of Object.keys(expected) as ElectricityTypeId[]) {
  assert.deepEqual(select(electricityOffers, '東京都', type), { direct: type === 'standard' ? ['remix'] : type === 'daytime-home' ? ['looop'] : [], comparison: 'enechange' })
  assert.deepEqual(select(electricityOffers, '沖縄県', type), { direct: type === 'daytime-home' ? ['looop'] : [], comparison: 'enechange' })
}

// 結果に出す案件：全4,608パターン × 任意条件（携帯会社・地域）で確認する
const conditionsList: OfferConditions[] = [
  {},
  { carrier: 'au' },
  { carrier: 'softbank' },
  { region: 'kyushu' },
  { carrier: 'au', region: 'kyushu' },
  { carrier: 'softbank', region: 'kyushu' },
]
const fiberTypes: InternetDiagnosisType[] = ['speed-fiber', 'balanced-fiber', 'cost-fiber']
const shownCount = [0, 0, 0]
const perOffer = new Map<string, [plain: number, withConditions: number]>(a8Codes.map(([id]) => [id, [0, 0]]))
let checked = 0
const extraCount = [0, 0]
const walkOffers = (values: string[]) => {
  const q = internetQuestions[values.length]
  if (q) {
    for (const o of q.options) walkOffers([...values, o.id])
    return
  }
  const answers = Object.fromEntries(internetQuestions.map((qq, i) => [qq.id, values[i]])) as InternetAnswers
  const { type } = diagnoseInternet(answers)
  for (const [ci, conditions] of conditionsList.entries()) {
    const at = `${values.join()} ${JSON.stringify(conditions)}`
    const { matched, alternatives } = selectInternetOfferGroups(internetOffers, type, answers, conditions)
    const shown = [...matched, ...alternatives]
    const ids = shown.map((o) => o.id)
    // その他の比較候補：結果カードと重ならない別枠。診断タイプ・回答・条件に合うものだけ。広告専用ページでは出さない
    const extras = selectExtraOffers(internetOffers, type, answers, conditions)
    for (const o of extras) {
      assert.ok(o.extraCandidate && o.supportedTypes.includes(type) && !ids.includes(o.id) && !paidLpOfferIds.includes(o.id), `${o.id} ${at}`)
      if (answers.construction === 'no') assert.ok(!o.requiresConstruction, at)
      if (answers.outside === 'yes') assert.ok(o.portable, at)
    }
    assert.ok(!selectExtraOffers(paidLpOffers, type, answers, conditions).length, at)
    extraCount[ci === 0 ? 0 : 1] += extras.length
    // その他の比較候補（FreeMax+5G・コミュファ光・Fon光）の追加で、結果カード（案件・順番）は変わらない
    const withoutExtras = selectInternetOfferGroups(internetOffers.filter((o) => !o.extraCandidate), type, answers, conditions)
    assert.deepEqual(ids, [...withoutExtras.matched, ...withoutExtras.alternatives].map((o) => o.id), `その他の比較候補で結果が変わる ${at}`)
    for (const id of ['commufa', 'fon-hikari']) assert.ok(!ids.includes(id), `${id}: 地域不明で結果カード ${at}`)
    if (fiberTypes.includes(type) && answers.construction !== 'no' && answers.outside !== 'yes') assert.ok(extras.some((o) => o.id === 'commufa'), `コミュファ光が比較候補にない ${at}`)
    checked++
    assert.ok(shown.length >= 1 && shown.length <= 2, at)
    if (ci === 0) shownCount[shown.length]++
    assert.equal(new Set(ids).size, ids.length, at)
    for (const o of shown) {
      perOffer.get(o.id)![ci === 0 ? 0 : 1]++
      assert.ok(o.enabled && o.affiliateHtml !== '', o.id)
      assert.ok(isOfferCompatible(o, answers), `${o.id} ${at}`)
      if (answers.construction === 'no') assert.ok(!o.requiresConstruction, at)
      if (answers.outside === 'yes') assert.ok(o.portable, at)
      // セット割・提供地域の条件が合わない案件は出さない
      if (o.carrierOnly) assert.ok(conditions.carrier && o.setCarriers?.includes(conditions.carrier), `${o.id} ${at}`)
      if (o.regions) assert.ok(conditions.region && o.regions.includes(conditions.region), `${o.id} ${at}`)
    }
    // 診断タイプ向けの案件は「候補」、それ以外は必ず比較候補として扱う
    for (const o of matched) assert.ok(o.supportedTypes.includes(type), at)
    for (const o of alternatives) assert.ok(!o.supportedTypes.includes(type), at)
    // 外でも使いたい人には光回線を出さないため、光回線向けの振り分けは自宅だけで使う人が対象
    const fiber = fiberTypes.includes(type) && answers.outside !== 'yes'
    if (ci === 0 && fiber && type === 'balanced-fiber') assert.equal(ids[0], 'biglobe', at)
    if (ci === 0 && fiber && type === 'cost-fiber') for (const id of ids) assert.ok(['gmo-hikari', 'otegaru', 'mec', 'dti-hikari'].includes(id), at)
    if (fiber && conditions.carrier === 'au') assert.ok(shown.some((o) => o.setCarriers?.includes('au')), at)
    if (fiber && conditions.carrier === 'softbank') assert.ok(ids.includes('softbank-hikari'), at)
    if (fiber && conditions.region === 'kyushu' && !conditions.carrier) assert.ok(ids.includes('bbiq'), at)
    if (type === 'mobile-wifi' && answers.usage === 'web') assert.equal(ids[0], 'monster-mobile', at)
  }
}
walkOffers([])
assert.equal(shownCount[0], 0)
assert.equal(checked, patterns * conditionsList.length)
// 追加した案件を含め、すべての有効な案件が結果に表示されうる
// FreeMax+5G（extraCandidate）は結果カードの選定に使わず、「その他の比較候補」として別に表示する
console.log(`その他の比較候補（FreeMax+5G）: 条件なしで ${extraCount[0]}通り / 任意条件ありで ${extraCount[1]}通り`)
assert.ok(extraCount[0] > 0)
for (const [id, [plain, withConditions]] of perOffer) assert.ok(internetOffers.find((o) => o.id === id)!.extraCandidate ? plain + withConditions === 0 : plain + withConditions > 0, `${id}: 結果カードの表示パターン`)

console.log(
  `固定費診断（ネット回線）のロジック確認: OK（回答パターン${patterns}通り×任意条件${conditionsList.length}通り、条件なしで案件1件 ${shownCount[1]}通り・2件 ${shownCount[2]}通り）`,
)
console.log(`案件別の表示パターン数（条件なし / 任意条件あり）: ${[...perOffer].map(([id, [a, b]]) => `${id} ${a}/${b}`).join(', ')}`)

// 有料広告専用ページ（/lp/internet/）：許可リストの10案件だけ。リスティング広告NGの案件は、どの回答・条件でも出さない
assert.deepEqual([...paidLpOfferIds].sort(), a8Codes.map(([id]) => id).filter((id) => !['gmo-hikari', 'gmo-wimax', 'freemax', 'dti-hikari', 'commufa', 'fon-hikari'].includes(id)).sort())
assert.equal(bannerPrograms.freemax.paid, false)
assert.deepEqual(paidLpOffers.map((o) => o.id).sort(), [...paidLpOfferIds].sort())
const paidShown = [0, 0, 0]
const paidReach = new Set<string>()
const walkPaid = (values: string[]) => {
  const q = internetQuestions[values.length]
  if (q) {
    for (const o of q.options) walkPaid([...values, o.id])
    return
  }
  const answers = Object.fromEntries(internetQuestions.map((qq, i) => [qq.id, values[i]])) as InternetAnswers
  const { type } = diagnoseInternet(answers)
  for (const [ci, conditions] of conditionsList.entries()) {
    const { matched, alternatives } = selectInternetOfferGroups(paidLpOffers, type, answers, conditions)
    const shown = [...matched, ...alternatives]
    assert.ok(shown.length >= 1 && shown.length <= 2, values.join())
    if (ci === 0) paidShown[shown.length]++
    for (const o of shown) {
      assert.ok(paidLpOfferIds.includes(o.id) && !o.id.startsWith('gmo-'), o.id)
      assert.ok(isOfferCompatible(o, answers), o.id)
      paidReach.add(o.id)
    }
  }
}
walkPaid([])
assert.equal(paidReach.size, paidLpOfferIds.length)
console.log(`有料広告専用ページ: OK（案件${paidLpOfferIds.length}件、条件なしで1件 ${paidShown[1]}通り・2件 ${paidShown[2]}通り、NG案件の表示 0）`)

// 案件カードの文言：すべての案件にあり、順位・「公式」・未確認の料金や特典などの表現を含まない
for (const o of internetOffers) {
  const copy = internetOfferCopy[o.id]
  assert.ok(copy, `${o.id}: 案件カードの文言がありません`)
  for (const text of Object.values(copy)) assert.doesNotMatch(text, /公式|No.?1|一番|最安|人気|限定|おすすめ|円|割引|無料|キャッシュバック|速い|最大/, `${o.id}: ${text}`)
}
assert.deepEqual(Object.keys(internetOfferCopy).sort(), internetOffers.map((o) => o.id).sort())
console.log('ネット回線の案件カード文言: OK')

// バナー広告：素材データ（転記した広告コードの形式・ハッシュ・既存案件との一致）と、表示する枠の選び方
/** 資料（banner-catalog.json）に記録された、転記した広告コードの SHA-256 */
const bannerSha: Record<string, string> = {
  'biglobe-hikari-006': 'd8e8fc3e047a7ed386f740fad256354de92e87ef527d73985f37e67b2fdabfea',
  'biglobe-hikari-018': 'e07057fa489a22f8d8cd539f25293aa353672415a1f03ddd399fb21ac80d760c',
  'biglobe-wimax-024': '98544e6f255480892fce79702478a91334833c6d964b0021608912f67e56899e',
  'biglobe-wimax-074': '7cc495094c2024c2aa91240d71232968ff4335cd857cf65d593a8774cb3c39a2',
  'au-next-004': '99b7a83c58f8551d2b48ed0bcbf618b646958a72e91e10b14e0f30a3b86f0106',
  'au-next-006': 'def046c812ec2e93ce48a28b49fbdc80491657af99052972a774c7c831051201',
  'otegaru-hikari-006': 'b6384e125520ec5e7bc88fc518ed956d40d2ed2a70488b46f79f1a05d74452f0',
  'softbank-air-008': 'daf56b3c2acd87a354f909ede53bce386d940d5eeafc98eb64e839b7436b52c7',
  'gmo-hikari-032': '3ecabe3d5419287efa870f6edf48e79405910e9ba864265804f5d2769c4449e6',
  'gmo-wimax-192': '05dee09471c4d096206ed24df63626c169bc7151380a583d50dc716d851a33db',
  'freemax-008': 'c6d91285aacdb882297ff7e9c8739c9fc811762828c4db183e7564912f93093a',
  'freemax-004': '492109fde1587e29ec208632501e0488b99edc82c2c5555c8f035e841fbc6657',
  'freemax-007': '7dff79c8d14d84ded69cebca47ef1ff937d04659f6e78b18e69a696a611237a5',
  'biglobe-hikari-004': 'b2b0346c1c488f70bf399f3bb53a69a75dc56fef1260e713c091e03899ce0077',
  'softbank-air-004': 'c4dc119bbca5bc135acbcff8cbce29390f01dbc3c422edad34305834cc3dfffb',
  'enechange-006': '7cc75770ec7b1dbc21200abaf54b531c47171254586913652aa5a9e1e2583be1',
  'enechange-015': '9a6a21b92e257d817f66f87fc5d4bf14fa02a79eca12a3891a242eb7cd087f2e',
  'enechange-019': '1f5d6976767eef733a6dedbe07372caaa73f853193e17586f10047fbb9284608',
  'enechange-016': 'c1387ac96065922d510287dfb9fdd3978b32460abac7aafad8cf8c2c80d50a58',
  'softbank-air-009': 'f12755fea2fe14a0be8b7b65d7a24e9fdada45109f916d34ee0a63034efb6db8',
  // 2026-12-10 の新規5案件・18素材（affiliate-batch.json の sha256）
  'dti-hikari-007': '55f661d7105fcab192fcf7346b5177fde42c80d2b556c10e604c2c5c537d7114',
  'dti-hikari-002': '1dbdae5348208f8afa81ffae6c6ce4eba19193ae99a3997c45d140cd94af21de',
  'dti-hikari-008': 'fb38907fade7ca7330a35decc72a67f4a25a1e5f44de20a95a84c30893cb179b',
  'dti-hikari-004': '86c9f9e4e51099986960d345bab27f95702fca3fa5ae40cdb9ba4066494e90e1',
  'zoot-native-012': 'd07efbc727679697e80e1a3ed332e31332b3627527639a8a73de7c93a4f5eae2',
  'zoot-native-009': '026532ac76d0223e4311853778adc1e5569ae04d646c758d734b78a9b57a858c',
  'zoot-native-003': 'cd880a7cdb81414cbd9abfff72068983c9297dc5d53fb5c76e821262ba0c2532',
  'zoot-native-010': '23d37c0ab2f538d0e614e0c844241cc680bea7f16ec24c82142b67e7ef71184c',
  'commufa-008': '5d9deb26c80e7dd7da7c77bd983c066c582f20d6c4351aaf6f36a0a6165d90cc',
  'commufa-002': '0ff7496c2069c6cad017024f207eaf7b3e54c6ac893844390394966f8883043b',
  'commufa-009': 'dca8fd8b79b73fe48b0c612d1e247969eb78b17dea89bc68d9bbd72f9034c3b0',
  'commufa-007': '4831a9d8d81c0b1dab1873effd31b6412ee6e4d76660aa89922ef8d36867b3a0',
  'fon-hikari-009': '878a12510264842802f48df2dccdb8929829a2b0330e8eb6c3223dad015cd643',
  'fon-hikari-002': '2620f89856ed9a91dd033ee4f925eaa6b68b21a4aa7d2559605975e7e613a7c6',
  'fon-hikari-003': '164c17ee255b02ea6ae681f446ff8d05e871ea4c53eeef328b0c0a9e341726ae',
  'biglobe-aun-006': '8abcf1fda9677f12d74253f7c09ca270e34f3dccdd7c0e4a1269cb86ea651819',
  'biglobe-aun-004': '77161a6827d438944f25582db5c19f2b1d4e025682d0d06a959fe1270543d035',
  'biglobe-aun-007': '7ed8d6bdb3b2659d0c1366d51dc9f229662cca439d3c3aaea3a4a6a244f2cfd4',
  'looop-122': '8fe5674252f360d4d8e2f2e779992afe2842a9e3532dfa922c4b98d712888470',
  'looop-COJ6Q': '185efa039a6ca5bb08a50e413337c1062d466ca097c915bb39b9ce8d23ec2cff',
  'looop-029': '2b8da3c4f005951211e051df2e9fb4e3934828c5587a2806ad743494f9ce86c2',
  'looop-042': 'e3460a5f0c3301eb9b331451c2af1d95eeae228f536406379ecd15b65106cf0b',
}
assert.deepEqual(bannerCreatives.map((b) => b.id).sort(), Object.keys(bannerSha).sort())
const a8matPrefix = (html: string) => html.match(/a8mat=([0-9A-Z]+\+[0-9A-Z]+\+[0-9A-Z]+)\+/)?.[1]
for (const b of bannerCreatives) {
  assert.equal(createHash('sha256').update(b.html).digest('hex'), bannerSha[b.id], `${b.id}: 広告コードが転記したものと一致しません`)
  if (b.kind === 'text') {
    // テキスト広告：リンク文字列と計測用画像だけ（寸法なし）。案件カードで使う素材は案件の広告コードと同一
    const t = b.html.match(/^<a href="https:\/\/px\.a8\.net\/svt\/ejp\?a8mat=([0-9A-Z+]+)" rel="nofollow">[^<]+<\/a>\n\n?<img border="0" width="1" height="1" src="https:\/\/www\d+\.a8\.net\/0\.gif\?a8mat=([0-9A-Z+]+)" alt="">$/)
    assert.ok(t && t[1] === t[2] && b.width === 0 && b.height === 0, `${b.id}: A8.net のテキスト広告コードの形式ではありません`)
    const card = internetOffers.find((o) => o.id === b.offerId)
    if (b.organicEnabled && !b.columnSlugs) assert.equal(card?.affiliateHtml, b.html, `${b.id}: 案件カードの広告コードと一致しません`)
  } else {
    const m = b.html.match(
      /^<a href="https:\/\/px\.a8\.net\/svt\/ejp\?a8mat=([0-9A-Z+]+)" rel="nofollow">\n<img border="0" width="(\d+)" height="(\d+)" alt="" src="https:\/\/www\d+\.a8\.net\/svt\/bgt\?aid=\d+&wid=001&eno=01&mid=(s\d{14})(\d{3})000&mc=1"><\/a>\n<img border="0" width="1" height="1" src="https:\/\/www\d+\.a8\.net\/0\.gif\?a8mat=([0-9A-Z+]+)" alt="">$/,
    )
    assert.ok(m, `${b.id}: A8.net のバナー広告コードの形式ではありません`)
    const [, mat, w, h, programId, materialId, pixelMat] = m
    assert.equal(mat, pixelMat, `${b.id}: リンクと計測用画像の a8mat が違います`)
    assert.deepEqual([Number(w), Number(h), programId, materialId], [b.width, b.height, b.programId, b.materialId], b.id)
  }
  // 素材ID：バナーは mid の3桁、テキスト（mid なし）は a8mat の素材コード（Looopでんき COJ6Q）
  assert.ok(b.id.endsWith(`-${b.materialId}`) && (/^\d{3}$/.test(b.materialId) || (b.kind === 'text' && b.html.includes(`+${b.materialId}"`))), b.id)
  // 既存の案件（承認済みのテキスト広告）と同じプログラム：a8mat の先頭3つが一致する
  // 案件はカテゴリごとの既存データから探す（電気代は electricityOffers）。広告カタログだけの案件（bannerOnlyOffers）は同じ案件の素材どうしで一致する
  const offer = (b.category === 'electricity' ? electricityOffers : internetOffers).find((o) => o.id === b.offerId)
  if (bannerOnlyOffers[b.offerId]) {
    assert.ok(!offer, `${b.id}: 広告カタログだけの案件が診断の案件にもあります`)
    assert.ok(bannerCreatives.filter((x) => x.offerId === b.offerId).every((x) => a8matPrefix(x.html) === a8matPrefix(b.html)), `${b.id}: 案件 ${b.offerId} とプログラムが一致しません`)
  } else assert.ok(offer && a8matPrefix(offer.affiliateHtml) === a8matPrefix(b.html), `${b.id}: 既存の案件 ${b.offerId} とプログラムが一致しません`)
  // a8mat（計測用画像）は素材ごとに別のもの
  assert.equal(bannerCreatives.filter((x) => x.html.match(/a8mat=([0-9A-Z+]+)"/)?.[1] === b.html.match(/a8mat=([0-9A-Z+]+)"/)?.[1]).length, 1, `${b.id}: a8mat の重複`)
  // 有料流入専用ページ：GMO の2案件は不可。有効にできるのは許可リストの案件だけ
  if (b.paidEnabled) assert.ok(paidLpOfferIds.includes(b.offerId) && !b.offerId.startsWith('gmo-'), b.id)
  if (!b.organicEnabled || !b.paidEnabled) assert.ok(b.organicEnabled || b.holdReason, `${b.id}: 無効の理由を記録してください`)
}
assert.equal(new Set(bannerCreatives.map((b) => b.id)).size, bannerCreatives.length)
for (const id of ['gmo-hikari', 'gmo-wimax']) assert.equal(bannerPrograms[id].paid, false)
// エネチェンジ（電気代）：素材・案件・テキスト広告を有効化。電気代の自然検索だけで、ネット回線・広告専用ページには出さない
{
  const ene = bannerCreatives.filter((b) => b.offerId === 'enechange')
  assert.equal(ene.length, 4)
  assert.ok(ene.every((b) => b.category === 'electricity' && b.organicEnabled && !b.paidEnabled && !b.holdReason))
  assert.deepEqual(bannerPrograms.enechange, { organic: true, paid: false })
  const text = electricityOffers.find((o) => o.id === 'enechange')!
  assert.equal(createHash('sha256').update(text.affiliateHtml).digest('hex'), '18e4509818aede7f3a42b54566671e96c2cfe6bc081282e7ff7d16c520518382')
  assert.equal(text.enabled, true)
  for (const phase of ['entry', 'result'] as const) {
    // 有料流入ページ：出さない
    assert.equal(Object.keys(selectBanners({ category: 'electricity', page: 'paid', phase, sideGutter: 400, contentWidth: 900, mobile: false })).length, 0, '有料流入ページにエネチェンジ')
    // 自然検索：エネチェンジだけ。結果に同じ案件があるときは出さない（重複排除）
    for (const mobile of [false, true]) {
      const sel = selectBanners({ category: 'electricity', page: 'organic', phase, sideGutter: 0, contentWidth: mobile ? 343 : 900, mobile })
      assert.ok(Object.values(sel).every((b) => b?.offerId === 'enechange' && b.category === 'electricity'))
      if (phase === 'result') assert.equal(Object.keys(selectBanners({ category: 'electricity', page: 'organic', phase, sideGutter: 0, contentWidth: 900, mobile, excludeOfferIds: ['enechange'] })).length, 0)
    }
  }
  // ネット回線の選び方・コラムの選び方には電気代の素材が入らない
  assert.ok(Object.values(selectBanners({ category: 'internet', page: 'organic', phase: 'result', sideGutter: 600, contentWidth: 900, mobile: false })).every((b) => b?.category === 'internet'))
  // 新しい枠（診断開始前・電気代コラム）は、追加掲載条件・掲載URL登録の確認まで無効。ネット回線の同じ枠は従来どおり
  for (const mobile of [false, true]) {
    assert.equal(selectBanners({ category: 'electricity', page: 'organic', phase: 'entry', sideGutter: 0, contentWidth: mobile ? 343 : 900, mobile }).entry_inline, undefined, '電気代の診断開始前の枠が有効')
    assert.equal(Object.keys(selectColumnBanners({ sideGutter: 600, contentWidth: mobile ? 343 : 724, mobile, lineTypes: 'all', category: 'electricity' })).length, 0, '電気代コラムの枠が有効')
    assert.ok(selectBanners({ category: 'internet', page: 'organic', phase: 'entry', sideGutter: 0, contentWidth: mobile ? 343 : 900, mobile }).entry_inline?.category === 'internet', 'ネット回線の診断開始前の枠が変わった')
  }
  // 電気代コラムにネット回線の広告は出さない／ネット回線コラムに電気代の広告は出さない
  assert.ok(Object.values(selectColumnBanners({ sideGutter: 600, contentWidth: 724, mobile: false, lineTypes: 'all' })).every((b) => b?.category === 'internet'))
  console.log('エネチェンジ（電気代）: OK（素材4件・テキスト広告1件を原文のまま有効化。電気代の自然検索だけ、広告専用・ネット回線には出さない）')
}

// 表示する枠：画面幅・ページ・診断の段階ごと
const bannerLayouts = [
  { name: '320', sideGutter: 16, contentWidth: 288, mobile: true },
  { name: '390', sideGutter: 16, contentWidth: 358, mobile: true },
  { name: '768', sideGutter: 24, contentWidth: 720, mobile: false },
  { name: '1024', sideGutter: 24, contentWidth: 976, mobile: false },
  { name: '1280', sideGutter: 224, contentWidth: 832, mobile: false },
  { name: '1366', sideGutter: 267, contentWidth: 832, mobile: false },
  { name: '1440', sideGutter: 284, contentWidth: 872, mobile: false },
  { name: '1600', sideGutter: 344, contentWidth: 912, mobile: false },
  { name: '1920', sideGutter: 444, contentWidth: 952, mobile: false },
]
const bannerSummary: string[] = []
for (const page of ['organic', 'paid'] as const) {
  for (const layout of bannerLayouts) {
    for (const phase of ['entry', 'result'] as const) {
      const ctx: BannerContext = { category: 'internet', page, phase, ...layout, allowOfferIds: page === 'paid' ? paidLpOfferIds : undefined }
      const sel = selectBanners(ctx)
      const placed = Object.entries(sel) as [BannerPlacement, (typeof bannerCreatives)[number]][]
      assert.ok(placed.length <= (layout.mobile ? 3 : 10))
      assert.equal(new Set(placed.map(([, c]) => c.offerId)).size, placed.length, '同じ案件のバナーが重複しています')
      for (const [placement, c] of placed) {
        assert.ok(page === 'paid' ? c.paidEnabled && paidLpOfferIds.includes(c.offerId) : c.organicEnabled, c.id)
        // 診断ページ：テキスト広告・記事を指定した素材（ZOOT NATIVE など）・広告カタログだけの案件は出さない
        assert.ok(!c.kind && !c.columnSlugs && !bannerOnlyOffers[c.offerId], `${c.id}: 診断ページに出さない素材`)
        if (placement.startsWith('side')) assert.ok(!layout.mobile && layout.sideGutter >= c.width + 16, `${c.id} ${layout.name}`)
        else assert.ok(layout.contentWidth >= c.width, `${c.id} ${layout.name}`)
        if (layout.mobile) assert.ok(c.width <= layout.contentWidth && ['result_bottom', 'entry_inline', 'body_inline', 'body_inline_2'].includes(placement), `${c.id} ${layout.name}`)
        if (placement === 'result_bottom_2') assert.ok(!layout.mobile && sel.result_bottom?.width === 300 && layout.contentWidth >= 624, `${c.id} ${layout.name}`)
        if (placement === 'entry_inline') assert.ok(phase === 'entry' && !sel.side_left && !sel.side_right, `${c.id} ${layout.name}`)
      }
      if (page === 'paid') assert.equal(placed.length, 0, '有料流入専用ページのバナーは、掲載条件の確認まで表示しません')
      bannerSummary.push(`${page}/${layout.name}/${phase}:${placed.map(([p, c]) => `${p}=${c.id}`).join('+') || '-'}`)
    }
  }
}
// 全回答パターン×任意条件で、結果下部・サイドのバナーが結果カードの案件と重ならず、回答と明確に合わない案件を出さない
let bannerChecked = 0
const walkBanners = (values: string[]) => {
  const q = internetQuestions[values.length]
  if (q) {
    for (const o of q.options) walkBanners([...values, o.id])
    return
  }
  const answers = Object.fromEntries(internetQuestions.map((qq, i) => [qq.id, values[i]])) as InternetAnswers
  const { type } = diagnoseInternet(answers)
  for (const conditions of conditionsList) {
    for (const [page, offers] of [['organic', internetOffers], ['paid', paidLpOffers]] as const) {
      const { matched, alternatives } = selectInternetOfferGroups(offers, type, answers, conditions)
      const extras = page === 'organic' ? selectExtraOffers(offers, type, answers, conditions) : []
      const shown = [...matched, ...alternatives, ...extras].map((o) => o.id)
      for (const layout of [bannerLayouts[1], bannerLayouts[8]]) {
        const sel = selectBanners({
          category: 'internet',
          page,
          phase: 'result',
          ...layout,
          allowOfferIds: page === 'paid' ? paidLpOfferIds : undefined,
          excludeOfferIds: shown,
          isOfferAllowed: (id) => {
            const o = internetOffers.find((x) => x.id === id)!
            return isOfferCompatible(o, answers) && isOfferEligible(o, conditions)
          },
        })
        for (const c of Object.values(sel)) {
          assert.ok(!shown.includes(c.offerId), `${c.id}: 結果カードと同じ案件`)
          assert.ok(isOfferCompatible(internetOffers.find((x) => x.id === c.offerId)!, answers), `${c.id}: 回答と合わない案件`)
          if (page === 'paid') assert.fail('有料流入専用ページにバナー')
        }
        bannerChecked++
      }
    }
  }
}
walkBanners([])
console.log(`バナー広告: OK（素材${bannerCreatives.length}件、自然検索で有効 ${bannerCreatives.filter((b) => b.organicEnabled).length}件、広告専用ページで有効 ${bannerCreatives.filter((b) => b.paidEnabled).length}件、結果の組み合わせ ${bannerChecked}通り）`)
console.log('バナーの枠: ' + bannerSummary.join(' '))

// 固定費見直しコラム（/columns/fixed-cost/）：下書きを公開しない・公開条件・誘導先（広告専用LPへは誘導しない）
{
  assert.deepEqual(findFixedCostColumnProblems(), [])
  const pages = getAllPages().map((p) => p.path)
  for (const c of fixedCostColumns) {
    const published = c.status === 'published'
    assert.equal(pages.includes(`${fixedCostColumnListPath}${c.slug}/`), published, `${c.slug}: 下書きは公開しない`)
  }
  assert.equal(fixedCostColumnListMeta.noindex, publishedFixedCostColumns.length === 0, '記事がない間は一覧を noindex')
  for (const g of fixedCostColumnCategories) assert.ok(!g.diagnosisPath.startsWith('/lp/') && g.diagnosisPath.startsWith('/diagnosis/'), g.id)
  // 公開条件の検査そのものの確認（仮の記事データ。公開はしない）
  const sample: FixedCostColumn = { slug: 'sample', title: 'a', shortTitle: 'a', description: 'a', category: 'internet', status: 'published', publishedAt: '2026-12-04', body: '' }
  assert.ok(findFixedCostColumnProblems([sample]).some((p) => p.includes('本文が短すぎます')))
  const long = '## 見出し1\n\n' + 'あ'.repeat(500) + '\n\n## 見出し2\n\n' + 'い'.repeat(500)
  assert.deepEqual(findFixedCostColumnProblems([{ ...sample, body: long }]), [])
  assert.ok(findFixedCostColumnProblems([{ ...sample, body: long + '\n\nTODO' }]).some((p) => p.includes('仮の文言')))
  assert.ok(findFixedCostColumnProblems([{ ...sample, body: long + '\n\n[診断](/lp/internet/)' }]).some((p) => p.includes('広告専用LP')))
  assert.ok(findFixedCostColumnProblems([{ ...sample, body: long, publishedAt: undefined }]).some((p) => p.includes('publishedAt')))
  assert.ok(findFixedCostColumnProblems([sample, { ...sample, status: 'draft' }]).some((p) => p.includes('重複')))
  // 公開中の記事：支給された最終稿（「# タイトル」＋本文）と SHA-256 が一致する、関連記事・既存コラムへのリンク先がある、画像は public にある
  for (const c of publishedFixedCostColumns) {
    assert.ok(c.sourceSha256, `${c.slug}: sourceSha256 がありません`)
    assert.equal(createHash('sha256').update(`# ${c.title}\n\n${c.body}`).digest('hex'), c.sourceSha256, `${c.slug}: 本文が最終稿と一致しません`)
    for (const s of c.relatedSlugs ?? []) assert.ok(publishedFixedCostColumns.some((x) => x.slug === s), `${c.slug}: 関連記事 ${s}`)
    for (const s of c.relatedColumnSlugs ?? []) assert.ok(getColumnBySlug(s), `${c.slug}: 既存コラム ${s}`)
    assert.ok(c.image && fs.existsSync(`public${c.image.src}`), `${c.slug}: 画像`)
    for (const img of c.inlineImages ?? []) assert.ok(fs.existsSync(`public${img.src}`), `${c.slug}: 本文画像 ${img.src}`)
    // 本文の中間の誘導：承認済みの文言そのまま、見出しの直前で全体の40〜60%の位置、誘導先は自然検索用の診断
    const approvedMidCta: Record<string, string> = {
      'hikari-construction-fee-free': '工事費の割引だけで回線を選ぶ前に、まずは自分の暮らしに合う回線タイプを確認してみませんか？ 工事の可否や普段の使い方から、比較する候補を絞ることができます。',
      'rental-hikari-outlet': '光回線の工事ができるか分からない方も、工事不要の回線を含めて、自分の住まいに合う選択肢を探してみましょう。',
      'apartment-free-internet-slow': '無料インターネットから別の回線への乗り換えを考えている方は、利用人数や普段の使い方に合った回線タイプを確認してみてください。',
      // 第4〜6回（fixed-cost-columns-004-006-release-pack の manifest.json の midCta.text）
      'internet-switching-order': '今の回線を解約する前に、次はどんな回線が暮らしに合うのか確認してみませんか？ 8つの質問で、比較したい回線タイプを整理できます。',
      'internet-cancellation-fee-balance': '解約費用が分かったら、次に比べたいのは暮らしに合う回線です。今の契約を残したまま、無料診断で比較候補を絞ってみませんか？',
      // 第7〜9回（fixed-cost-columns-007-009-release-pack の manifest.json の midCta.text）
      'single-person-tethering': 'テザリングで足りるか迷っている方へ。通信量だけでなく、家での使い方や工事の可否から、ほかにどんな回線が合いやすいか無料で確認してみませんか？',
      'rental-no-fiber-construction': '工事ができない住まいでも、ネット回線の選択肢はあります。8つの質問で、ホームルーターやモバイルWi-Fiなど、比較したい回線タイプを整理してみませんか？',
      'internet-slow-at-night': '夜の通信の不便が続くなら、今の暮らしに合う回線タイプも確認しておきましょう。診断は契約を変更せずに利用できます。乗り換えるかどうかを考える材料にしてください。',
      // 第10〜12回（fixed-cost-columns-010-012-release-pack の manifest.json の midCta.text）
      'internet-unused-options': '明細を整理してもネット代が高いと感じたら、回線の種類から見直してみませんか？ 住まいや普段の使い方など8つの質問で、比較したい回線タイプを無料で確認できます。',
      'internet-mobile-bundle-discount': 'セット割に合わせて回線を選ぶ前に、自宅ではどんな回線が合うのか確認してみませんか？ 8つの質問で回線タイプを絞り、スマホ代と合わせて比較する材料にできます。',
      'internet-cashback-checklist': '特典の金額を比べる前に、自分の住まいや使い方に合う回線タイプを確認してみませんか？ 無料診断で候補を絞ってから、各社の料金や受取条件を比べると選びやすくなります。',
      // 第13〜15回（pittari-columns-internet-13-15。原稿の [[DIAGNOSIS_CTA_MID]] の位置に置く誘導文）
      'provider-only-switch': '接続サービスの見直しで足りるのか、回線ごと変えるべきか迷ったら、今の住まいや使い方に合う回線タイプを確認してみませんか？ 診断だけなら、現在の契約を変更する必要はありません。',
      'fiber-for-frequent-moves': '引っ越しの予定がある方は、次の住まいでも使いやすい回線タイプを確認してみませんか？ 工事の可否や使い方など8つの質問から、比較したい回線タイプを無料で整理できます。',
      'private-fiber-vs-hikari-collab': '光コラボと独自回線のどちらにするか決める前に、自宅に合う回線タイプを確認してみませんか？ 8つの質問で、光回線以外も含めて比較したい候補を無料で整理できます。',
      // 第16〜18回（pittari-columns-internet-16-18 の articles.json の midCta.lead）
      'apartment-vdsl-vs-fiber': '今の建物で使える設備や工事の可否を踏まえて、光回線と工事不要の回線を比較してみませんか？',
      'fiber-1g-vs-10g': '速度だけでなく、利用する機器や普段の使い方に合う回線タイプを無料診断で整理してみましょう。',
      'single-living-fiber-vs-home-router': '住まいの設備や利用期間によって、費用を抑えやすい回線は変わります。自分の条件に合うタイプを無料で確認してみましょう。',
      // 第19〜21回（pittari-columns-internet-19-21 の articles.json の midCta.lead）
      'internet-before-fiber-installation': '光回線の工事を待つ間だけでなく、開通後も使い続ける回線のタイプを整理してみませんか？',
      'wifi-router-rental-vs-buy': '機器の費用だけでなく、住まいや使い方に合う回線も一緒に見直してみませんか？',
      'fiber-switch-landline-number': '固定電話を残す予定なら、まず自宅に合うネット回線の種類を整理し、候補の電話サービスを確認してみましょう。',
      // 第22〜24回（pittari-columns-internet-22-24 の articles.json の midCta.lead）
      'home-router-vs-mobile-wifi': '家で使う時間や外出先での利用頻度を整理して、生活に合う回線タイプを確認してみませんか？',
      'online-game-ping-internet': 'ゲームのほかに動画や仕事でも使うなら、住まいと利用目的に合う回線タイプを整理してみましょう。',
      'fiber-initial-contract-cancellation': '解除の手続きや現在の契約状況を整理できたら、次の契約に向けて住まいと使い方に合う回線タイプを確認しましょう。',
      // 第25〜30回（pittari-columns-internet-25-30 の articles.json の midCta.lead）
      'fiber-equipment-return': '今の回線を解約する前に、次の住まいや使い方に合う回線タイプを整理しておきませんか？',
      'home-router-unlimited-data-speed-limit': '毎月の通信量や使う時間帯から、工事不要の回線と光回線のどちらが合うか確認してみませんか？',
      'fiber-ipv6-connection-check': '接続方式を確認しても通信環境に不満が残るなら、今の使い方に合う回線タイプを比較してみませんか？',
      'family-four-internet-choice': '家族が同時に使う時間帯や住まいの条件を整理して、必要な回線タイプを無料で確認してみませんか？',
      'detached-house-fiber-checklist': 'お住まいの工事条件と家族の使い方を整理して、比較する回線の種類を絞り込んでみませんか？',
      'internet-line-selection-guide': '住まい・工事の可否・利用目的など8つの質問から、自分に合いやすい回線タイプを確認してみませんか？',
      // 電気代第2〜7回（electricity-columns-02-07 の articles.json の midCta.lead）
      'single-person-electricity-bill': '一人暮らしでも、家にいる時間や給湯設備によって電気の使い方は違います。自分に合う見直しの優先度を確認してみませんか。',
      'electricity-bill-breakdown': '明細の内訳を確認したら、次は自分の生活スタイルに合った見直し方を整理しましょう。',
      'electricity-contract-amperage': '契約容量だけでなく、使用量や暮らし方も含めて、電気代の見直しポイントを確認できます。',
      'new-electricity-provider': '電力会社を比較する前に、電気を使う時間や世帯人数など、自分の家庭の特徴を整理してみましょう。',
      'rental-electricity-switch': '契約を変えられる場合も、変えられない場合も、まずは暮らしに合う見直し方法を確認してみましょう。',
      'all-electric-home-bill': 'オール電化や太陽光発電、EVの自宅充電なども含め、暮らしに合う電気代の見直し方を無料で診断できます。',
      'winter-electricity-bill': "暖房の使い方に気をつけていても、契約している電気料金プランが現在の暮らしに合っていないことがあります。 住まいや世帯人数、電気の使い方から、ご家庭に合った見直しの方向性を確認してみませんか。",
      'home-router-window-placement': '置き場所を変えても通信に不満があるなら、今の使い方に合う回線タイプも確認してみましょう。診断だけなら、現在の契約を変更する必要はありません。',
    }
    assert.equal(c.midCta?.lead, approvedMidCta[c.slug], `${c.slug}: 中間の誘導文`)
    const pos = headingPosition(parseFixedCostBody(c.body), c.midCta!.beforeHeading, c.midCta!.headingLevel ?? 2)
    // 第29回・電気代第7回は原稿の [[DIAGNOSIS_CTA_MID]] の位置が本文の 39.9%・39.8% にあたる（原稿の位置を優先する、この2記事だけの例外。下限 0.39）
    const midMin = ['detached-house-fiber-checklist', 'all-electric-home-bill'].includes(c.slug) ? 0.39 : 0.4
    assert.ok(pos >= midMin && pos <= 0.6, `${c.slug}: 中間の誘導の位置 ${pos}`)
    assert.equal(fixedCostColumnCategories.find((g) => g.id === c.category)?.diagnosisPath, c.category === 'electricity' ? '/diagnosis/electricity/' : '/diagnosis/internet/')
    assert.ok(pages.includes(`${fixedCostColumnListPath}${c.slug}/`), c.slug)
  }
  console.log(`固定費見直しコラム: OK（登録 ${fixedCostColumns.length}本、公開 ${publishedFixedCostColumns.length}本、最終稿との一致 ${publishedFixedCostColumns.length}本、下書きは非公開）`)
}

// 固定費見直しコラムのバナー広告：位置（本文の65〜80%・中間CTAと離す）、対象の回線タイプ、有効な素材・案件だけ、重複なし、広告専用ページでは使わない
{
  const layouts = [
    { name: '320', sideGutter: 4, contentWidth: 266, mobile: true },
    { name: '390', sideGutter: 4, contentWidth: 336, mobile: true },
    { name: '768', sideGutter: 16, contentWidth: 640, mobile: false },
    { name: '1024', sideGutter: 102, contentWidth: 724, mobile: false },
    { name: '1280', sideGutter: 230, contentWidth: 724, mobile: false },
    { name: '1440', sideGutter: 310, contentWidth: 724, mobile: false },
    { name: '1920', sideGutter: 550, contentWidth: 724, mobile: false },
  ]
  for (const p of ['column_left', 'column_right', 'column_inline', 'column_inline_upper', 'column_bottom'] as const) assert.equal(bannerPlacements[p].paid, false, p)
  const summary: string[] = []
  for (const c of publishedFixedCostColumns) {
    const types = columnAdLineTypes(c)
    if (c.category !== 'internet') {
      assert.equal(types, null, c.slug)
      for (const layout of layouts) assert.equal(Object.keys(selectColumnBanners({ ...layout, lineTypes: 'all', category: 'electricity' })).length, 0, `${c.slug} ${layout.name}: 電気代コラム広告`)
      continue
    }
    if (types === null) throw new Error(`${c.slug}: 広告の回線タイプ`)
    assert.ok(types === 'all' || (types.length > 0 && types.every((t) => ['fiber', 'home-router', 'mobile-wifi'].includes(t))), c.slug)
    // 第24回（初期契約解除）・第25回（解約後の機器の返却）は本文中・左右の広告を出さず、記事下部の枠だけ
    // （解約手続き・188 の案内、機器の返却手順・返却期限・問い合わせの案内の前後に申込を促す広告を置かない）
    const bottomOnlySlugs = ['fiber-initial-contract-cancellation', 'fiber-equipment-return']
    assert.equal(c.bodyAds === false, bottomOnlySlugs.includes(c.slug), `${c.slug}: 本文中の広告の例外`)
    if (c.bodyAds === false) {
      const row: string[] = []
      for (const layout of layouts) {
        const sel = selectColumnBanners({ ...layout, lineTypes: types, slug: c.slug, bottomOnly: true })
        assert.deepEqual(Object.keys(sel).filter((p) => p !== 'column_bottom'), [], `${c.slug} ${layout.name}: 本文中・左右の広告`)
        const b = sel.column_bottom
        if (b) {
          assert.ok(b.organicEnabled && bannerPrograms[b.offerId]?.organic === true && !b.holdReason && !b.columnSlugs, `${c.slug}: ${b.id}`)
          assert.ok(types === 'all' || offerLineTypes(b.offerId).some((t) => types.includes(t)), `${c.slug}: ${b.id} は記事の回線タイプと合わない`)
          assert.ok(b.width <= layout.contentWidth, `${c.slug} ${layout.name}`)
        }
        row.push(`${layout.name}:${b ? `bottom=${b.id}` : '-'}`)
      }
      summary.push(`${c.slug} [${types === 'all' ? '全般' : types.join('/')}・記事下部のみ] ${row.join(' ')}`)
      continue
    }
    const blocks = parseFixedCostBody(c.body)
    const { inline, side, upperIndex } = columnAdAnchors(blocks, c.midCta?.beforeHeading)
    const starts = blockPositions(blocks)
    assert.ok(upperIndex !== undefined, `${c.slug}: 本文前半の広告の位置がありません`)
    assert.ok(starts[upperIndex!] >= 0.25 && starts[upperIndex!] <= 0.35 && starts[upperIndex!] <= headingPosition(blocks, c.midCta!.beforeHeading) - 0.06, `${c.slug}: 本文前半の広告の位置 ${starts[upperIndex!]}`)
    // 第15回・第16回・第28回・第29回は本文の65〜80%に使える見出しが無い（最後の見出しは末尾CTAに近い）ため、本文後半の広告を置かない
    const noInline = ['private-fiber-vs-hikari-collab', 'apartment-vdsl-vs-fiber', 'family-four-internet-choice', 'detached-house-fiber-checklist']
    if (noInline.includes(c.slug)) assert.equal(inline, undefined, `${c.slug}: 本文後半の広告`)
    else assert.ok(inline, `${c.slug}: 本文後半の広告の位置がありません`)
    const ip = inline ? headingPosition(blocks, inline) : 1
    if (inline) assert.ok(ip >= 0.65 && ip <= 0.8 && inline !== c.midCta?.beforeHeading, `${c.slug}: 本文後半の広告の位置 ${ip}`)
    if (side) {
      const sp = headingPosition(blocks, side)
      const mp = headingPosition(blocks, c.midCta!.beforeHeading)
      const before = sp >= 0.15 && sp <= mp - 0.06 && Math.abs(sp - starts[upperIndex!]) >= 0.12
      const after = sp >= mp + 0.04 && sp <= ip - 0.12
      assert.ok(before || after, `${c.slug}: 左右の広告の位置 ${sp}`)
    }
    const row: string[] = []
    for (const layout of layouts) {
      const sel = selectColumnBanners({ ...layout, lineTypes: types!, slug: c.slug })
      const placed = Object.entries(sel) as [string, (typeof bannerCreatives)[number]][]
      assert.equal(new Set(placed.map(([, b]) => b.offerId)).size, placed.length, `${c.slug} ${layout.name}: 同じ案件`)
      assert.equal(new Set(placed.map(([, b]) => b.id)).size, placed.length, `${c.slug} ${layout.name}: 同じ素材`)
      for (const [placement, b] of placed) {
        assert.ok(['column_left', 'column_right', 'column_inline', 'column_inline_upper', 'column_bottom'].includes(placement), placement)
        assert.ok(b.organicEnabled && bannerPrograms[b.offerId]?.organic === true, `${c.slug}: ${b.id} は無効`)
        assert.ok(!b.id.startsWith('freemax-') && !b.holdReason, `${c.slug}: 保留・停止中の素材 ${b.id}`)
        // 記事を指定したテキスト広告（columnSlugs）は、その記事の本文前半だけ
        if (b.columnSlugs) assert.ok(b.kind === 'text' && b.columnSlugs.includes(c.slug) && placement === 'column_inline_upper', `${c.slug}: ${b.id} は対象外の記事・枠`)
        else if (types !== 'all') assert.ok(offerLineTypes(b.offerId).some((t) => types!.includes(t)), `${c.slug}: ${b.id} は記事の回線タイプと合わない`)
        if (placement === 'column_inline' || placement === 'column_inline_upper' || placement === 'column_bottom') assert.ok(b.width <= layout.contentWidth, `${c.slug} ${layout.name}`)
        else assert.ok(!layout.mobile && layout.sideGutter >= b.width + 16, `${c.slug} ${layout.name}`)
      }
      // 記事を指定したテキスト広告がある記事では、本文前半に必ず1つ出る（ZOOT NATIVE：夜の速度低下の記事、DTI光：解約・乗り換えの記事）
      const texts = bannerCreatives.filter((b) => b.kind === 'text' && b.organicEnabled && b.columnSlugs?.includes(c.slug))
      if (texts.length) assert.ok(texts.some((t) => sel.column_inline_upper?.id === t.id), `${c.slug} ${layout.name}: 記事のテキスト広告がない`)
      // 工事ができない住まいの記事に、工事が必要な光回線の広告を出さない
      if (c.slug === 'rental-no-fiber-construction') assert.ok(placed.every(([, b]) => !offerLineTypes(b.offerId).includes('fiber')), c.slug)
      assert.ok(placed.length <= (layout.mobile ? 3 : 5), `${c.slug} ${layout.name}: 枠数`)
      row.push(`${layout.name}:${placed.map(([p, b]) => `${p.replace('column_', '')}=${b.id}`).join('+') || '-'}`)
    }
    summary.push(`${c.slug} [${types === 'all' ? '全般' : types.join('/')}] ${row.join(' ')}`)
  }
  // 電気代など、ネット回線以外の記事には出さない
  assert.equal(columnAdLineTypes({ category: 'electricity', adLineTypes: ['fiber'] }), null)
  console.log('固定費見直しコラムのバナー広告: OK')
  for (const line of summary) console.log('  ' + line)
}

// 商品選び診断の一覧（/diagnosis/）のバナー：自然検索で有効なネット回線の素材だけ。PC は枠ごとに最大2素材（同じ案件・サイズ違いを並べない）、スマホは1素材。ページ内で同じ素材なし
{
  const rows: string[] = []
  for (const [name, vw, vh, cw, mobile] of [['390', 390, 844, 358, false], ['1280', 1280, 900, 1120, false]] as const) {
    const isMobile = name === '390' ? true : mobile
    const sel = selectCatalogBanners({ contentWidth: cw, mobile: isMobile, viewportWidth: vw, viewportHeight: vh })
    const all = Object.values(sel).flat()
    assert.equal(new Set(all.map((b) => b.id)).size, all.length, `${name}: 一覧のバナーの重複`)
    for (const [placement, row] of Object.entries(sel)) {
      assert.ok(row.length >= 1 && row.length <= (isMobile ? 1 : 2), `${name} ${placement}: 素材数 ${row.length}`)
      assert.equal(new Set(row.map((b) => b.offerId)).size, row.length, `${name} ${placement}: 同じ案件`)
      assert.ok(row.every((b) => b.width === row[0].width && b.height === row[0].height), `${name} ${placement}: サイズ`)
      assert.ok(row.reduce((s2, b) => s2 + b.width, 0) + 16 * (row.length - 1) <= cw && row.reduce((s2, b) => s2 + b.width * b.height, 0) <= vw * vh * 0.35, `${name} ${placement}: 幅・面積`)
      for (const b of row) assert.ok(b.category === 'internet' && b.organicEnabled && bannerPrograms[b.offerId]?.organic === true && !b.holdReason && !b.columnSlugs && b.kind !== 'text', `${name} ${placement}: ${b.id}`)
      rows.push(`${name}/${placement}=${row.map((b) => b.id).join('+')}`)
    }
  }
  console.log('商品選び診断の一覧のバナー: OK ' + rows.join(' '))
}

// シャンプー記事の左右の楽天商品広告：支給の選定テスト（7件）と、実データでの選定結果
{
  const { selectShampooAds: select, PILOT_PATH: p, shampooAdCandidates } = await import('../src/lib/shampooAds.ts')
  const c = (productKey: string, groups: ('moisture' | 'damage' | 'refresh' | 'medicated')[], eligible = true, category = 'shampoo') => ({ productKey, groups, eligible, category })
  const items = [c('A', ['moisture', 'damage']), c('B', ['damage']), c('C', ['refresh']), c('D', ['medicated']), c('E', ['moisture'], false), c('F', ['refresh'], true, 'conditioner')]
  const ids = (x: ReturnType<typeof select>) => [...x.left, ...x.right].map((s2) => s2.product.productKey)
  assert.deepEqual(ids(select(p, items)), ['A', 'B', 'C', 'D'])
  assert.deepEqual(ids(select('/column/other/', items)), [])
  assert.deepEqual(ids(select(p, items, ['A', 'C'])), ['B', 'D'])
  assert.deepEqual(ids(select(p, [c('E', ['moisture'], false), c('F', ['refresh'], true, 'conditioner')])), [])
  assert.deepEqual(ids(select(p, [c('A', ['moisture', 'damage']), c('A', ['refresh'])])), ['A'])
  assert.deepEqual(ids(select(p, [])), [])
  assert.deepEqual(ids(select(p, [c('', ['moisture'])])), [])
  const real = select(p, shampooAdCandidates())
  const pick = (x: typeof real.left) => x.map((s2) => `${s2.group}:${s2.product.productKey}`)
  assert.deepEqual([pick(real.left), pick(real.right)], [['moisture:shampoo-104', 'damage:shampoo-105'], ['refresh:shampoo-109', 'medicated:shampoo-102']])
  for (const s2 of [...real.left, ...real.right]) assert.ok(s2.product.product.rakutenUrl?.startsWith('https://hb.afl.rakuten.co.jp/hgc/') && s2.product.product.imageUrl, s2.product.productKey)
  // ほかの記事には出さない
  assert.equal(ids(select('/column/hair-treatment-how-to-choose/', shampooAdCandidates())).length, 0)
  console.log('シャンプー記事の楽天商品広告: OK ' + JSON.stringify([pick(real.left), pick(real.right)]))
}
