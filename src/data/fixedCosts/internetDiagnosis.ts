/** ネット回線診断の質問・タイプのデータ（判定ロジックは src/engine/internetDiagnosis.ts） */

/** この並び順は、点数が同じときの優先順でもある */
export const internetTypeIds = ['speed-fiber', 'balanced-fiber', 'cost-fiber', 'home-router', 'mobile-wifi'] as const

export type InternetDiagnosisType = (typeof internetTypeIds)[number]

export interface InternetOption {
  id: string
  label: string
  /** タイプごとの加点・減点 */
  scores: Partial<Record<InternetDiagnosisType, number>>
  /** この回答を選んだら、候補から必ず除外するタイプ */
  excludes?: InternetDiagnosisType[]
  /** 結果画面に「理由」として出す文。結果のタイプに加点した回答だけを表示する */
  reason?: string
}

export interface InternetQuestion {
  id: 'housing' | 'construction' | 'people' | 'usage' | 'gaming' | 'outside' | 'moving' | 'priority'
  /** 質問文を、改行してよい位置で分けたもの（Safari でも言葉の途中で改行させないため） */
  phrases: string[]
  options: InternetOption[]
}

export type InternetAnswers = Partial<Record<InternetQuestion['id'], string>>

export const internetQuestions: InternetQuestion[] = [
  {
    id: 'housing',
    phrases: ['現在のお住まいは', 'どちらですか？'],
    options: [
      {
        id: 'house',
        label: '戸建て',
        scores: { 'speed-fiber': 2, 'balanced-fiber': 1, 'cost-fiber': 1 },
        reason: '戸建てに住んでいる',
      },
      {
        id: 'apartment',
        label: '集合住宅',
        scores: { 'speed-fiber': 1, 'balanced-fiber': 2, 'cost-fiber': 2, 'home-router': 1, 'mobile-wifi': 1 },
        reason: '集合住宅に住んでいる',
      },
    ],
  },
  {
    id: 'construction',
    phrases: ['インターネット回線の', '工事は', 'できますか？'],
    options: [
      {
        id: 'yes',
        label: 'できる',
        scores: { 'speed-fiber': 3, 'balanced-fiber': 3, 'cost-fiber': 3 },
        reason: '回線工事ができる',
      },
      {
        id: 'no',
        label: 'できない',
        scores: { 'home-router': 4, 'mobile-wifi': 4 },
        excludes: ['speed-fiber', 'balanced-fiber', 'cost-fiber'],
        reason: '回線工事をしない条件を選んでいる',
      },
      {
        id: 'unknown',
        label: 'わからない',
        scores: { 'speed-fiber': 1, 'balanced-fiber': 1, 'cost-fiber': 1, 'home-router': 2, 'mobile-wifi': 2 },
        reason: '回線工事ができるかまだわからない',
      },
    ],
  },
  {
    id: 'people',
    phrases: ['インターネットを', '主に何人で', '使いますか？'],
    options: [
      {
        id: '1',
        label: '1人',
        scores: { 'cost-fiber': 2, 'home-router': 1, 'mobile-wifi': 2 },
        reason: '主に1人でインターネットを利用する',
      },
      {
        id: '2',
        label: '2人',
        scores: { 'balanced-fiber': 2, 'cost-fiber': 1, 'home-router': 1, 'mobile-wifi': 1 },
        reason: '主に2人でインターネットを利用する',
      },
      {
        id: '3-4',
        label: '3〜4人',
        scores: { 'speed-fiber': 2, 'balanced-fiber': 2 },
        reason: '3〜4人でインターネットを利用する',
      },
      {
        id: '5',
        label: '5人以上',
        scores: { 'speed-fiber': 3, 'balanced-fiber': 2 },
        reason: '5人以上でインターネットを利用する',
      },
    ],
  },
  {
    id: 'usage',
    phrases: ['インターネットを', 'どんな用途で', '使うことが', '多いですか？'],
    options: [
      {
        id: 'web',
        label: 'Web・SNSが中心',
        scores: { 'cost-fiber': 2, 'home-router': 2, 'mobile-wifi': 2 },
        reason: 'Web・SNSを中心に使う',
      },
      {
        id: 'video',
        label: '動画をよく見る',
        scores: { 'speed-fiber': 1, 'balanced-fiber': 2, 'home-router': 1 },
        reason: '動画をよく見る',
      },
      {
        id: 'work',
        label: '在宅勤務・Web会議が多い',
        scores: { 'speed-fiber': 2, 'balanced-fiber': 2, 'home-router': 1 },
        reason: '在宅勤務・Web会議が多い',
      },
      {
        id: 'heavy',
        label: 'ゲームや大容量通信が多い',
        scores: { 'speed-fiber': 4, 'balanced-fiber': 1 },
        reason: 'ゲームや大容量通信をよく使う',
      },
    ],
  },
  {
    id: 'gaming',
    phrases: ['オンラインゲームや', 'ライブ配信を', 'しますか？'],
    options: [
      {
        id: 'often',
        label: 'よくする',
        scores: { 'speed-fiber': 3, 'balanced-fiber': 1, 'home-router': -1, 'mobile-wifi': -2 },
        reason: 'オンラインゲームやライブ配信をよくする',
      },
      { id: 'rarely', label: 'ほとんどしない', scores: {} },
    ],
  },
  {
    id: 'outside',
    phrases: ['自宅の外でも', '同じ通信回線を', '使いたいですか？'],
    options: [
      { id: 'yes', label: '使いたい', scores: { 'mobile-wifi': 5 }, reason: '自宅の外でも利用したい' },
      {
        id: 'no',
        label: '自宅だけで使えればよい',
        scores: { 'home-router': 1, 'balanced-fiber': 1 },
        reason: '自宅だけで使えればよい',
      },
    ],
  },
  {
    id: 'moving',
    phrases: ['近いうちに', '引越す予定は', 'ありますか？'],
    options: [
      {
        id: '3months',
        label: '3か月以内',
        scores: { 'home-router': 3, 'mobile-wifi': 3 },
        reason: '近いうちに引越しを予定している',
      },
      {
        id: '1year',
        label: '1年以内',
        scores: { 'home-router': 1, 'mobile-wifi': 1, 'cost-fiber': 1 },
        reason: '1年以内に引越しを予定している',
      },
      {
        id: 'none',
        label: '予定はない',
        scores: { 'speed-fiber': 1, 'balanced-fiber': 1, 'cost-fiber': 1 },
        reason: '引越しの予定がない',
      },
    ],
  },
  {
    id: 'priority',
    phrases: ['ネット回線選びで、', 'いちばん', '重視したいことは？'],
    options: [
      {
        id: 'speed',
        label: '速度・安定性',
        scores: { 'speed-fiber': 4, 'balanced-fiber': 1 },
        reason: '速度・安定性を最も重視している',
      },
      {
        id: 'cost',
        label: '毎月の料金',
        scores: { 'cost-fiber': 4, 'balanced-fiber': 1, 'mobile-wifi': 1 },
        reason: '毎月の料金を最も重視している',
      },
      {
        id: 'easy',
        label: '工事なし・始めやすさ',
        scores: { 'home-router': 4, 'mobile-wifi': 3 },
        reason: '工事なし・始めやすさを最も重視している',
      },
      {
        id: 'balance',
        label: '速度と料金のバランス',
        scores: { 'balanced-fiber': 4, 'cost-fiber': 1, 'home-router': 1 },
        reason: '速度と料金のバランスを最も重視している',
      },
    ],
  },
]

