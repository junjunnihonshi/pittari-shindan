/**
 * バナー広告（A8.net）の素材データ。表示する枠・順番の判定は src/lib/banners.ts。
 * html は A8.net の管理画面の広告コード（通常広告用）を転記したもの。一文字も変えずに出力する（リンク・画像・計測用画像・属性を改変しない）。
 * 公開の切り替えは3段階：素材（organicEnabled / paidEnabled）・案件（bannerPrograms）・掲載場所（bannerPlacements）。すべて true のときだけ表示する。
 * クリック率・EPC などの数値は利用者に見せないため、ここには持たない。
 */
export type BannerCategory = 'internet' | 'electricity'
/**
 * 掲載場所。side_* は本文の左右の余白（1：入口の説明 / 結果、2：回線タイプの比較表、3：よくある質問）、
 * entry_inline は診断開始CTAの下、body_inline は比較表の下、body_inline_2 はよくある質問の下、result_bottom(_2) は結果の下
 */
export type BannerPlacement =
  | 'side_left'
  | 'side_right'
  | 'side_left_2'
  | 'side_right_2'
  | 'side_left_3'
  | 'side_right_3'
  | 'entry_inline'
  // ネット回線診断の診断前：ファーストビュー直下（PC 最大3・スマホ最大2）と、診断説明の後（PC 最大2・スマホ最大1）
  | 'entry_fv_1'
  | 'entry_fv_2'
  | 'entry_fv_3'
  | 'entry_intro_1'
  | 'entry_intro_2'
  | 'body_inline'
  | 'body_inline_2'
  | 'result_bottom'
  | 'result_bottom_2'
  // 固定費見直しコラムの記事（/columns/fixed-cost/<slug>/）：本文の左右の余白と、本文の後半
  | 'column_left'
  | 'column_right'
  | 'column_inline'
  | 'column_inline_upper'
  | 'column_bottom'
  // 商品選び診断の一覧（/diagnosis/）：①ヒーロー後 ②暮らし後 ③デジタル前 ④全診断一覧の下（PC 最大2素材の横並び・スマホ1素材）
  | 'catalog_1'
  | 'catalog_2'
  | 'catalog_3'
  | 'catalog_4'
  // 商品の選び方コラム（/column/<slug>/）：上部CTAの後・中間CTAの後・末尾CTAの後（デジタルの記事だけ。PC 最大2素材・スマホ1素材）
  | 'product_column_top'
  | 'product_column_mid'
  | 'product_column_end'

export interface BannerCreative {
  /** 案件キーと素材IDを合わせた一意のID */
  id: string
  /** 既存の案件ID（internetOffers の id）。同じ案件のバナーを同時に出さない判定にも使う */
  offerId: string
  category: BannerCategory
  /** A8.net のプログラムID（広告コードの mid の先頭と一致する） */
  programId: string
  /** A8.net の素材ID（案件の中でだけ一意） */
  materialId: string
  width: number
  height: number
  html: string
  /** 自然検索用ページで表示してよい（掲載条件を確認済み） */
  organicEnabled: boolean
  /** 有料広告からの流入専用ページで表示してよい（有料流入・バナー掲載の条件を確認済み） */
  paidEnabled: boolean
  /** 無効にしている理由（管理用。画面には出さない） */
  holdReason?: string
  /**
   * テキスト広告（width・height は 0）。サイズで選ぶバナー枠には入らない。
   * columnSlugs があればそのコラム記事のテキスト枠（本文前半）だけ、なければ案件カード（internetOffers の affiliateHtml）で使う
   */
  kind?: 'text'
  /** この素材を出してよいコラム記事（slug）。指定した素材は診断ページ・ほかの記事には出さない */
  columnSlugs?: string[]
  /** 広告枠の外側に出す注記（広告 HTML は変えない） */
  notes?: string[]
}

/**
 * 診断結果の案件（internetOffers）には入れず、広告カタログだけで扱う案件。
 * serviceGroup：同じサービスの別申込窓口（同じページ・同じ並びで既存案件と重ねて出さない）
 */
export const bannerOnlyOffers: Record<string, { name: string; serviceGroup?: string }> = {
  // プロバイダー（回線ではない）。通常の光回線の候補・順位には入れない
  'zoot-native': { name: 'ZOOT NATIVE' },
  // 既存の BIGLOBE光（offerId biglobe）とは別の申込窓口。素材は無効（キャッシュバック額・専用窓口を確認できないため）
  'biglobe-aun': { name: 'BIGLOBE光（アウンカンパニー）', serviceGroup: 'biglobe' },
}

