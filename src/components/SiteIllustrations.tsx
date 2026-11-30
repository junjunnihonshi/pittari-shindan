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

/** ネット回線診断：家・Wi-Fi・ルーター・チェック */
export function InternetIllustration() {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" focusable="false">
      <path d="M48 66C84 14 164 4 226 30s88 88 58 146-112 72-176 60S8 178 16 138c4-28 14-47 32-72Z" fill={c.blueSoft} />
      <ellipse cx="160" cy="244" rx="112" ry="10" fill={c.blueLight} />

      {/* Wi-Fi */}
      <g fill="none" stroke={c.blue} strokeLinecap="round" strokeWidth="9">
        <path d="M91 68a88 88 0 0 1 122 0" opacity=".4" />
        <path d="M109 89a62 62 0 0 1 86 0" opacity=".7" />
      </g>

      {/* 家 */}
      <rect x="92" y="150" width="120" height="92" rx="9" fill="#fff" />
      <path d="M186 150h26v83a9 9 0 0 1-9 9h-17Z" fill="#eef6f4" />
      <path d="m75 156 69-55a13 13 0 0 1 16 0l69 55c6 5 3 15-5 15H80c-8 0-11-10-5-15Z" fill={c.brand} />
      <circle cx="152" cy="145" r="13" fill={c.cream} />
      <rect x="107" y="186" width="30" height="34" rx="7" fill={c.cream} stroke={c.accentLight} strokeWidth="3" />
      <path d="M122 188v30M109 203h26" stroke={c.accentLight} strokeWidth="3" />
      <path d="M152 242v-38a18 18 0 0 1 36 0v38Z" fill={c.blue} />
      <circle cx="180" cy="222" r="2.5" fill="#fff" />

      {/* ルーター */}
      <path d="M222 192v-42M278 192v-42" stroke={c.steel} strokeWidth="7" strokeLinecap="round" />
      <rect x="202" y="196" width="96" height="46" rx="14" fill={c.ink} opacity=".08" />
      <rect x="202" y="188" width="96" height="46" rx="14" fill="#fff" />
      <rect x="216" y="202" width="34" height="7" rx="3.5" fill={c.blueLight} />
      <rect x="216" y="215" width="22" height="6" rx="3" fill={c.line} />
      <circle cx="264" cy="211" r="5" fill={c.brandMid} />
      <circle cx="281" cy="211" r="5" fill={c.accentLight} />

      {/* チェック */}
      <circle cx="54" cy="116" r="25" fill={c.ink} opacity=".06" />
      <circle cx="54" cy="112" r="25" fill="#fff" />
      <path d="m43 113 8 8 15-17" fill="none" stroke={c.brand} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

      <circle cx="252" cy="96" r="6" fill={c.accentLight} />
      <circle cx="64" cy="186" r="5" fill={c.brandMid} />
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
