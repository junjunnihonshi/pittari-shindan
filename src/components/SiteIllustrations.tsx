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

/* ---------- ネット回線診断のイラスト（背景の面・補助図形・情報チップを重ねた構成） ---------- */

/** ネット回線診断だけで使う補助色（少量だけ使う） */
const n = {
  lavender: '#eeebfa',
  lavenderDeep: '#b8b0e4',
  beige: '#f7f0e4',
  mustard: '#d6ad57',
  mustardLight: '#f1dfae',
  shadow: '#18343b',
}

/** 背景の大きな面・点線の輪・弧・小さな点 */
function Backdrop({ fill, ring }: { fill: string; ring: string }) {
  return (
    <>
      <path d="M60 64C102 12 190 2 262 30s104 94 72 156-128 84-200 70S8 196 16 148c5-32 20-56 44-84Z" fill={fill} />
      <circle cx="306" cy="52" r="34" fill="none" stroke={ring} strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
      <path d="M26 214a160 160 0 0 1 52-122" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".9" />
      <circle cx="34" cy="60" r="4" fill={ring} />
      <circle cx="334" cy="200" r="5" fill={n.mustardLight} />
      <ellipse cx="180" cy="262" rx="132" ry="11" fill={n.shadow} opacity=".07" />
    </>
  )
}