export const bannerCreatives: BannerCreative[] = [
  {
    id: 'biglobe-hikari-006',
    offerId: 'biglobe',
    category: 'internet',
    programId: 's00000000040016',
    materialId: '006',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1SBLE+B4+2NAN35" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www20.a8.net/svt/bgt?aid=261201419003&wid=001&eno=01&mid=s00000000040016006000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www11.a8.net/0.gif?a8mat=4BIGAZ+1SBLE+B4+2NAN35" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'biglobe-hikari-018',
    offerId: 'biglobe',
    category: 'internet',
    programId: 's00000000040016',
    materialId: '018',
    width: 660,
    height: 533,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1SBLE+B4+2ND7OH" rel="nofollow">
<img border="0" width="660" height="533" alt="" src="https://www20.a8.net/svt/bgt?aid=261201419003&wid=001&eno=01&mid=s00000000040016018000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www15.a8.net/0.gif?a8mat=4BIGAZ+1SBLE+B4+2ND7OH" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'biglobe-wimax-024',
    offerId: 'biglobe-wimax',
    category: 'internet',
    programId: 's00000000040014',
    materialId: '024',
    width: 120,
    height: 120,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+18NJ5E+B4+2BHTVL" rel="nofollow">
<img border="0" width="120" height="120" alt="" src="https://www26.a8.net/svt/bgt?aid=261202444075&wid=001&eno=01&mid=s00000000040014024000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BIH3G+18NJ5E+B4+2BHTVL" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'biglobe-wimax-074',
    offerId: 'biglobe-wimax',
    category: 'internet',
    programId: 's00000000040014',
    materialId: '074',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+18NJ5E+B4+2BSJOH" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www21.a8.net/svt/bgt?aid=261202444075&wid=001&eno=01&mid=s00000000040014074000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=4BIH3G+18NJ5E+B4+2BSJOH" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'au-next-004',
    offerId: 'au-hikari',
    category: 'internet',
    programId: 's00000014546021',
    materialId: '004',
    width: 468,
    height: 60,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+51L8AA+348K+3H1VWH" rel="nofollow">
<img border="0" width="468" height="60" alt="" src="https://www27.a8.net/svt/bgt?aid=261202444305&wid=001&eno=01&mid=s00000014546021004000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=4BIH3G+51L8AA+348K+3H1VWH" alt="">`,
    organicEnabled: false,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: false,
    holdReason: '結果カードでは au・UQ mobile 利用者だけに表示する案件のため。バナー枠では携帯会社の条件を判定できないので保留',
  },
  {
    id: 'au-next-006',
    offerId: 'au-hikari',
    category: 'internet',
    programId: 's00000014546021',
    materialId: '006',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+51L8AA+348K+3H2BC1" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www22.a8.net/svt/bgt?aid=261202444305&wid=001&eno=01&mid=s00000014546021006000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www18.a8.net/0.gif?a8mat=4BIH3G+51L8AA+348K+3H2BC1" alt="">`,
    organicEnabled: false,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: false,
    holdReason: '結果カードでは au・UQ mobile 利用者だけに表示する案件のため。バナー枠では携帯会社の条件を判定できないので保留',
  },
  {
    id: 'otegaru-hikari-006',
    offerId: 'otegaru',
    category: 'internet',
    programId: 's00000022354001',
    materialId: '006',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+2Z61O2+4SHG+5ZMCH" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www28.a8.net/svt/bgt?aid=261202444180&wid=001&eno=01&mid=s00000022354001006000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIH3G+2Z61O2+4SHG+5ZMCH" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'softbank-air-008',
    offerId: 'softbank-air',
    category: 'internet',
    programId: 's00000017059003',
    materialId: '008',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+28YZ1U+3NMM+HWPVL" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www23.a8.net/svt/bgt?aid=261201419136&wid=001&eno=01&mid=s00000017059003008000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www14.a8.net/0.gif?a8mat=4BIGAZ+28YZ1U+3NMM+HWPVL" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'gmo-hikari-032',
    offerId: 'gmo-hikari',
    category: 'internet',
    programId: 's00000000018040',
    materialId: '032',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1ELV76+50+6MC8W1" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www27.a8.net/svt/bgt?aid=261201419085&wid=001&eno=01&mid=s00000000018040032000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=4BIGAZ+1ELV76+50+6MC8W1" alt="">`,
    organicEnabled: false,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: false,
    holdReason: '素材の商品が「とくとくBB光 mini」で、既存の GMO光アクセス案件と商品・適用条件の一致を確認できていないため保留',
  },
  {
    id: 'gmo-wimax-192',
    offerId: 'gmo-wimax',
    category: 'internet',
    programId: 's00000000018021',
    materialId: '192',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1KK78Y+50+3I66IP" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www21.a8.net/svt/bgt?aid=261201419095&wid=001&eno=01&mid=s00000000018021192000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www15.a8.net/0.gif?a8mat=4BIGAZ+1KK78Y+50+3I66IP" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: false,
  },
  {
    id: 'freemax-008',
    offerId: 'freemax',
    category: 'internet',
    programId: 's00000016921004',
    materialId: '008',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+4OHOZ6+3MKA+NV1XD" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www26.a8.net/svt/bgt?aid=261202444283&wid=001&eno=01&mid=s00000016921004008000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIH3G+4OHOZ6+3MKA+NV1XD" alt="">`,
    organicEnabled: false,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: false,
    holdReason: '素材の料金表記（月額4,363円・税込4,800円）が、公式サイトの料金表（月額5,170円）と一致しないため無効（2026-12-03 確認）',
  },
  {
    id: 'freemax-004',
    offerId: 'freemax',
    category: 'internet',
    programId: 's00000016921004',
    materialId: '004',
    width: 728,
    height: 90,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+4OHOZ6+3MKA+NU729" rel="nofollow">
<img border="0" width="728" height="90" alt="" src="https://www25.a8.net/svt/bgt?aid=261202444283&wid=001&eno=01&mid=s00000016921004004000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIH3G+4OHOZ6+3MKA+NU729" alt="">`,
    organicEnabled: false,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: false,
    holdReason: '素材の料金表記（月額4,363円・税込4,800円）が、公式サイトの料金表（月額5,170円）と一致しないため無効（2026-12-03 確認）',
  },
  {
    id: 'freemax-007',
    offerId: 'freemax',
    category: 'internet',
    programId: 's00000016921004',
    materialId: '007',
    width: 320,
    height: 50,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+4OHOZ6+3MKA+NUU7L" rel="nofollow">
<img border="0" width="320" height="50" alt="" src="https://www28.a8.net/svt/bgt?aid=261202444283&wid=001&eno=01&mid=s00000016921004007000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BIH3G+4OHOZ6+3MKA+NUU7L" alt="">`,
    organicEnabled: false,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: false,
    holdReason: '素材の料金表記（月額4,363円・税込4,800円）が、公式サイトの料金表（月額5,170円）と一致しないため無効（2026-12-03 確認）',
  },
  {
    id: 'biglobe-hikari-004',
    offerId: 'biglobe',
    category: 'internet',
    programId: 's00000000040016',
    materialId: '004',
    width: 468,
    height: 60,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1SBLE+B4+2NA7NL" rel="nofollow">
<img border="0" width="468" height="60" alt="" src="https://www26.a8.net/svt/bgt?aid=261201419003&wid=001&eno=01&mid=s00000000040016004000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIGAZ+1SBLE+B4+2NA7NL" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'softbank-air-004',
    offerId: 'softbank-air',
    category: 'internet',
    programId: 's00000017059003',
    materialId: '004',
    width: 468,
    height: 60,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+28YZ1U+3NMM+HVV0H" rel="nofollow">
<img border="0" width="468" height="60" alt="" src="https://www24.a8.net/svt/bgt?aid=261201419136&wid=001&eno=01&mid=s00000017059003004000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www14.a8.net/0.gif?a8mat=4BIGAZ+28YZ1U+3NMM+HVV0H" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  {
    id: 'softbank-air-009',
    offerId: 'softbank-air',
    category: 'internet',
    programId: 's00000017059003',
    materialId: '009',
    width: 234,
    height: 60,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+28YZ1U+3NMM+HWXLD" rel="nofollow">
<img border="0" width="234" height="60" alt="" src="https://www23.a8.net/svt/bgt?aid=261201419136&wid=001&eno=01&mid=s00000017059003009000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www11.a8.net/0.gif?a8mat=4BIGAZ+28YZ1U+3NMM+HWXLD" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入（/lp/internet/）でのバナー掲載条件は未確認のため、すべて無効
    paidEnabled: true,
  },
  // 電気代診断（自然検索）用：エネチェンジ（A8 プログラム s00000020286001）。成果条件・否認条件は 2026-12-05 に確認済み（新規個人・WEB申込後45日以内の切替完了が成果対象。法人・クーポン利用・外部サイト申込・キャンセルは対象外。本人申込・ポイントサイト・リスティングは不可）。掲載は電気代診断の自然検索向けの結果・バナー枠だけ
  {
    id: 'enechange-006',
    offerId: 'enechange',
    category: 'electricity',
    programId: 's00000020286001',
    materialId: '006',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BGXIO+39AEYA+4CJ0+5ZMCH" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www28.a8.net/svt/bgt?aid=261130416197&wid=001&eno=01&mid=s00000020286001006000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=4BGXIO+39AEYA+4CJ0+5ZMCH" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入ページ・ネット回線関連には出さない
    paidEnabled: false,
  },
  {
    id: 'enechange-015',
    offerId: 'enechange',
    category: 'electricity',
    programId: 's00000020286001',
    materialId: '015',
    width: 468,
    height: 60,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BGXIO+39AEYA+4CJ0+61JSH" rel="nofollow">
<img border="0" width="468" height="60" alt="" src="https://www28.a8.net/svt/bgt?aid=261130416197&wid=001&eno=01&mid=s00000020286001015000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www14.a8.net/0.gif?a8mat=4BGXIO+39AEYA+4CJ0+61JSH" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入ページ・ネット回線関連には出さない
    paidEnabled: false,
  },
  {
    id: 'enechange-019',
    offerId: 'enechange',
    category: 'electricity',
    programId: 's00000020286001',
    materialId: '019',
    width: 300,
    height: 250,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BGXIO+39AEYA+4CJ0+62ENL" rel="nofollow">
<img border="0" width="300" height="250" alt="" src="https://www25.a8.net/svt/bgt?aid=261130416197&wid=001&eno=01&mid=s00000020286001019000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BGXIO+39AEYA+4CJ0+62ENL" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入ページ・ネット回線関連には出さない
    paidEnabled: false,
  },
  {
    id: 'enechange-016',
    offerId: 'enechange',
    category: 'electricity',
    programId: 's00000020286001',
    materialId: '016',
    width: 468,
    height: 60,
    html: `<a href="https://px.a8.net/svt/ejp?a8mat=4BGXIO+39AEYA+4CJ0+61RI9" rel="nofollow">
<img border="0" width="468" height="60" alt="" src="https://www27.a8.net/svt/bgt?aid=261130416197&wid=001&eno=01&mid=s00000020286001016000&mc=1"></a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BGXIO+39AEYA+4CJ0+61RI9" alt="">`,
    organicEnabled: true,
    // 有料広告からの流入ページ・ネット回線関連には出さない
    paidEnabled: false,
  },
  // 2026-12-10 の新規5案件・18素材（DTI光・ZOOT NATIVE・コミュファ光・Fon光・BIGLOBE光（アウンカンパニー））。広告専用LP（paidEnabled）はリスティング条件の確認まで全件 OFF
  {
    id: 'dti-hikari-007',
    offerId: 'dti-hikari',
    category: 'internet',
    programId: 's00000008091019',
    materialId: '007',
    width: 300,
    height: 250,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+355UY9\" rel=\"nofollow\">\n<img border=\"0\" width=\"300\" height=\"250\" alt=\"\" src=\"https://www21.a8.net/svt/bgt?aid=261209565026&wid=001&eno=01&mid=s00000008091019007000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www12.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+355UY9\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「月額基本料2,900円〜（税込3,190円）〜」が公式（dream.jp/ftth/dti/・/prm/dtihikari/）に無い（2026-12-10 確認）',
  },
  {
    id: 'dti-hikari-002',
    offerId: 'dti-hikari',
    category: 'internet',
    programId: 's00000008091019',
    materialId: '002',
    kind: 'text',
    width: 0,
    height: 0,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+356XJ6\" rel=\"nofollow\">最低利用期間も違約金もないお得なインターネット回線は「DTI 光」</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www15.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+356XJ6\" alt=\"\">",
    // 結果カード・掲載サービス一覧のテキスト広告（internetOffers の dti-hikari の affiliateHtml と同一）。利用規約第16条「本サービスには、最低利用期間はありません」・契約解除料の規定なし（2026-12-10 確認）。工事費の分割残額は別（カードに明記）
    organicEnabled: true,
    paidEnabled: false,
  },
  {
    id: 'dti-hikari-008',
    offerId: 'dti-hikari',
    category: 'internet',
    programId: 's00000008091019',
    materialId: '008',
    width: 320,
    height: 50,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+3562O1\" rel=\"nofollow\">\n<img border=\"0\" width=\"320\" height=\"50\" alt=\"\" src=\"https://www20.a8.net/svt/bgt?aid=261209565026&wid=001&eno=01&mid=s00000008091019008000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www10.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+3562O1\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「月額基本料2,900円〜（税込3,190円）〜」が公式（dream.jp/ftth/dti/・/prm/dtihikari/）に無い（2026-12-10 確認）',
  },
  {
    id: 'dti-hikari-004',
    offerId: 'dti-hikari',
    category: 'internet',
    programId: 's00000008091019',
    materialId: '004',
    kind: 'text',
    width: 0,
    height: 0,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+356PTE\" rel=\"nofollow\">DTIの光回線サービス「DTI 光」は最低利用期間も違約金もなし！</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www19.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+356PTE\" alt=\"\">",
    // 解約・乗り換えのコラムのテキスト枠だけ。根拠は dti-hikari-002 と同じ
    organicEnabled: true,
    paidEnabled: false,
    columnSlugs: ['internet-cancellation-fee-balance','internet-switching-order'],
    notes: [
      '最低利用期間はありませんが、工事費の分割払いの途中で解約すると、残りの工事費をまとめて支払います。',
      '提供エリア・月額料金はリンク先で確認してください。',
    ],
  },
  {
    id: 'zoot-native-012',
    offerId: 'zoot-native',
    category: 'internet',
    programId: 's00000001004013',
    materialId: '012',
    width: 300,
    height: 250,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25GX8H\" rel=\"nofollow\">\n<img border=\"0\" width=\"300\" height=\"250\" alt=\"\" src=\"https://www20.a8.net/svt/bgt?aid=261210566360&wid=001&eno=01&mid=s00000001004013012000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www13.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25GX8H\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「混雑しない。遅くならない。」が公式の「通信速度はベストエフォートであり、品質の保証はありません」と整合しない（2026-12-10 確認）',
  },
  {
    id: 'zoot-native-009',
    offerId: 'zoot-native',
    category: 'internet',
    programId: 's00000001004013',
    materialId: '009',
    width: 728,
    height: 90,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25GA35\" rel=\"nofollow\">\n<img border=\"0\" width=\"728\" height=\"90\" alt=\"\" src=\"https://www29.a8.net/svt/bgt?aid=261210566360&wid=001&eno=01&mid=s00000001004013009000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www19.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25GA35\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「混雑しない。遅くならない。」が公式の「通信速度はベストエフォートであり、品質の保証はありません」と整合しない（2026-12-10 確認）',
  },
  {
    id: 'zoot-native-003',
    offerId: 'zoot-native',
    category: 'internet',
    programId: 's00000001004013',
    materialId: '003',
    kind: 'text',
    width: 0,
    height: 0,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25EKCY\" rel=\"nofollow\">速度重視の新規格のインターネット。最大2カ月の無料体験。</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www19.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25EKCY\" alt=\"\">",
    // 速度低下・IPv6 のコラムのテキスト枠だけ。公式 interlink.or.jp/service/zootnative/・price・rule・taiken で確認（2026-12-10）
    organicEnabled: true,
    paidEnabled: false,
    columnSlugs: ['internet-slow-at-night', 'provider-only-switch'],
    notes: [
      'フレッツ光（光ネクスト・光クロス）向けのプロバイダーです。フレッツ光の回線料金は別にかかります。',
      'DS-Lite対応ルーター（またはNTTのホームゲートウェイと有料オプション）が必要です。',
      '無料体験（サービス開始日の翌月末日まで）の終了後は、退会しない限り有料（月額1,100円・税込）で続きます。',
      '通信速度は保証されません（ベストエフォート）。',
    ],
  },
  {
    id: 'zoot-native-010',
    offerId: 'zoot-native',
    category: 'internet',
    programId: 's00000001004013',
    materialId: '010',
    width: 336,
    height: 280,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+5YC2K2+7QW+25GHSX\" rel=\"nofollow\">\n<img border=\"0\" width=\"336\" height=\"280\" alt=\"\" src=\"https://www22.a8.net/svt/bgt?aid=261210566360&wid=001&eno=01&mid=s00000001004013010000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www13.a8.net/0.gif?a8mat=4BIND2+5YC2K2+7QW+25GHSX\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「混雑しない。遅くならない。」が公式の「通信速度はベストエフォートであり、品質の保証はありません」と整合しない（2026-12-10 確認）',
  },
  {
    id: 'commufa-008',
    offerId: 'commufa',
    category: 'internet',
    programId: 's00000017718071',
    materialId: '008',
    width: 100,
    height: 100,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQRH8H\" rel=\"nofollow\">\n<img border=\"0\" width=\"100\" height=\"100\" alt=\"\" src=\"https://www23.a8.net/svt/bgt?aid=261210566515&wid=001&eno=01&mid=s00000017718071008000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www19.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQRH8H\" alt=\"\">",
    // 訴求（乗りかえ時の契約解除料等の全額還元・新規の初期費用0円）は代理店サイト commufa.shinseikatsu-portal.jp で確認（2026-12-10）。100×100 の枠は既存に無いため、現状は表示されない
    organicEnabled: true,
    paidEnabled: false,
    notes: [
      '愛知・岐阜・三重・静岡・長野の一部地域限定',
    ],
  },
  {
    id: 'commufa-002',
    offerId: 'commufa',
    category: 'internet',
    programId: 's00000017718071',
    materialId: '002',
    kind: 'text',
    width: 0,
    height: 0,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQPZ82\" rel=\"nofollow\">超高速インターネットが1年間ずっと月額980円〜！【コミュファ光】</a>\n\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www14.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQPZ82\" alt=\"\">",
    // 「その他の比較候補」・掲載サービス一覧のテキスト広告（internetOffers の commufa の affiliateHtml と同一）。代理店サイトの 1年間980円キャンペーン（ホーム1G 1年目980円・2年目以降5,170円 税込）と一致（2026-12-10 確認）
    organicEnabled: true,
    paidEnabled: false,
    // コラムは独自回線と光コラボの比較記事の本文前半だけ。注記は案件カード（internetOffers の commufa の compare.check）と同じ地域・キャンペーン条件
    columnSlugs: ['private-fiber-vs-hikari-collab'],
    notes: [
      '提供エリアは愛知・岐阜・三重・静岡・長野の一部地域です。お住まいが提供エリアかはリンク先で確認してください。',
      '「1年間980円キャンペーン」はホーム1Gの場合、1年目 月額980円・2年目以降 月額5,170円（税込）で、指定のWEBページからの新規申込などが条件です。他社からの乗りかえ特典（光乗りかえキャンペーン2）とは併用できません（2026年12月確認）。',
    ],
  },
  {
    id: 'commufa-009',
    offerId: 'commufa',
    category: 'internet',
    programId: 's00000017718071',
    materialId: '009',
    width: 300,
    height: 250,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQROY9\" rel=\"nofollow\">\n<img border=\"0\" width=\"300\" height=\"250\" alt=\"\" src=\"https://www27.a8.net/svt/bgt?aid=261210566515&wid=001&eno=01&mid=s00000017718071009000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www11.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQROY9\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「中部5県でイチバン選ばれている（MM総研 2023年3月末時点）」を確認できない（代理店サイト・公式に記載なし。2026-12-10）',
  },
  {
    id: 'commufa-007',
    offerId: 'commufa',
    category: 'internet',
    programId: 's00000017718071',
    materialId: '007',
    width: 468,
    height: 60,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQR9IP\" rel=\"nofollow\">\n<img border=\"0\" width=\"468\" height=\"60\" alt=\"\" src=\"https://www27.a8.net/svt/bgt?aid=261210566515&wid=001&eno=01&mid=s00000017718071007000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www16.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQR9IP\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「中部5県でイチバン選ばれている（MM総研 2023年3月末時点）」を確認できない（代理店サイト・公式に記載なし。2026-12-10）',
  },
  {
    id: 'fon-hikari-009',
    offerId: 'fon-hikari',
    category: 'internet',
    programId: 's00000023877001',
    materialId: '009',
    width: 300,
    height: 250,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+AJUKQA+548I+609HT\" rel=\"nofollow\">\n<img border=\"0\" width=\"300\" height=\"250\" alt=\"\" src=\"https://www21.a8.net/svt/bgt?aid=261210566638&wid=001&eno=01&mid=s00000023877001009000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www17.a8.net/0.gif?a8mat=4BIND2+AJUKQA+548I+609HT\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '画像の「月額¥3,980（税抜）・税込¥4,378」は旧料金（2026/6/9 までの申込分。現在は税込4,928円）（fon.ne.jp/fon-hikari/ 2026-12-10 確認）',
  },
  {
    id: 'fon-hikari-002',
    offerId: 'fon-hikari',
    category: 'internet',
    programId: 's00000023877001',
    materialId: '002',
    kind: 'text',
    width: 0,
    height: 0,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+AJUKQA+548I+5Z6WY\" rel=\"nofollow\">下り最大2Gbpsの超高速光回線【Fon光】</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www17.a8.net/0.gif?a8mat=4BIND2+AJUKQA+548I+5Z6WY\" alt=\"\">",
    // 「その他の比較候補」・掲載サービス一覧のテキスト広告（internetOffers の fon-hikari の affiliateHtml と同一）。「下り最大2Gbps」は公式 FAQ と一致（技術規格上の最大値・速度保障なし。fon.ne.jp/fon-hikari/faq・/area 2026-12-10 確認）
    organicEnabled: true,
    paidEnabled: false,
  },
  {
    id: 'fon-hikari-003',
    offerId: 'fon-hikari',
    category: 'internet',
    programId: 's00000023877001',
    materialId: '003',
    kind: 'text',
    width: 0,
    height: 0,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+AJUKQA+548I+5ZMCI\" rel=\"nofollow\">2Gbpsを安く使いたいならFon光</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www12.a8.net/0.gif?a8mat=4BIND2+AJUKQA+548I+5ZMCI\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: '「2Gbpsを安く使いたいなら」の比較根拠が公式に無い（2026-12-10 確認）',
  },
  {
    id: 'biglobe-aun-006',
    offerId: 'biglobe-aun',
    category: 'internet',
    programId: 's00000016275008',
    materialId: '006',
    width: 300,
    height: 250,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+BH6ULU+3HKU+1BNYOX\" rel=\"nofollow\">\n<img border=\"0\" width=\"300\" height=\"250\" alt=\"\" src=\"https://www23.a8.net/svt/bgt?aid=261210566694&wid=001&eno=01&mid=s00000016275008006000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www19.a8.net/0.gif?a8mat=4BIND2+BH6ULU+3HKU+1BNYOX\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: 'キャッシュバック額（画像 最大50,000円・A8のPR文 最大45,000円）と、アウンカンパニーの専用申込窓口の条件を確認できない（2026-12-10）',
  },
  {
    id: 'biglobe-aun-004',
    offerId: 'biglobe-aun',
    category: 'internet',
    programId: 's00000016275008',
    materialId: '004',
    width: 468,
    height: 60,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+BH6ULU+3HKU+1BNJ9D\" rel=\"nofollow\">\n<img border=\"0\" width=\"468\" height=\"60\" alt=\"\" src=\"https://www26.a8.net/svt/bgt?aid=261210566694&wid=001&eno=01&mid=s00000016275008004000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www16.a8.net/0.gif?a8mat=4BIND2+BH6ULU+3HKU+1BNJ9D\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: 'キャッシュバック額（画像 最大50,000円・A8のPR文 最大45,000円）と、アウンカンパニーの専用申込窓口の条件を確認できない（2026-12-10）',
  },
  {
    id: 'biglobe-aun-007',
    offerId: 'biglobe-aun',
    category: 'internet',
    programId: 's00000016275008',
    materialId: '007',
    width: 234,
    height: 60,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+BH6ULU+3HKU+1BO6EP\" rel=\"nofollow\">\n<img border=\"0\" width=\"234\" height=\"60\" alt=\"\" src=\"https://www23.a8.net/svt/bgt?aid=261210566694&wid=001&eno=01&mid=s00000016275008007000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www12.a8.net/0.gif?a8mat=4BIND2+BH6ULU+3HKU+1BO6EP\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: 'キャッシュバック額（画像 最大50,000円・A8のPR文 最大45,000円）と、アウンカンパニーの専用申込窓口の条件を確認できない（2026-12-10）',
  },
  // Looopでんき（A8 プログラム s00000020901002、提携 2026-12-15 承認済み）。結果カードは C0IZM（electricityOffers の looop）。ここの4素材は登録のみで OFF（2026-12-16 指定）
  {
    id: 'looop-122',
    offerId: 'looop',
    category: 'electricity',
    programId: 's00000020901002',
    materialId: '122',
    width: 728,
    height: 90,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BGXIO+3NKTGY+4H9U+CMTGH\" rel=\"nofollow\">\n<img border=\"0\" width=\"728\" height=\"90\" alt=\"\" src=\"https://www24.a8.net/svt/bgt?aid=261130416221&wid=001&eno=01&mid=s00000020901002122000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www13.a8.net/0.gif?a8mat=4BGXIO+3NKTGY+4H9U+CMTGH\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: "CMTGH（728×90）：2026-12-16 指定で OFF（掲載候補。既存枠の条件を確認してから）",
  },
  {
    id: 'looop-COJ6Q',
    offerId: 'looop',
    category: 'electricity',
    programId: 's00000020901002',
    materialId: 'COJ6Q',
    kind: 'text',
    width: 0,
    height: 0,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BGXIO+3NKTGY+4H9U+COJ6Q\" rel=\"nofollow\">即日開通【Looopでんき】</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www10.a8.net/0.gif?a8mat=4BGXIO+3NKTGY+4H9U+COJ6Q\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: "COJ6Q（テキスト「即日開通」）：即日開通を保証する表現になるため非表示（2026-12-16 指定）",
  },
  {
    id: 'looop-029',
    offerId: 'looop',
    category: 'electricity',
    programId: 's00000020901002',
    materialId: '029',
    width: 300,
    height: 250,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BGXIO+3NKTGY+4H9U+C2VV5\" rel=\"nofollow\">\n<img border=\"0\" width=\"300\" height=\"250\" alt=\"\" src=\"https://www20.a8.net/svt/bgt?aid=261130416221&wid=001&eno=01&mid=s00000020901002029000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www15.a8.net/0.gif?a8mat=4BGXIO+3NKTGY+4H9U+C2VV5\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: "C2VV5（300×250）：2026-12-16 指定で OFF（掲載候補。既存枠の条件を確認してから）",
  },
  {
    id: 'looop-042',
    offerId: 'looop',
    category: 'electricity',
    programId: 's00000020901002',
    materialId: '042',
    width: 120,
    height: 60,
    html: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BGXIO+3NKTGY+4H9U+C5O69\" rel=\"nofollow\">\n<img border=\"0\" width=\"120\" height=\"60\" alt=\"\" src=\"https://www20.a8.net/svt/bgt?aid=261130416221&wid=001&eno=01&mid=s00000020901002042000&mc=1\"></a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www10.a8.net/0.gif?a8mat=4BGXIO+3NKTGY+4H9U+C5O69\" alt=\"\">",
    organicEnabled: false,
    paidEnabled: false,
    holdReason: "C5O69（120×60）：登録のみで非表示（2026-12-16 指定）",
  },
]

/**
 * 2026-12-03 の資料のうち、取り込んでいない素材（管理用の記録）
 * - BIGLOBE WiMAX 024（s00000000040014024000）：既存の biglobe-wimax-024 と同じ素材・同じ a8mat（計測用サーバー名だけ違う）。重複のため既存を維持
 * - s00000021322002 の 015（250×250）・005（240×120）：a8mat が電気料金診断の「リミックスでんき」と同じプログラム。ネット回線ページには掲載しない
 * - s00000017675001 の 022（728×90）・008（320×50）：既存の案件と一致せず、案件名・掲載条件が未確認のため保留
 * - 2026-12-10 の新規5案件・18素材は bannerCreatives に登録済み（掲載状況・確認先は docs/maintenance/affiliate-batch-2026-12-10.md）
 */

/** 案件ごとの公開スイッチ（素材が有効でも、ここが false なら出さない） */
export const bannerPrograms: Record<string, { organic: boolean; paid: boolean }> = {
  biglobe: { organic: true, paid: true },
  'biglobe-wimax': { organic: true, paid: true },
  'au-hikari': { organic: false, paid: false },
  otegaru: { organic: true, paid: true },
  'softbank-air': { organic: true, paid: true },
  // 広告専用LP：バナー掲載の許可（2026-12-07 確認）。出すのは診断前の枠（FV直下・診断説明後）だけ
  // GMO の2案件は有料広告からの流入専用ページに出さない（リスティング広告 NG）
  'gmo-hikari': { organic: false, paid: false },
  'gmo-wimax': { organic: true, paid: false },
  // FreeMax+5G：有料広告からの流入専用ページへの掲載は保留（案件の追加もしない）
  freemax: { organic: true, paid: false },
  // エネチェンジ（電気代）：自然検索向けの電気代診断だけ。広告専用LP・有料流入には出さない
  enechange: { organic: true, paid: false },
  // Looopでんき：結果カード（C0IZM）だけ。バナー4素材は OFF のため案件のバナー掲載も OFF
  looop: { organic: false, paid: false },
  // 2026-12-10 の新規5案件：広告専用LP はリスティング条件の確認まで OFF。BIGLOBE光（アウン）は素材がすべて無効のため案件も OFF
  'dti-hikari': { organic: true, paid: false },
  'zoot-native': { organic: true, paid: false },
  commufa: { organic: true, paid: false },
  'fon-hikari': { organic: true, paid: false },
  'biglobe-aun': { organic: false, paid: false },
}

/**
 * カテゴリごとの掲載場所スイッチ（bannerPlacements に加えて確認する。false の場所にはそのカテゴリの素材を出さない）。
 * 電気代：診断開始前の枠・電気代コラムの枠は、A8 の追加掲載条件と掲載URL登録の要否を確認できるまで無効。結果下部（result_bottom）は従来どおり
 */
export const categoryPlacementSwitch: Partial<Record<BannerCategory, Partial<Record<BannerPlacement, boolean>>>> = {
  electricity: {
    entry_inline: false,
    entry_fv_1: false,
    entry_fv_2: false,
    entry_fv_3: false,
    entry_intro_1: false,
    entry_intro_2: false,
    column_left: false,
    column_right: false,
    column_inline: false,
    column_inline_upper: false,
    column_bottom: false,
    // 商品選び診断の一覧：エネチェンジの掲載許可は電気代診断だけのため出さない
    catalog_1: false,
    catalog_2: false,
    catalog_3: false,
    catalog_4: false,
    product_column_top: false,
    product_column_mid: false,
    product_column_end: false,
  },
}

/** 掲載場所ごとの公開スイッチ */
export const bannerPlacements: Record<BannerPlacement, { organic: boolean; paid: boolean }> = {
  side_left: { organic: true, paid: false },
  side_right: { organic: true, paid: false },
  side_left_2: { organic: true, paid: false },
  side_right_2: { organic: true, paid: false },
  side_left_3: { organic: true, paid: false },
  side_right_3: { organic: true, paid: false },
  entry_inline: { organic: true, paid: false },
  // 素材ごとの許可（organicEnabled / paidEnabled・案件の許可）が先に効く。広告専用ページは許可済み素材がある場合だけ出る
  entry_fv_1: { organic: true, paid: true },
  entry_fv_2: { organic: true, paid: true },
  entry_fv_3: { organic: true, paid: true },
  entry_intro_1: { organic: true, paid: true },
  entry_intro_2: { organic: true, paid: true },
  body_inline: { organic: true, paid: false },
  body_inline_2: { organic: true, paid: false },
  result_bottom: { organic: true, paid: false },
  result_bottom_2: { organic: true, paid: false },
  column_left: { organic: true, paid: false },
  column_right: { organic: true, paid: false },
  column_inline: { organic: true, paid: false },
  column_inline_upper: { organic: true, paid: false },
  column_bottom: { organic: true, paid: false },
  catalog_1: { organic: true, paid: false },
  catalog_2: { organic: true, paid: false },
  catalog_3: { organic: true, paid: false },
  catalog_4: { organic: true, paid: false },
  product_column_top: { organic: true, paid: false },
  product_column_mid: { organic: true, paid: false },
  product_column_end: { organic: true, paid: false },
}

/** 枠ごとに試す素材の順番（固定。表示のたびに入れ替えない）。許可・条件の確認が先で、この順は同じ条件のときだけ効く */
export const bannerPriority: string[] = [
  'biglobe-hikari-018',
  'gmo-hikari-032',
  'biglobe-wimax-074',
  'otegaru-hikari-006',
  'biglobe-hikari-006',
  'softbank-air-008',
  'au-next-006',
  'gmo-wimax-192',
  'biglobe-wimax-024',
  'au-next-004',
  'freemax-008',
  'freemax-004',
  'biglobe-hikari-004',
  'softbank-air-004',
  'freemax-007',
  'softbank-air-009',
]
