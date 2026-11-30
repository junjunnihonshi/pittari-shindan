/** 電気代診断の質問・タイプのデータ（判定ロジックは src/engine/fixedCostDiagnosis.ts） */

export interface FixedCostOption {
  id: string
  label: string
  score: number
  /** 結果画面に「理由」として出す文。score が高い回答から最大3件を表示する */
  reason?: string
}

export interface FixedCostQuestion {
  id: 'prefecture' | 'household' | 'monthlyCost' | 'company' | 'daytime' | 'allElectric' | 'solarStorage' | 'ev'
  text: string
  /** select: プルダウン（都道府県のように選択肢が多い質問） */
  input: 'select' | 'buttons'
  options: FixedCostOption[]
}

export type FixedCostAnswers = Partial<Record<FixedCostQuestion['id'], string>>

export const prefectures = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県',
  '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県',
  '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県',
  '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県',
]

export const electricityQuestions: FixedCostQuestion[] = [
  {
    id: 'prefecture',
    text: 'お住まいの都道府県はどこですか？',
    input: 'select',
    options: prefectures.map((p) => ({ id: p, label: p, score: 0 })),
  },
  {
    id: 'household',
    text: '何人で暮らしていますか？',
    input: 'buttons',
    options: [
      { id: '1', label: '1人', score: 0 },
      { id: '2', label: '2人', score: 1, reason: '2人以上で暮らしている' },
      { id: '3', label: '3人', score: 1, reason: '2人以上で暮らしている' },
      { id: '4', label: '4人', score: 2, reason: '4人以上で暮らしている' },
      { id: '5', label: '5人以上', score: 2, reason: '4人以上で暮らしている' },
    ],
  },
  {
    id: 'monthlyCost',
    text: '毎月の電気代はどのくらいですか？',
    input: 'buttons',
    options: [
      { id: 'under-5000', label: '5,000円未満', score: 0 },
      { id: '5000-8000', label: '5,000〜8,000円', score: 1, reason: '毎月の電気代が5,000円以上' },
      { id: '8000-12000', label: '8,000〜12,000円', score: 2, reason: '毎月の電気代が8,000円以上' },
      { id: '12000-20000', label: '12,000〜20,000円', score: 3, reason: '毎月の電気代が12,000円以上' },
      { id: 'over-20000', label: '20,000円以上', score: 4, reason: '毎月の電気代が20,000円以上' },
      { id: 'unknown', label: 'わからない', score: 1, reason: '毎月の電気代をまだ確認していない' },
    ],
  },
  {
    id: 'company',
    text: '現在の電力会社はどちらですか？',
    input: 'buttons',
    options: [
      { id: 'major', label: '大手電力会社', score: 1, reason: '大手電力会社を利用している' },
      { id: 'new', label: '新電力', score: 0 },
      { id: 'unknown', label: 'わからない', score: 1, reason: '現在の電力会社をまだ確認していない' },
    ],
  },
  {
    id: 'daytime',
    text: '平日の日中、家にいることが多いですか？',
    input: 'buttons',
    options: [
      { id: 'rarely', label: 'ほとんどいない', score: 0 },
      { id: 'half', label: '半日程度', score: 1, reason: '平日の日中に半日程度、家にいる' },
      { id: 'all-day', label: 'ほぼ一日いる', score: 2, reason: '日中も電気を使う時間が長い' },
    ],
  },
  {
    id: 'allElectric',
    text: 'オール電化ですか？',
    input: 'buttons',
    options: [
      { id: 'yes', label: 'はい', score: 2, reason: 'オール電化の住まいである' },
      { id: 'no', label: 'いいえ', score: 0 },
      { id: 'unknown', label: 'わからない', score: 0 },
    ],
  },
  {
    id: 'solarStorage',
    text: '太陽光発電・家庭用蓄電池がありますか？',
    input: 'buttons',
    options: [
      { id: 'solar', label: '太陽光発電がある', score: 0 },
      { id: 'storage', label: '蓄電池がある', score: 0 },
      { id: 'both', label: '両方ある', score: 0 },
      { id: 'none', label: 'どちらもない', score: 0 },
    ],
  },
  {
    id: 'ev',
    text: 'EV・PHEVを自宅で充電していますか？',
    input: 'buttons',
    options: [
      { id: 'yes', label: 'はい', score: 2, reason: 'EV・PHEVを自宅で充電している' },
      { id: 'no', label: 'いいえ', score: 0 },
    ],
  },
]

export type ElectricityTypeId = 'night-power-heavy' | 'all-electric' | 'ev-home' | 'solar-storage' | 'daytime-home' | 'standard'

export const electricityTypes: Record<ElectricityTypeId, { label: string; description: string; checkPoints: string[] }> = {
  'night-power-heavy': {
    label: '夜間の電力使用が多い家庭',
    description: 'オール電化に加えて自宅でEVなどを充電する場合、電気を使う時間帯と料金プランの相性を確認する価値があります。',
    checkPoints: ['夜間料金', 'EVの充電時間', '給湯機の稼働時間'],
  },
  'all-electric': {
    label: 'オール電化の家庭',
    description: '給湯や調理にも電気を使うため、使う時間帯と料金プランが合っているかを確認してみましょう。',
    checkPoints: ['オール電化向けプラン', '夜間料金', '給湯・調理の使用時間'],
  },
  'ev-home': {
    label: 'EVを自宅充電する家庭',
    description: '充電する時間帯と、その時間の料金単価を確認してみましょう。',
    checkPoints: ['EV向け料金プラン', '深夜充電料金', '自宅全体の使用量'],
  },
  'solar-storage': {
    label: '太陽光・蓄電池を利用している家庭',
    description: '電力会社から買う電気と、自宅の設備の使い方のバランスを確認してみましょう。',
    checkPoints: ['買電単価', '売電とのバランス', '蓄電池の充放電時間'],
  },
  'daytime-home': {
    label: '日中の電力使用が多い家庭',
    description: '在宅時間が長いため、昼間の料金単価と使い方が合っているかを確認してみましょう。',
    checkPoints: ['昼間料金', '時間帯別プラン', '在宅時間の使用量'],
  },
  standard: {
    label: '一般的な電力利用の家庭',
    description: 'まずは現在の契約内容と、毎月の料金の内訳を確認してみましょう。',
    checkPoints: ['現在の契約プラン', '基本料金・電力量料金', '通常料金'],
  },
}
