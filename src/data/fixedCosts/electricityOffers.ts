import type { ElectricityTypeId } from './electricityDiagnosis.ts'

/**
 * 電気の提携案件。
 * 公開するには、ASP の承認後に A8.net の広告コードを affiliateHtml に入れて enabled を true にする（どちらか一方だけでは表示されない）。
 * 成果報酬額は登録しない。将来管理用に追加する場合も、表示する案件や順番の判定には使わない。
 */
export type ElectricityOffer = {
  id: string
  name: string
  /** direct: 電力会社のプラン / comparison: 複数プランの比較サービス（direct とは別枠で表示） */
  kind: 'comparison' | 'direct'
  /** 画面に表示する説明（任意） */
  description?: string
  supportedTypes: ElectricityTypeId[]
  /** 対象外の都道府県名（例: '沖縄県'） */
  excludedPrefectures?: string[]
  /** A8.net が発行した広告コードの全体。リンク・リンク文字列・計測用の画像を含め、一文字も変えずに貼り付ける */
  affiliateHtml: string
  enabled: boolean
  /** 同じ kind の中で、大きいほど先に表示する。おすすめ順位ではなく、報酬額とも連動させない */
  priority: number
  /** 管理用メモ（画面には表示しない） */
  note: string
  /** 案件カードの表示（任意）：上部ラベル・サブタイトル・タグ・こんな方に・申し込み前に確認 */
  card?: {
    label: string
    tagline: string
    tags: string[]
    points: string[]
    check: string
    /** 説明文（任意。案件カードの本文に表示） */
    lead?: string
    /** 特徴（任意。公式サイトで確認できたことだけ） */
    features?: string[]
    /** 注意書き（任意。市場連動型の値上がりの可能性など） */
    caution?: string
    /** 広告リンクの前に出す案内（任意。A8 のリンク文字列は変えない） */
    ctaLabel?: string
  }
}

