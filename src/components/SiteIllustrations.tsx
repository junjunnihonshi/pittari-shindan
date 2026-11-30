/**
 * サイト共通の挿絵（すべて装飾用のインラインSVG。外部画像は使わない）。
 * 大きさは親要素の CSS で決める。
 */

const c = {
  ink: '#18343b',
  brand: '#16877d',
  brandDark: '#0d6962',
  brandMid: '#4fb3a4',
  brandLight: '#bfe5da',
  brandSoft: '#e4f6f1',
  blue: '#4d83d1',
  blueLight: '#cfe0f6',
  blueSoft: '#edf5ff',
  accent: '#e6a84f',
  accentDark: '#cf8d34',
  accentLight: '#f6d18f',
  cream: '#fff3d6',
  line: '#dce9e6',
  steel: '#5c7a80',
}

function Coin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-32 0v11a32 11 0 0 0 64 0V0Z" fill={c.accentDark} />
      <ellipse rx="32" ry="11" fill={c.accentLight} />
      <ellipse rx="22" ry="6.5" fill="none" stroke={c.accent} strokeWidth="2.5" />
    </g>
  )
}

/** トップページ：家・電球・請求書・グラフ・コイン・植物（暮らしを整えるイメージ） */
export function FixedCostHeroIllustration() {
  return (
    <svg viewBox="0 0 520 430" aria-hidden="true" focusable="false">
      <path
        d="M84 120C130 46 232 22 324 42c98 22 164 96 160 186-4 92-72 148-178 156-104 8-216-6-254-84-28-58-4-124 32-180Z"
        fill={c.brandSoft}
      />
      <circle cx="406" cy="92" r="42" fill={c.cream} />
      <circle cx="406" cy="92" r="27" fill={c.accentLight} />
      <path d="M266 92h66a16 16 0 0 0 2-32 27 27 0 0 0-51-7 20 20 0 0 0-17 39Z" fill="#fff" />
      <path d="M36 366c70-24 150-32 236-32s160 8 216 30c-46 30-130 44-222 44S76 396 36 366Z" fill={c.brandLight} />
      <path d="M96 372c52-12 110-16 172-16s124 4 168 16c-44 14-104 20-168 20s-128-6-172-20Z" fill="#a6d8ca" />

      {/* 家 */}
      <rect x="306" y="150" width="24" height="62" rx="4" fill={c.brandDark} />
      <rect x="302" y="144" width="32" height="12" rx="5" fill={c.ink} opacity=".75" />
      <rect x="176" y="210" width="168" height="156" rx="10" fill="#fff" />
      <path d="M306 210h38v146a10 10 0 0 1-10 10h-28Z" fill="#eef6f4" />
      <path d="M150 220 249 138a17 17 0 0 1 22 0l99 82c9 7 4 21-7 21H157c-11 0-16-14-7-21Z" fill={c.brand} />
      <path d="M260 134c4 0 8 1 11 4l99 82c9 7 4 21-7 21h-40Z" fill={c.brandDark} opacity=".45" />
      <circle cx="260" cy="197" r="20" fill="#fff" />
      <path d="m264 183-14 17h9l-3 13 14-18h-9Z" fill={c.accent} />
      <path d="M234 366v-50a26 26 0 0 1 52 0v50Z" fill={c.blue} />
      <path d="M243 366v-48a17 17 0 0 1 34 0v48Z" fill="#6b9ade" />
      <circle cx="270" cy="338" r="3" fill="#fff" />
      <rect x="226" y="364" width="68" height="8" rx="4" fill={c.line} />
      {[191, 297].map((x) => (
        <g key={x} transform={`translate(${x} 264)`}>
          <rect width="34" height="40" rx="8" fill={c.cream} stroke={c.accentLight} strokeWidth="3" />
          <path d="M17 2v36M2 20h30" stroke={c.accentLight} strokeWidth="3" />
        </g>
      ))}

      {/* 請求書 */}
      <g transform="translate(44 162) rotate(-7 52 70)">
        <path
          d="M4 18A14 14 0 0 1 18 4h76a14 14 0 0 1 14 14v128l-13-9-13 9-13-9-13 9-13-9-13 9-13-9-13 9Z"
          fill={c.ink}
          opacity=".07"
          transform="translate(0 7)"
        />
        <path d="M4 18A14 14 0 0 1 18 4h76a14 14 0 0 1 14 14v128l-13-9-13 9-13-9-13 9-13-9-13 9-13-9-13 9Z" fill="#fff" />
        <circle cx="31" cy="33" r="14" fill={c.blueSoft} />
        <path d="m33 23-9 12h6l-2 9 10-13h-7Z" fill={c.blue} />
        <rect x="54" y="25" width="38" height="6" rx="3" fill={c.blueLight} />
        <rect x="54" y="37" width="24" height="6" rx="3" fill={c.line} />
        <path d="M18 63h76M18 79h76" stroke={c.line} strokeWidth="5" strokeLinecap="round" />
        <rect x="18" y="94" width="30" height="7" rx="3.5" fill={c.line} />
        <rect x="58" y="92" width="36" height="12" rx="6" fill={c.brandMid} />
      </g>

      {/* ゆるやかなグラフ */}
      <g transform="translate(350 158)">
        <rect y="9" width="148" height="110" rx="20" fill={c.ink} opacity=".07" />
        <rect width="148" height="110" rx="20" fill="#fff" />
        <rect x="18" y="17" width="46" height="7" rx="3.5" fill={c.blueLight} />
        <circle cx="124" cy="21" r="6" fill={c.brandLight} />
        {[34, 26, 40, 30, 36].map((h, i) => (
          <rect key={i} x={18 + i * 24} y={92 - h} width="15" height={h} rx="5" fill={c.blueSoft} />
        ))}
        <path d="M20 66c12-14 20 4 34-4s18-20 34-12 20 10 36-6" fill="none" stroke={c.blue} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="124" cy="44" r="7" fill="#fff" stroke={c.blue} strokeWidth="4" />
      </g>

      {/* 電球 */}
      <circle cx="152" cy="103" r="43" fill={c.ink} opacity=".06" />
      <circle cx="152" cy="97" r="43" fill="#fff" />
      <path d="M152 70a24 24 0 0 0-14 43c4 3 6 6 6 10h16c0-4 2-7 6-10a24 24 0 0 0-14-43Z" fill={c.accentLight} />
      <path d="m149 121-5-24 4 5 4-5 4 5 4-5-5 24" fill="none" stroke={c.accentDark} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="143" y="122" width="18" height="5" rx="2.5" fill={c.steel} />
      <rect x="147" y="129" width="10" height="4" rx="2" fill={c.steel} />

      {/* コイン */}
      <Coin x={414} y={362} />
      <Coin x={418} y={347} />
      <Coin x={413} y={332} />
      <circle cx="366" cy="366" r="18" fill={c.accentDark} />
      <circle cx="363" cy="365" r="18" fill={c.accentLight} />
      <circle cx="363" cy="365" r="11" fill="none" stroke={c.accent} strokeWidth="2.5" />

      {/* 植物 */}
      <path d="M130 344c-18-25-16-56 0-82 16 26 18 57 0 82Z" fill={c.brand} />
      <path d="M128 346c-32-5-47-26-49-56 30 4 49 24 49 56Z" fill={c.brandMid} />
      <path d="M132 346c32-5 45-24 47-50-28 3-47 20-47 50Z" fill="#33a090" />
      <path d="M130 344v-58" stroke={c.brandDark} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M104 350h52l-6 32a9 9 0 0 1-9 7h-22a9 9 0 0 1-9-7Z" fill="#e9b978" />
      <rect x="99" y="342" width="62" height="13" rx="6.5" fill={c.accent} />

      <circle cx="62" cy="136" r="6" fill={c.accentLight} />
      <circle cx="470" cy="300" r="7" fill={c.blueLight} />
      <circle cx="234" cy="66" r="5" fill={c.brandMid} />
    </svg>
  )
}

