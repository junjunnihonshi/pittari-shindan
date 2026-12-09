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
]

/**
 * 2026-12-03 の資料のうち、取り込んでいない素材（管理用の記録）
 * - BIGLOBE WiMAX 024（s00000000040014024000）：既存の biglobe-wimax-024 と同じ素材・同じ a8mat（計測用サーバー名だけ違う）。重複のため既存を維持
 * - s00000021322002 の 015（250×250）・005（240×120）：a8mat が電気料金診断の「リミックスでんき」と同じプログラム。ネット回線ページには掲載しない
 * - s00000017675001 の 022（728×90）・008（320×50）：既存の案件と一致せず、案件名・掲載条件が未確認のため保留
 * - 2026-12-10 の新規5案件・18素材（DTI光・ZOOT NATIVE・コミュファ光・Fon光・BIGLOBE光（アウン））：全素材を公開保留。
 *   素材・保留理由・確認先は docs/maintenance/affiliate-batch-2026-12-10.md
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
