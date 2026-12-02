/** 固定費診断（電気代・ネット回線）のロジック確認。npm run check から実行する */
import assert from 'node:assert/strict'
import { electricityQuestions, prefectures, type ElectricityTypeId, type FixedCostAnswers } from '../src/data/fixedCosts/electricityDiagnosis.ts'
import { electricityOffers, type ElectricityOffer } from '../src/data/fixedCosts/electricityOffers.ts'
import { internetQuestions, internetTypeIds, type InternetAnswers, type InternetDiagnosisType } from '../src/data/fixedCosts/internetDiagnosis.ts'
import { internetOffers } from '../src/data/fixedCosts/internetOffers.ts'
import { diagnoseInternet, isOfferCompatible, selectInternetOfferGroups, selectInternetOffers } from '../src/engine/internetDiagnosis.ts'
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
  assert.ok(!o.enabled || o.affiliateUrl !== '', `${o.id}: enabled にするには affiliateUrl が必要です`)
  for (const p of o.excludedPrefectures ?? []) assert.ok(prefectures.includes(p), `${o.id}: 都道府県名が正しくありません（${p}）`)
}

// 登録済みの案件をすべて公開したと仮定したときの、タイプ・地域ごとの表示（URL は確認用で、画面には出ない）
const published = electricityOffers.map((o) => ({ ...o, enabled: true, affiliateUrl: '#test' }))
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
  // enabled と affiliateUrl の両方がそろうまで表示しない
  assert.deepEqual(select(published.map((o) => ({ ...o, enabled: false })), '東京都', type), none)
  assert.deepEqual(select(published.map((o) => ({ ...o, affiliateUrl: '' })), '東京都', type), none)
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

// 提携案件：登録内容と、すべて公開したと仮定したときの表示（URL は確認用で、画面には出ない）
assert.deepEqual(internetOffers.map((o) => o.id), ['nuro', 'biglobe', 'gmo-hikari', 'gmo-wimax', 'softbank-air'])
/** 公開中の案件の A8.net 広告コード（案件ID、a8mat、計測用画像のサーバー、リンク文字列）。発行されたコードから変わっていないことを確認する */
const a8Codes: [id: string, a8mat: string, server: string, text: string][] = [
  ['biglobe', '4BIGAZ+1SBLE+B4+2NC53M', 'www17', '【公式】BIGLOBE光　高速・高品質な光回線'],
  ['gmo-hikari', '4BIGAZ+1ELV76+50+6M7QUQ', 'www12', 'シンプルに安い速いGMOとくとくBB光！高性能なWi-Fiルーターレンタル無料！'],
  ['gmo-wimax', '4BIGAZ+1KK78Y+50+3H4VXE', 'www17', 'おトクなインターネットは【GMOとくとくBB】'],
  ['softbank-air', '4BIGAZ+28YZ1U+3NMM+HY06A', 'www15', 'SoftBank Air キャンペーン'],
]
for (const o of internetOffers) {
  assert.ok(!o.enabled || o.affiliateHtml !== '', `${o.id}: enabled にするには affiliateHtml が必要です`)
  const code = a8Codes.find(([id]) => id === o.id)
  const html = code
    ? `<a href="https://px.a8.net/svt/ejp?a8mat=${code[1]}" rel="nofollow">${code[3]}</a>\n` +
      `<img border="0" width="1" height="1" src="https://${code[2]}.a8.net/0.gif?a8mat=${code[1]}" alt="">`
    : ''
  assert.equal(o.affiliateHtml, html, `${o.id}: A8.net の広告コードが、確認用に登録したコードと一致しません`)
}
assert.deepEqual(internetOffers.filter((o) => o.enabled).map((o) => o.id), a8Codes.map(([id]) => id))