/** 電気代診断：電球の中の家・メーター・稲妻・葉 */
export function ElectricityIllustration() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" focusable="false">
      <path d="M48 66C84 14 164 4 226 30s88 88 58 146-112 72-176 60S8 178 16 138c4-28 14-47 32-72Z" fill={c.brandSoft} />
      <ellipse cx="156" cy="246" rx="96" ry="9" fill={c.brandLight} />

      {/* 葉 */}
      <path d="M76 244c-32-4-50-26-52-60 34 4 54 26 52 60Z" fill={c.brandMid} />
      <path d="M80 244c-16-24-13-50 6-74 16 26 14 52-6 74Z" fill={c.brand} />

      {/* 電球と家 */}
      <path
        d="M150 26a77 77 0 0 0-46 139c13 10 17 18 18 31h56c1-13 5-21 18-31A77 77 0 0 0 150 26Z"
        fill={c.cream}
        stroke={c.accentLight}
        strokeWidth="5"
      />
      <path d="M96 84a59 59 0 0 1 24-30" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      <rect x="117" y="106" width="66" height="54" rx="7" fill="#fff" />
      <path d="m104 109 40-35a9 9 0 0 1 12 0l40 35c5 4 2 12-4 12h-84c-6 0-9-8-4-12Z" fill={c.brand} />
      <path d="m154 118-17 22h11l-4 17 18-23h-12Z" fill={c.accent} />
      <rect x="119" y="198" width="62" height="13" rx="6.5" fill={c.steel} />
      <rect x="125" y="214" width="50" height="11" rx="5.5" fill="#7d979c" />
      <rect x="136" y="228" width="28" height="9" rx="4.5" fill={c.steel} />

      {/* メーター */}
      <g transform="translate(210 128)">
        <rect y="8" width="92" height="100" rx="18" fill={c.ink} opacity=".08" />
        <rect width="92" height="100" rx="18" fill="#fff" />
        <path d="M20 52a26 26 0 0 1 52 0" fill="none" stroke={c.blueSoft} strokeWidth="9" strokeLinecap="round" />
        <path d="M20 52a26 26 0 0 1 37-23.6" fill="none" stroke={c.blue} strokeWidth="9" strokeLinecap="round" />
        <path d="m46 52 8-13" stroke={c.ink} strokeWidth="4" strokeLinecap="round" />
        <circle cx="46" cy="52" r="5" fill={c.ink} />
        <rect x="20" y="69" width="52" height="7" rx="3.5" fill={c.blueLight} />
        <rect x="20" y="82" width="32" height="7" rx="3.5" fill={c.line} />
      </g>

      {/* 稲妻 */}
      <circle cx="48" cy="104" r="26" fill={c.ink} opacity=".06" />
      <circle cx="48" cy="100" r="26" fill="#fff" />
      <path d="m51 84-14 19h9l-3 14 15-20h-9Z" fill={c.blue} />
      <circle cx="252" cy="76" r="6" fill={c.accentLight} />
      <circle cx="274" cy="98" r="4" fill={c.brandMid} />
    </svg>
  )
}