/** 浮かんだ小さな情報カード（丸いアイコン＋2本の線） */
function InfoChip({ x, y, color, icon }: { x: number; y: number; color: string; icon: 'check' | 'bars' | 'pin' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect y="5" width="92" height="38" rx="19" fill={n.shadow} opacity=".08" />
      <rect width="92" height="38" rx="19" fill="#fff" />
      <circle cx="19" cy="19" r="12" fill={color} />
      {icon === 'check' && <path d="m13.5 19.5 4 4 7.5-8.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
      {icon === 'bars' && <path d="M14 24v-3M19 24v-7M24 24v-11" stroke="#fff" strokeWidth="3" strokeLinecap="round" />}
      {icon === 'pin' && <circle cx="19" cy="19" r="4.5" fill="#fff" />}
      <rect x="38" y="12" width="40" height="6" rx="3" fill={c.line} />
      <rect x="38" y="23" width="26" height="5" rx="2.5" fill={c.blueLight} />
    </g>
  )
}

/** 光回線：電柱と光ケーブル・家・ルーター・スピードメーター */
function FiberScene() {
  return (
    <>
      {/* 電柱と光ケーブル */}
      <rect x="44" y="92" width="9" height="160" rx="4.5" fill={c.steel} />
      <rect x="32" y="104" width="33" height="7" rx="3.5" fill={c.steel} />
      <path d="M54 108c24 44 48 58 82 60" fill="none" stroke={c.brandLight} strokeWidth="12" strokeLinecap="round" />
      <path d="M54 108c24 44 48 58 82 60" fill="none" stroke={c.brand} strokeWidth="4" strokeLinecap="round" />
      <circle cx="75" cy="139" r="6" fill="#fff" stroke={n.mustard} strokeWidth="3.5" />
      <circle cx="101" cy="160" r="6" fill="#fff" stroke={n.mustard} strokeWidth="3.5" />

      {/* 家 */}
      <rect x="122" y="164" width="112" height="92" rx="10" fill="#fff" />
      <path d="M206 164h28v82a10 10 0 0 1-10 10h-18Z" fill="#eef6f4" />
      <path d="m106 168 64-52a14 14 0 0 1 17 0l64 52c6 5 3 15-5 15H111c-8 0-11-10-5-15Z" fill={c.brand} />
      <path d="M178 113c3 0 6 1 9 3l64 52c6 5 3 15-5 15h-30Z" fill={c.brandDark} opacity=".35" />
      <rect x="134" y="198" width="30" height="30" rx="7" fill={c.cream} stroke={n.mustardLight} strokeWidth="3" />
      <path d="M149 200v26M136 213h26" stroke={n.mustardLight} strokeWidth="3" />
      <path d="M176 256v-36a17 17 0 0 1 34 0v36Z" fill={c.blue} />
      <circle cx="202" cy="238" r="2.5" fill="#fff" />

      {/* ルーター */}
      <path d="M234 224c10 12 12 16 22 16" fill="none" stroke={c.brandMid} strokeWidth="4" strokeLinecap="round" />
      <path d="M266 214v-30M306 214v-30" stroke={c.steel} strokeWidth="6" strokeLinecap="round" />
      <rect x="248" y="216" width="78" height="40" rx="13" fill={n.shadow} opacity=".08" />
      <rect x="248" y="210" width="78" height="40" rx="13" fill="#fff" stroke={c.line} strokeWidth="2" />
      <rect x="260" y="222" width="26" height="6" rx="3" fill={c.blueLight} />
      <rect x="260" y="234" width="16" height="5" rx="2.5" fill={c.line} />
      <circle cx="298" cy="230" r="5" fill={c.brandMid} />
      <circle cx="313" cy="230" r="5" fill={n.mustardLight} />

      {/* スピードメーター */}
      <g transform="translate(226 34)">
        <rect y="8" width="104" height="86" rx="22" fill={n.shadow} opacity=".08" />
        <rect width="104" height="86" rx="22" fill="#fff" />
        <path d="M22 64a30 30 0 0 1 60 0" fill="none" stroke={c.blueLight} strokeWidth="10" strokeLinecap="round" />
        <path d="M22 64a30 30 0 0 1 46-25" fill="none" stroke={c.blue} strokeWidth="10" strokeLinecap="round" />
        <path d="m52 64 14-17" stroke={c.ink} strokeWidth="5" strokeLinecap="round" />
        <circle cx="52" cy="64" r="6.5" fill={c.ink} />
      </g>
    </>
  )
}

/** ホームルーター：家の中の据え置き型ルーター・電波・コンセント */
function HomeRouterScene() {
  return (
    <>
      <rect x="82" y="122" width="196" height="134" rx="14" fill="#fff" />
      <path d="M82 230h196v12a14 14 0 0 1-14 14H96a14 14 0 0 1-14-14Z" fill={n.beige} />
      <path d="m60 126 108-82a20 20 0 0 1 24 0l108 82c9 7 4 21-7 21H67c-11 0-16-14-7-21Z" fill={c.brand} />
      <path d="M180 40c4 0 8 1 12 4l108 82c9 7 4 21-7 21h-32Z" fill={c.brandDark} opacity=".35" />
      {/* 窓 */}
      <rect x="100" y="160" width="34" height="34" rx="8" fill={c.blueSoft} />
      <path d="M117 162v30M102 177h30" stroke="#fff" strokeWidth="3" />
      {/* 電波 */}
      <g fill="none" stroke={c.blue} strokeLinecap="round" strokeWidth="7">
        <path d="M152 170a28 28 0 0 0 0 40M208 170a28 28 0 0 1 0 40" />
        <path d="M137 158a48 48 0 0 0 0 64M223 158a48 48 0 0 1 0 64" opacity=".4" />
      </g>
      {/* コンセント */}
      <rect x="244" y="186" width="22" height="30" rx="7" fill={c.cream} stroke={n.mustard} strokeWidth="3" />
      <path d="M251 195v10M259 195v10" stroke={c.accentDark} strokeWidth="3" strokeLinecap="round" />
      <path d="M255 216v8c0 18-28 22-52 20" fill="none" stroke={c.steel} strokeWidth="4" strokeLinecap="round" />
      {/* 据え置き型ルーター */}
      <rect x="157" y="162" width="46" height="86" rx="17" fill={n.shadow} opacity=".1" />
      <rect x="157" y="156" width="46" height="86" rx="17" fill="#f8fbff" stroke={c.blueLight} strokeWidth="3" />
      <rect x="170" y="170" width="20" height="6" rx="3" fill={c.blueLight} />
      <circle cx="180" cy="198" r="8" fill={c.brandMid} />
      <circle cx="180" cy="198" r="3.5" fill="#fff" />
      <circle cx="172" cy="225" r="3.5" fill={n.mustard} />
      <circle cx="188" cy="225" r="3.5" fill={c.blue} />
    </>
  )
}

/** モバイルWi-Fi：地図とピン・スマホ・ポケット型の端末・電波 */
function MobileWifiScene() {
  return (
    <>
      <g transform="translate(38 146) rotate(-5 60 50)">
        <path d="m0 12 38-12 38 12 38-12v86l-38 12-38-12-38 12Z" fill="#fff" />
        <path d="m38 0 38 12v86L38 86Z" fill={c.brandSoft} />
        <path d="M14 78c18-30 34 2 52-22 10-14 18-18 34-18" fill="none" stroke={c.brandMid} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 11" />
      </g>
      <path d="M78 78a32 32 0 0 0-32 32c0 24 32 54 32 54s32-30 32-54a32 32 0 0 0-32-32Z" fill={c.brand} />
      <circle cx="78" cy="110" r="12" fill="#fff" />

      <g transform="translate(232 54) rotate(8 42 84)">
        <rect y="8" width="84" height="164" rx="18" fill={n.shadow} opacity=".08" />
        <rect width="84" height="164" rx="18" fill={c.ink} />
        <rect x="6" y="8" width="72" height="148" rx="12" fill="#fff" />
        <rect x="14" y="20" width="56" height="50" rx="10" fill={n.lavender} />
        <path d="m37 34 18 11-18 11Z" fill={n.lavenderDeep} />
        <rect x="14" y="82" width="56" height="7" rx="3.5" fill={c.blueLight} />
        <rect x="14" y="97" width="38" height="7" rx="3.5" fill={c.line} />
        <rect x="14" y="118" width="56" height="24" rx="10" fill={c.brandLight} />
      </g>

      <g fill="none" stroke={c.blue} strokeLinecap="round" strokeWidth="8">
        <path d="M163 140a24 24 0 0 1 34 0" />
        <path d="M148 123a46 46 0 0 1 64 0" opacity=".6" />
        <path d="M133 106a68 68 0 0 1 94 0" opacity=".3" />
      </g>

      <rect x="126" y="166" width="108" height="78" rx="20" fill={n.shadow} opacity=".1" />
      <rect x="126" y="159" width="108" height="78" rx="20" fill={c.brandDark} />
      <rect x="136" y="169" width="68" height="58" rx="11" fill="#fff" />
      <path d="M148 212v-8M160 212v-15M172 212v-23M184 212v-31" stroke={c.brandMid} strokeWidth="7" strokeLinecap="round" />
      <circle cx="219" cy="198" r="7" fill={n.mustardLight} />
    </>
  )
}

/** ネット回線診断（光回線） */
export function FiberIllustration() {
  return (
    <svg viewBox="0 0 360 280" aria-hidden="true" focusable="false">
      <Backdrop fill={c.blueSoft} ring={c.blueLight} />
      <FiberScene />
      <InfoChip x={20} y={20} color={c.brand} icon="check" />
    </svg>
  )
}

/** ネット回線診断（ホームルーター） */
export function HomeRouterIllustration() {
  return (
    <svg viewBox="0 0 360 280" aria-hidden="true" focusable="false">
      <Backdrop fill={c.brandSoft} ring={c.brandLight} />
      <HomeRouterScene />
      <InfoChip x={250} y={22} color={c.brand} icon="check" />
    </svg>
  )
}

/** ネット回線診断（モバイルWi-Fi） */
export function MobileWifiIllustration() {
  return (
    <svg viewBox="0 0 360 280" aria-hidden="true" focusable="false">
      <Backdrop fill={n.beige} ring={n.mustardLight} />
      <MobileWifiScene />
      <InfoChip x={24} y={24} color={c.blue} icon="bars" />
    </svg>
  )
}

/** ネット回線診断の質問ページ：3つの回線タイプを1つの街の風景にまとめたもの */
export function InternetHeroIllustration() {
  return (
    <svg viewBox="0 0 560 400" aria-hidden="true" focusable="false">
      <path d="M92 108C146 30 262 8 364 34c110 28 186 108 176 200-10 96-96 150-214 156-116 6-236-12-282-96-32-60-10-120 48-186Z" fill={c.brandSoft} />
      <path d="M380 40c70 18 128 62 150 120" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="280" cy="214" r="176" fill="none" stroke={c.brandLight} strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
      <ellipse cx="282" cy="362" rx="220" ry="18" fill={n.shadow} opacity=".07" />

      {/* 中央：ホームルーター（主役） */}
      <g transform="translate(127 62) scale(.85)">
        <HomeRouterScene />
      </g>
      {/* 左：光回線 */}
      <g transform="translate(0 188) scale(.5)">
        <FiberScene />
      </g>
      {/* 右：モバイルWi-Fi */}
      <g transform="translate(372 186) scale(.5)">
        <MobileWifiScene />
      </g>

      <InfoChip x={40} y={70} color={c.brand} icon="check" />
      <InfoChip x={426} y={84} color={c.blue} icon="bars" />
      <InfoChip x={240} y={330} color={n.mustard} icon="pin" />
      <circle cx="198" cy="36" r="6" fill={n.mustardLight} />
      <circle cx="520" cy="250" r="5" fill={n.lavenderDeep} />
    </svg>
  )
}

/** ネット回線診断の提携先準備中：スピードメーター・時計・進む道すじ・きらめき */
export function PreparingIllustration() {
  return (
    <svg viewBox="0 0 360 280" aria-hidden="true" focusable="false">
      <Backdrop fill={n.lavender} ring={n.lavenderDeep} />
      <path d="M58 226c40-6 52-46 92-50s56 30 100 18" fill="none" stroke={c.brandMid} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
      <g transform="translate(104 52)">
        <rect y="10" width="152" height="132" rx="32" fill={n.shadow} opacity=".09" />
        <rect width="152" height="132" rx="32" fill="#fff" />
        <path d="M30 96a46 46 0 0 1 92 0" fill="none" stroke={c.blueLight} strokeWidth="14" strokeLinecap="round" />
        <path d="M30 96a46 46 0 0 1 68-40" fill="none" stroke={c.brand} strokeWidth="14" strokeLinecap="round" />
        <path d="m76 96 22-26" stroke={c.ink} strokeWidth="6" strokeLinecap="round" />
        <circle cx="76" cy="96" r="9" fill={c.ink} />
        <rect x="46" y="112" width="60" height="7" rx="3.5" fill={c.line} />
      </g>
      <g transform="translate(236 150)">
        <circle r="30" fill={c.brand} stroke="#fff" strokeWidth="6" />
        <path d="M0-14V0l10 7" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <InfoChip x={30} y={34} color={c.brand} icon="check" />
      {[
        [300, 98, 1],
        [82, 128, 0.7],
        [286, 236, 0.6],
      ].map(([x, y, s]) => (
        <path key={x} d={star} transform={`translate(${x} ${y}) scale(${s})`} fill={n.mustard} />
      ))}
    </svg>
  )
}

/** 申し込み前の確認：チェックリスト・虫眼鏡・家のピン */
export function ChecklistIllustration() {
  return (
    <svg viewBox="0 0 360 280" aria-hidden="true" focusable="false">
      <Backdrop fill={c.brandSoft} ring={c.brandLight} />
      <g transform="translate(96 40) rotate(-4 80 100)">
        <rect y="10" width="160" height="200" rx="24" fill={n.shadow} opacity=".08" />
        <rect width="160" height="200" rx="24" fill="#fff" />
        <rect x="52" y="-10" width="56" height="24" rx="12" fill={c.brandDark} />
        {[44, 92, 140].map((y, i) => (
          <g key={y} transform={`translate(22 ${y})`}>
            <rect width="30" height="30" rx="9" fill={i < 2 ? c.brand : c.brandSoft} />
            {i < 2 && <path d="m8 15 5 5 9-10" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x="42" y="6" width="74" height="7" rx="3.5" fill={c.line} />
            <rect x="42" y="18" width="48" height="6" rx="3" fill={c.blueLight} />
          </g>
        ))}
      </g>
      <path d="m276 218 26 26" stroke={c.ink} strokeWidth="13" strokeLinecap="round" />
      <circle cx="254" cy="196" r="32" fill="#f3fbff" fillOpacity=".92" stroke={c.brandDark} strokeWidth="8" />
      <path d="m254 184-14 12h6v12h16v-12h6Z" fill={c.blue} />
      <path d="M56 98a28 28 0 0 0-28 28c0 20 28 46 28 46s28-26 28-46a28 28 0 0 0-28-28Z" fill={n.mustard} />
      <circle cx="56" cy="126" r="10" fill="#fff" />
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