// 現在の表示（NURO光は未承認のため非公開）と、すべて公開したと仮定したときの表示
const currentInternet: Record<InternetDiagnosisType, string[]> = {
  'speed-fiber': [],
  'balanced-fiber': ['biglobe', 'gmo-hikari'],
  'cost-fiber': ['biglobe', 'gmo-hikari'],
  'home-router': ['softbank-air', 'gmo-wimax'],
  'mobile-wifi': ['gmo-wimax'],
}
const publishedInternet = internetOffers.map((o) => ({ ...o, enabled: true, affiliateHtml: 'test' }))
const expectedInternet: Record<InternetDiagnosisType, string[]> = {
  ...currentInternet,
  'speed-fiber': ['nuro'],
  'balanced-fiber': ['nuro', 'biglobe'],
}
for (const type of internetTypeIds) {
  assert.deepEqual(selectInternetOffers(internetOffers, type).map((o) => o.id), currentInternet[type])
  assert.deepEqual(selectInternetOffers(publishedInternet, type).map((o) => o.id), expectedInternet[type])
  // enabled と affiliateHtml の両方がそろうまで表示しない
  assert.deepEqual(selectInternetOffers(publishedInternet.map((o) => ({ ...o, enabled: false })), type), [])
  assert.deepEqual(selectInternetOffers(publishedInternet.map((o) => ({ ...o, affiliateHtml: '' })), type), [])
}

// 結果に出す案件：全パターンで有効な案件を最低1件（できれば2件）。明確な不適合・重複・無効案件は出さない
const shownCount = [0, 0, 0]
const walkOffers = (values: string[]) => {
  const q = internetQuestions[values.length]
  if (!q) {
    const answers = Object.fromEntries(internetQuestions.map((qq, i) => [qq.id, values[i]])) as InternetAnswers
    const { type } = diagnoseInternet(answers)
    const { matched, alternatives } = selectInternetOfferGroups(internetOffers, type, answers)
    const shown = [...matched, ...alternatives]
    assert.ok(shown.length >= 1 && shown.length <= 2, values.join())
    shownCount[shown.length]++
    assert.equal(new Set(shown.map((o) => o.id)).size, shown.length)
    for (const o of shown) {
      assert.ok(o.enabled && o.affiliateHtml !== '', o.id)
      assert.ok(isOfferCompatible(o, answers), `${o.id} ${values.join()}`)
      if (answers.construction === 'no') assert.ok(!o.requiresConstruction, values.join())
      if (answers.outside === 'yes') assert.ok(o.portable, values.join())
    }
    // 診断タイプ向けの案件は「最適」側、それ以外は必ず比較候補として扱う
    for (const o of matched) assert.ok(o.supportedTypes.includes(type))
    for (const o of alternatives) assert.ok(!o.supportedTypes.includes(type))
    // タイプ向けの案件があれば先に出す（従来の振り分けから、明確な不適合だけを除いたもの）
    assert.deepEqual(
      matched.map((o) => o.id),
      selectInternetOffers(internetOffers, type).filter((o) => isOfferCompatible(o, answers)).map((o) => o.id),
    )
    return
  }
  for (const o of q.options) walkOffers([...values, o.id])
}
walkOffers([])
assert.equal(shownCount[0], 0)
// speed-fiber は提携先が準備中のため、光回線を比較候補として出す
assert.deepEqual(
  selectInternetOfferGroups(internetOffers, 'speed-fiber', { construction: 'yes', outside: 'no' }).alternatives.map((o) => o.id),
  ['biglobe', 'gmo-hikari'],
)
assert.deepEqual(selectInternetOfferGroups(internetOffers, 'mobile-wifi', { construction: 'no', outside: 'yes' }), {
  matched: [internetOffers.find((o) => o.id === 'gmo-wimax')!],
  alternatives: [],
})

console.log(`固定費診断（ネット回線）のロジック確認: OK（回答パターン${patterns}通り、案件1件 ${shownCount[1]}通り・2件 ${shownCount[2]}通り）`)
