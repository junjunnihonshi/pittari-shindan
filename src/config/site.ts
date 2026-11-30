/**
 * サイト全体の基本設定。
 * 公開前に url と operator を必ず自分の情報に書き換えてください。
 */
export const site = {
  /** サイト名 */
  name: '固定費ピッタリ診断',
  /** キャッチコピー */
  tagline: '電気・ネット・スマホ・ガスをかんたん見直し',
  /** サイトの説明（トップページの meta description） */
  description:
    '毎月の固定費をかんたん診断。まずは電気代から、世帯人数や毎月の料金、在宅時間などをもとに見直し優先度を確認できます。無料・会員登録不要。',
  /**
   * 公開URL（末尾の / は不要）。canonical・OGP・sitemap.xml に使われます。
   * 例: 'https://pittari-shindan-navi.com'（旧: https://pittari-shindan.pages.dev）
   */
  url: 'https://pittari-shindan-navi.com',
  /** サイト共通のOGP画像（public/ に置いた画像のパス。例: '/ogp.png'）。空ならOGP画像なし */
  ogImage: '',
  /** X(Twitter) のアカウント（@なし）。空なら出力しません */
  twitter: '',
  /** 運営者情報 */
  operator: {
    name: 'ぴったり診断ナビ運営',
    /** お問い合わせ用メールアドレス。空なら表示しません */
    email: '',
    /**
     * お問い合わせフォーム（Googleフォーム等）のURL。
     * email と contactFormUrl がどちらも空の間は、お問い合わせページをフッター・sitemap・他ページからの案内に出さず、noindex にします
     */
    contactFormUrl: '',
  },
  /** 広告表記（ヘッダー直下に表示） */
  adNotice: '当サイトはアフィリエイト広告を利用しています。',
  /** Amazonアソシエイト・プログラムの規約で定められた表記（フッター・広告掲載について・プライバシーポリシーに表示） */
  amazonAssociateNotice: 'Amazonのアソシエイトとして、ぴったり診断ナビは適格販売により収入を得ています。',
  /** 結果画面の価格・在庫に関する注意書き */
  priceNotice: '掲載情報は変更されている場合があります。最新情報は販売サイトをご確認ください。',
} as const

/** お問い合わせ先（メールアドレスかフォーム）が設定されているか */
export const hasContact = Boolean(site.operator.email || site.operator.contactFormUrl)