/** ネット回線診断（光回線）：家・光ケーブル・ルーター・スピードメーター・チェック */
export function FiberIllustration() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" focusable="false">
      <path d="M48 66C84 14 164 4 226 30s88 88 58 146-112 72-176 60S8 178 16 138c4-28 14-47 32-72Z" fill={c.blueSoft} />
      <ellipse cx="160" cy="242" rx="124" ry="11" fill={c.blueLight} />

      {/* 電柱と光ケーブル */}
      <rect x="30" y="76" width="9" height="166" rx="4.5" fill={c.steel} />
      <rect x="18" y="88" width="33" height="7" rx="3.5" fill={c.steel} />
      <path d="M40 92c22 42 44 56 74 58" fill="none" stroke={c.brandLight} strokeWidth="11" strokeLinecap="round" />
      <path d="M40 92c22 42 44 56 74 58" fill="none" stroke={c.brand} strokeWidth="4" strokeLinecap="round" />
      <circle cx="59" cy="121" r="6" fill="#fff" stroke={c.accent} strokeWidth="3.5" />
      <circle cx="84" cy="142" r="6" fill="#fff" stroke={c.accent} strokeWidth="3.5" />

      {/* 家 */}
      <rect x="100" y="146" width="108" height="96" rx="9" fill="#fff" />
      <path d="M182 146h26v87a9 9 0 0 1-9 9h-17Z" fill="#eef6f4" />
      <path d="m84 150 62-51a13 13 0 0 1 16 0l62 51c6 5 3 15-5 15H89c-8 0-11-10-5-15Z" fill={c.brand} />
      <rect x="112" y="182" width="28" height="30" rx="6" fill={c.cream} stroke={c.accentLight} strokeWidth="3" />
      <path d="M126 184v26M114 197h24" stroke={c.accentLight} strokeWidth="3" />
      <path d="M150 242v-36a17 17 0 0 1 34 0v36Z" fill={c.blue} />
      <circle cx="177" cy="222" r="2.5" fill="#fff" />

      {/* スピードメーター */}
      <g transform="translate(194 28)">
        <rect y="7" width="100" height="84" rx="20" fill={c.ink} opacity=".08" />
        <rect width="100" height="84" rx="20" fill="#fff" />
        <path d="M20 62a30 30 0 0 1 60 0" fill="none" stroke={c.blueLight} strokeWidth="10" strokeLinecap="round" />
        <path d="M20 62a30 30 0 0 1 45-26" fill="none" stroke={c.blue} strokeWidth="10" strokeLinecap="round" />
        <path d="m50 62 14-18" stroke={c.ink} strokeWidth="5" strokeLinecap="round" />
        <circle cx="50" cy="62" r="6.5" fill={c.ink} />
      </g>

      {/* ルーター */}
      <path d="M208 206c10 14 10 18 22 18" fill="none" stroke={c.brandMid} strokeWidth="4" strokeLinecap="round" />
      <path d="M238 200v-36M286 200v-36" stroke={c.steel} strokeWidth="7" strokeLinecap="round" />
      <rect x="220" y="202" width="84" height="42" rx="13" fill={c.ink} opacity=".08" />
      <rect x="220" y="196" width="84" height="42" rx="13" fill="#fff" stroke={c.line} strokeWidth="2" />
      <rect x="233" y="208" width="28" height="7" rx="3.5" fill={c.blueLight} />
      <rect x="233" y="221" width="18" height="6" rx="3" fill={c.line} />
      <circle cx="274" cy="217" r="5" fill={c.brandMid} />
      <circle cx="290" cy="217" r="5" fill={c.accentLight} />

      {/* チェック */}
      <circle cx="120" cy="58" r="21" fill={c.ink} opacity=".06" />
      <circle cx="120" cy="54" r="21" fill={c.brand} />
      <path d="m111 55 7 7 12-14" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** ネット回線診断（ホームルーター）：家の中の据え置き型ルーター・電波・コンセント・チェック */