export interface InternetTypeInfo {
  /** 結果の一番上に大きく表示する回線の種類 */
  line: string
  /** 回線の種類の下に出す一言を、改行してよい位置で分けたもの */
  lead: string[]
  /** タイプ名を、改行してよい位置で分けたもの */
  label: string[]
  description: string
  /** タイプの説明の下に出す、特徴の短いラベル */
  features: string[]
  checkPoints: string[]
}

export const internetTypes: Record<InternetDiagnosisType, InternetTypeInfo> = {
  'speed-fiber': {
    line: '光回線',
    lead: ['速度や安定性を', '大切にしたい方に', '合いやすいタイプです。'],
    label: ['速度・安定性重視の', '光回線タイプ'],
    description:
      '動画やオンラインゲーム、在宅勤務など、通信の速度や安定性を重視する使い方に向いています。光回線を中心に、提供エリアや建物条件を確認しましょう。',
    features: ['速度重視', '安定性', 'ゲーム・仕事'],
    checkPoints: ['提供エリア', '建物の回線設備', '最大速度だけでなく実際の利用環境'],
  },
  'balanced-fiber': {
    line: '光回線',
    lead: ['速度と料金の両方を', '見ながら選びたい方に', '合いやすいタイプです。'],
    label: ['バランス重視の', '光回線タイプ'],
    description:
      '速度・安定性と毎月の料金の両方を見ながら選びたいタイプです。複数の光回線について、月額料金や契約条件を比較しましょう。',
    features: ['光回線', '料金と速度', 'バランス重視'],
    checkPoints: ['月額料金', '通信方式・利用環境', '契約期間や解約条件'],
  },
  'cost-fiber': {
    line: '光回線',
    lead: ['毎月の料金を重視して', '選びたい方に', '合いやすいタイプです。'],
    label: ['料金重視の', '光回線タイプ'],
    description:
      '工事ができる環境で、毎月の料金を重視して光回線を選びたいタイプです。月額料金だけでなく、初期費用や契約条件も含めて確認しましょう。',
    features: ['光回線', '料金重視', '安定性も確認'],
    checkPoints: ['通常の月額料金', '初期費用', '解約時の条件'],
  },
  'home-router': {
    line: 'ホームルーター',
    lead: ['工事なしで、', '自宅中心に使いたい方に', '合いやすいタイプです。'],
    label: ['工事不要の', 'ホームルータータイプ'],
    description:
      '回線工事を避けたい場合や、できるだけ手軽に自宅のインターネットを始めたい場合に検討しやすいタイプです。利用場所での通信状況を確認しましょう。',
    features: ['工事不要', '自宅中心', '手軽に開始'],
    checkPoints: ['利用可能エリア', '自宅での電波状況', '契約期間・端末条件'],
  },
  'mobile-wifi': {
    line: 'モバイルWi-Fi',
    lead: ['自宅でも外出先でも', '使いたい方に', '合いやすいタイプです。'],
    label: ['持ち運びできる', 'Wi-Fiタイプ'],
    description:
      '自宅だけでなく外出先でもインターネットを使いたい場合に検討しやすいタイプです。利用エリアや通信条件、端末の使い方を確認しましょう。',
    features: ['持ち運び', '工事不要', '外出先でも'],
    checkPoints: ['利用可能エリア', '通信量・速度に関する条件', '端末の持ち運びや充電'],
  },
}