export const electricityOffers: ElectricityOffer[] = [
  {
    id: 'enechange',
    name: 'エネチェンジ',
    kind: 'comparison',
    supportedTypes: ['standard', 'daytime-home', 'all-electric', 'night-power-heavy', 'ev-home', 'solar-storage'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BGXIO+39AEYA+4CJ0+60H7M" rel="nofollow">国内最大級の電力比較サイト【エネチェンジ】はこちらから</a>
<img border="0" width="1" height="1" src="https://www13.a8.net/0.gif?a8mat=4BGXIO+39AEYA+4CJ0+60H7M" alt="">`,
    // 成果条件・否認条件は 2026-12-05 に確認済み（新規個人・WEB申込後45日以内の切替完了が成果対象。法人・クーポン利用・外部サイト申込・キャンセルは対象外。本人申込・ポイントサイト・リスティングは不可）。掲載は電気代診断の自然検索向けの結果・バナー枠だけ
    enabled: true,
    priority: 50,
    note: '全タイプ共通の比較出口。A8 素材 60H7M（テキスト）。',
    card: {
      label: '電力プランをまとめて比較',
      tagline: '複数の電力プランを比較して確認',
      tags: ['電力比較', '切替手続き', '自宅向け'],
      points: ['地域や使い方に合う電力プランを確認したい方', '切替手続きをまとめて比較したい方', '料金だけでなく特典や条件も見比べたい方'],
      check: '対象エリア・料金条件・特典内容',
    },
  },
  {
    id: 'looop',
    name: 'Looopでんき',
    kind: 'direct',
    description:
      '30分ごとの市場価格などに応じて料金が変動するプランです。電気を使う時間帯によって料金が変わるため、公式サイトで最新の料金条件をご確認ください。',
    // 市場連動型（30分ごとに電源料金単価が変動）：電気を使う時間帯を調整しやすいタイプだけに出す。
    // daytime-home：日中の在宅時間が長く、洗濯・食器洗いなどの時間を調整しやすい（2026-12-16 指定で日中在宅型だけ）。
    // EV自宅充電（使用量が大きく市場高騰の影響も大きい）・オール電化・太陽光蓄電池・一般（日中不在で適性を確認できない）には出さない。
    // 供給エリアは公式サイトで除外地域を確認できないため、都道府県では絞らない（沖縄電力エリアは別に基本料金がかかると公式に記載。カードで公式サイトの確認を促す）
    supportedTypes: ['daytime-home'],
    // A8.net プログラム s00000020901002（提携 2026-12-15・承認済み）。結果カードの素材：C0IZM（テキスト）。広告コードは一文字も変えない。
    // ほかの4素材（CMTGH・COJ6Q・C2VV5・C5O69）は bannerCatalog に登録して OFF
    affiliateHtml: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BGXIO+3NKTGY+4H9U+C0IZM\" rel=\"nofollow\">【Looopでんき】30分ごとに電源料金単価が変わる！</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www10.a8.net/0.gif?a8mat=4BGXIO+3NKTGY+4H9U+C0IZM\" alt=\"\">",
    enabled: true,
    priority: 40,
    note: '市場連動型。料金単価は時間帯・市場価格によって変動するため、必ず安くなる・基本料金0円・即日開通などの表現は禁止（家庭向けプランには基本料金がある）。成果条件：広告主新規・Web申込後90日以内の契約・供給開始。否認：キャンセル・紹介コード削除・リスティング違反。',
    // 文言は 2026-12-16 指定のもの。特徴は公式サイト（looop-denki.com/home/・/pr/smarttimeone/）で同じ内容を確認済み
    card: {
      label: '電気を使う時間帯を工夫したい方へ',
      tagline: '30分ごとに電源料金単価が変わる市場連動型プラン',
      tags: ['電力会社', '市場連動型', '自宅向け'],
      points: ['洗濯や食器洗いなど、家電を使う時間を調整できる方', '日中の在宅時間が長く、電気を使う時間をずらせる方'],
      check: '最新の料金体系・供給エリア・申込条件',
      lead: '電気を使う時間を少し変えるだけで、電気代を抑えられる可能性があります。洗濯や食器洗いなど、家電を使う時間を調整できる方に向いた電力サービスです。',
      features: ['30分ごとに電源料金単価が変動', '専用アプリで料金単価を確認', '解約手数料0円・契約期間の縛りなし'],
      caution: '※市場価格や電気の使用状況によっては、現在よりも電気料金が高くなる場合があります。',
      ctaLabel: '公式サイトで料金をチェック',
    },
  },
  {
    id: 'octopus',
    name: 'オクトパスエナジー',
    kind: 'direct',
    supportedTypes: ['standard', 'daytime-home', 'all-electric', 'night-power-heavy', 'ev-home'],
    excludedPrefectures: ['沖縄県'],
    affiliateHtml: '',
    enabled: false,
    priority: 30,
    note: '',
  },
  {
    id: 'idemitsu',
    name: 'idemitsuでんき',
    kind: 'direct',
    supportedTypes: ['all-electric', 'night-power-heavy', 'ev-home'],
    excludedPrefectures: ['沖縄県'],
    affiliateHtml: '',
    enabled: false,
    priority: 20,
    note: '',
  },
  {
    id: 'remix',
    name: 'リミックスでんき',
    kind: 'direct',
    description:
      '市場価格などに応じて電源調達調整費が変動する料金プランがあります。料金条件は公式サイトで最新情報をご確認ください。',
    supportedTypes: ['standard'],
    excludedPrefectures: ['沖縄県'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BGXIO+6F07HU+4KIS+BWVTE" rel="nofollow">	全世帯対象！毎月の電気代をおトクに！【リミックスでんき】</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BGXIO+6F07HU+4KIS+BWVTE" alt="">`,
    enabled: true,
    priority: 10,
    note: '料金が市場価格等の影響を受ける可能性があるため、節約を保証する表現は禁止。',
    // カードの文言は、上の説明文・対象タイプ（一般的な電力利用）・対象外地域（沖縄県）から作る。料金・節約額は書かない
    card: {
      label: 'あなたの条件で確認したい電力プラン',
      tagline: '電源調達調整費が変動する料金プラン',
      tags: ['電力会社', '自宅向け', '沖縄県は対象外'],
      points: ['一般的な電力利用の家庭で、料金プランを確認したい方', '市場価格などに応じて変動する料金の仕組みを確認したい方'],
      check: '電源調達調整費・料金条件',
    },
  },
]