export function HomeRouterIllustration() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" focusable="false">
      <path d="M44 72C78 16 160 4 226 28s92 84 62 144-112 78-180 64S8 182 14 142c4-28 12-47 30-70Z" fill={c.brandSoft} />
      <ellipse cx="160" cy="243" rx="122" ry="11" fill={c.brandLight} />

      {/* 家の断面 */}
      <rect x="62" y="108" width="196" height="134" rx="12" fill="#fff" />
      <path d="M62 218h196v12a12 12 0 0 1-12 12H74a12 12 0 0 1-12-12Z" fill={c.cream} />
      <path d="m40 112 108-82a20 20 0 0 1 24 0l108 82c9 7 4 21-7 21H47c-11 0-16-14-7-21Z" fill={c.brand} />
      <path d="M160 26c4 0 8 1 12 4l108 82c9 7 4 21-7 21h-32Z" fill={c.brandDark} opacity=".4" />

      {/* 電波 */}
      <g fill="none" stroke={c.blue} strokeLinecap="round" strokeWidth="7">
        <path d="M124 160a30 30 0 0 0 0 40M196 160a30 30 0 0 1 0 40" />
        <path d="M107 148a50 50 0 0 0 0 64M213 148a50 50 0 0 1 0 64" opacity=".45" />
      </g>

      {/* コンセント */}
      <rect x="226" y="174" width="24" height="32" rx="7" fill={c.cream} stroke={c.accent} strokeWidth="3" />
      <path d="M234 184v11M242 184v11" stroke={c.accentDark} strokeWidth="3" strokeLinecap="round" />
      <path d="M238 198v10c0 20-32 24-62 22" fill="none" stroke={c.steel} strokeWidth="4" strokeLinecap="round" />

      {/* 据え置き型ルーター */}
      <rect x="136" y="150" width="48" height="88" rx="17" fill={c.ink} opacity=".1" />
      <rect x="136" y="144" width="48" height="88" rx="17" fill="#f7fbff" stroke={c.blueLight} strokeWidth="3" />
      <rect x="150" y="158" width="20" height="6" rx="3" fill={c.blueLight} />
      <circle cx="160" cy="186" r="8" fill={c.brandMid} />
      <circle cx="160" cy="186" r="3.5" fill="#fff" />
      <circle cx="152" cy="214" r="3.5" fill={c.accent} />
      <circle cx="168" cy="214" r="3.5" fill={c.blue} />

      {/* チェック */}
      <circle cx="262" cy="64" r="27" fill={c.ink} opacity=".07" />
      <circle cx="262" cy="59" r="27" fill="#fff" />
      <path d="m249 60 9 9 18-20" fill="none" stroke={c.brand} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="52" cy="74" r="7" fill={c.accentLight} />
      <circle cx="36" cy="172" r="5" fill={c.brandMid} />
    </svg>
  )
}

/** ネット回線診断（モバイルWi-Fi）：ポケット型の端末・スマホ・電波・地図ピン */
export function MobileWifiIllustration() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" focusable="false">
      <path d="M48 62C86 12 166 6 228 32s86 88 56 144-114 74-178 60S8 176 16 134c4-28 14-48 32-72Z" fill={c.cream} />
      <ellipse cx="160" cy="243" rx="118" ry="10" fill={c.accentLight} opacity=".6" />

      {/* 地図と移動の道すじ */}
      <g transform="translate(30 130) rotate(-5 60 50)">
        <path d="m0 12 38-12 38 12 38-12v86l-38 12-38-12-38 12Z" fill="#fff" />
        <path d="m38 0 38 12v86L38 86Z" fill={c.brandSoft} />
        <path d="M14 78c18-30 34 2 52-22 10-14 18-18 34-18" fill="none" stroke={c.brandMid} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 11" />
      </g>
      {/* 地図ピン */}
      <path d="M72 60a33 33 0 0 0-33 33c0 24 33 55 33 55s33-31 33-55a33 33 0 0 0-33-33Z" fill={c.brand} />
      <circle cx="72" cy="93" r="13" fill="#fff" />

      {/* スマホ */}
      <g transform="translate(206 46) rotate(8 42 84)">
        <rect y="8" width="84" height="164" rx="18" fill={c.ink} opacity=".08" />
        <rect width="84" height="164" rx="18" fill={c.ink} />
        <rect x="6" y="8" width="72" height="148" rx="12" fill="#fff" />
        <rect x="14" y="20" width="56" height="50" rx="10" fill={c.blueSoft} />
        <path d="m37 34 18 11-18 11Z" fill={c.blue} />
        <rect x="14" y="82" width="56" height="7" rx="3.5" fill={c.blueLight} />
        <rect x="14" y="97" width="38" height="7" rx="3.5" fill={c.line} />
        <rect x="14" y="118" width="56" height="24" rx="10" fill={c.brandLight} />
      </g>

      {/* 電波 */}
      <g fill="none" stroke={c.blue} strokeLinecap="round" strokeWidth="8">
        <path d="M141 126a24 24 0 0 1 34 0" />
        <path d="M126 109a46 46 0 0 1 64 0" opacity=".65" />
        <path d="M111 92a68 68 0 0 1 94 0" opacity=".35" />
      </g>

      {/* ポケット型の端末 */}
      <rect x="104" y="152" width="108" height="78" rx="20" fill={c.ink} opacity=".1" />
      <rect x="104" y="145" width="108" height="78" rx="20" fill={c.brandDark} />
      <rect x="114" y="155" width="68" height="58" rx="11" fill="#fff" />
      <path d="M126 198v-8M138 198v-15M150 198v-23M162 198v-31" stroke={c.brandMid} strokeWidth="7" strokeLinecap="round" />
      <circle cx="197" cy="184" r="7" fill={c.accentLight} />
      <circle cx="176" cy="38" r="6" fill={c.accentLight} />
    </svg>
  )
}

const star = 'M0-11 3.2-3.4 11.4-2.7 5.2 2.7 7.1 10.8 0 6.4-7.1 10.8-5.2 2.7-11.4-2.7-3.2-3.4Z'

/** 商品選び診断：商品カード・虫眼鏡・チェック・星 */
export function ProductDiagnosisIllustration() {
  return (
    <svg viewBox="0 0 360 270" aria-hidden="true" focusable="false">
      <path d="M50 74C88 14 186 4 256 32s104 90 70 146-126 74-200 64S14 188 20 146c3-28 14-48 30-72Z" fill={c.blueSoft} />
      <ellipse cx="180" cy="252" rx="112" ry="9" fill={c.blueLight} />

      {/* 左：洗濯機 */}
      <g transform="translate(42 70) rotate(-9 50 66)">
        <rect y="7" width="104" height="136" rx="18" fill={c.ink} opacity=".06" />
        <rect width="104" height="136" rx="18" fill="#fff" />
        <rect x="14" y="14" width="76" height="72" rx="12" fill={c.brandSoft} />
        <rect x="32" y="22" width="40" height="56" rx="8" fill={c.brandMid} />
        <circle cx="52" cy="54" r="15" fill="#fff" />
        <circle cx="52" cy="54" r="9" fill={c.blueLight} />
        <path d="M38 30h10" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="64" cy="30" r="2.5" fill="#fff" />
        <rect x="14" y="98" width="58" height="7" rx="3.5" fill={c.line} />
        <rect x="14" y="112" width="38" height="7" rx="3.5" fill={c.line} />
      </g>

      {/* 右：モニター */}
      <g transform="translate(214 68) rotate(9 50 66)">
        <rect y="7" width="104" height="136" rx="18" fill={c.ink} opacity=".06" />
        <rect width="104" height="136" rx="18" fill="#fff" />
        <rect x="14" y="14" width="76" height="72" rx="12" fill={c.cream} />
        <path d="M46 64h12v10H46Z" fill={c.accentDark} />
        <rect x="38" y="72" width="28" height="5" rx="2.5" fill={c.accentDark} />
        <rect x="24" y="26" width="56" height="40" rx="7" fill={c.accent} />
        <rect x="30" y="32" width="44" height="28" rx="3" fill="#fff" />
        <rect x="14" y="98" width="58" height="7" rx="3.5" fill={c.line} />
        <rect x="14" y="112" width="38" height="7" rx="3.5" fill={c.line} />
      </g>

      {/* 中央：マグカップ（選ばれたカード） */}
      <g transform="translate(120 42)">
        <rect y="10" width="122" height="166" rx="22" fill={c.ink} opacity=".1" />
        <rect width="122" height="166" rx="22" fill="#fff" stroke={c.brand} strokeWidth="3" />
        <rect x="16" y="16" width="90" height="84" rx="14" fill={c.blueSoft} />
        <path d="M74 52h6a12 12 0 0 1 0 24h-6" fill="none" stroke={c.blue} strokeWidth="6" />
        <path d="M36 44h40v30a12 12 0 0 1-12 12H48a12 12 0 0 1-12-12Z" fill={c.blue} />
        <path d="M48 37c-3-4 3-6 0-11M62 37c-3-4 3-6 0-11" fill="none" stroke={c.blueLight} strokeWidth="3.5" strokeLinecap="round" />
        <rect x="16" y="114" width="66" height="8" rx="4" fill={c.brandLight} />
        <rect x="16" y="130" width="48" height="8" rx="4" fill={c.line} />
        <rect x="16" y="146" width="34" height="7" rx="3.5" fill={c.line} />
        <circle cx="118" cy="6" r="19" fill={c.brand} stroke="#fff" strokeWidth="4" />
        <path d="m110 6 6 6 10-11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* 虫眼鏡 */}
      <path d="m260 212 24 25" stroke={c.ink} strokeWidth="13" strokeLinecap="round" />
      <circle cx="240" cy="190" r="31" fill="#f3fbff" fillOpacity=".9" stroke={c.brandDark} strokeWidth="8" />
      <path d="M223 187a18 18 0 0 1 13-14" fill="none" stroke={c.blueLight} strokeWidth="5" strokeLinecap="round" />

      <path d={star} transform="translate(92 42)" fill={c.accentLight} />
      <path d={star} transform="translate(292 44) scale(.75)" fill={c.accent} />
      <path d={star} transform="translate(34 214) scale(.6)" fill={c.brandMid} />
    </svg>
  )
}
