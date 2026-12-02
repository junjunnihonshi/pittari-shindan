/**
 * ネット回線診断ページ（LP）専用のイラスト。平面的な塗りと濃紺の線で描く。すべて装飾用（aria-hidden）。
 * 外部画像は使わない。大きさは親要素の CSS で決める。
 */

const k = {
  ink: '#183b54',
  blue: '#1558ad',
  sky: '#55b9ef',
  skyPale: '#a9dffa',
  cloud: '#f3fbff',
  yellow: '#ffeb25',
  gold: '#ffb32b',
  cream: '#fff8dc',
  paper: '#fffdf5',
  green: '#00856b',
  orange: '#f6a243',
  pink: '#f19965',
  pale: '#ddf3ff',
}

const line = { stroke: k.ink, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** ファーストビュー下端の街並み（ビル・雲・家） */
export function TownSkyline() {
  return (
    <svg className="inet-town" viewBox="0 0 1440 245" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <g fill={k.skyPale}>
        <path d="M0 91h75v154H0zM80 44h83v201H80zM168 116h66v129h-66zM330 120h60v125h-60zM1040 104h70v141h-70zM1205 62h74v183h-74zM1284 14h72v231h-72zM1362 96h78v149h-78z" />
      </g>
      <g stroke="#e7f8ff" strokeWidth="8">
        <path d="M95 64v24m24-24v24m25-24v24m-49 13v24m24-24v24m25-24v24M1300 35v24m24-24v24m-24 14v24m24-24v24M1220 84v20m24-20v20M1058 124v20m24-20v20" />
      </g>
      <path
        fill={k.cloud}
        d="M0 155q60-42 120 4 61-58 145-12 84-46 160 0 105-30 185 8 105-56 200-6 100-45 180 0 110-47 182 0 85-57 150 1 65-46 118-1v96H0z"
      />
      <g fill="#fff9dc" {...line} strokeWidth="2.5">
        <path d="M35 150h83v67H35zM1320 143h78v73h-78z" />
      </g>
      <g fill={k.orange} {...line} strokeWidth="2.5">
        <path d="M22 150 77 109l54 41zM1308 143l51-39 51 39z" />
      </g>
      <g fill={k.sky}>
        <path d="M60 172h18v20H60zM1350 166h18v20h-18z" />
      </g>
      {/* 電柱と電線 */}
      <g {...line} fill="none" strokeWidth="2.5">
        <path d="M262 245V150M248 160h28M1170 245v-98M1156 157h28" />
        <path d="M276 160q440 40 880-3" opacity=".35" />
      </g>
    </svg>
  )
}

/** 案内役のキャラクター（眼鏡の家のガイド） */
export function GuideCharacter() {
  return (
    <svg viewBox="0 0 150 190" aria-hidden="true" focusable="false">
      <g {...line}>
        <path d="M43 130 24 149l14 12 23-17M103 130l23 9-4 15-29-8" fill={k.cream} />
        <path d="M49 146 44 180h17l13-25 15 25h17l-5-34" fill={k.blue} />
        <path d="M37 104q37-16 75 0l-8 52H45z" fill={k.paper} />
        <path d="M49 108 76 130l27-22" fill={k.gold} />
        <path d="M38 31 29 11q-2-6 5-6l28 17m48 12 12-23q4-6-4-6l-28 17" fill="#ffdc52" />
        <rect x="26" y="23" width="98" height="88" rx="30" fill={k.cream} />
        <path d="M45 42h60" stroke={k.sky} strokeWidth="8" />
        <circle cx="54" cy="68" r="5" fill={k.ink} />
        <circle cx="95" cy="68" r="5" fill={k.ink} />
        <path d="M66 82q9 12 18 0" fill="none" />
        <path d="M36 85h12m56 0h12" stroke={k.pink} strokeWidth="4" />
        <path d="M63 141h26" stroke={k.green} strokeWidth="6" />
      </g>
    </svg>
  )
}

/** ルーターのキャラクター */
export function RouterCharacter() {
  return (
    <svg viewBox="0 0 150 190" aria-hidden="true" focusable="false">
      <g {...line}>
        <path d="M50 142 42 176h18l15-24 15 24h18l-8-34" fill={k.blue} />
        <path d="M36 102 13 90 8 104l28 25m77-27 22-21 8 13-29 35" fill={k.cream} />
        <rect x="34" y="48" width="82" height="104" rx="14" fill={k.paper} />
        <path d="M50 71q25-24 50 0M59 83q16-15 32 0" fill="none" stroke={k.green} strokeWidth="5" />
        <circle cx="75" cy="93" r="3" fill={k.green} />
        <circle cx="58" cy="111" r="4" fill={k.ink} />
        <circle cx="92" cy="111" r="4" fill={k.ink} />
        <path d="M67 123q8 8 16 0" fill="none" />
        <path d="M58 26q17-17 34 0M66 36q9-8 18 0" stroke={k.yellow} strokeWidth="6" fill="none" />
      </g>
    </svg>
  )
}

/** よくある悩みのアイコン */
export function TroubleIcon({ name }: { name: 'cost' | 'slow' | 'construction' | 'unknown' }) {
  return (
    <svg viewBox="0 0 76 70" aria-hidden="true" focusable="false">
      <g fill="none" stroke={k.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {name === 'cost' && (
          <>
            <rect x="10" y="17" width="56" height="41" rx="5" fill="#fff2a6" />
            <path d="M10 24h56m-16 9h16v14H50z" />
            <path d="M31 32l7 9 7-9m-7 9v12m-6-8h12" />
          </>
        )}
        {name === 'slow' && (
          <>
            <path d="M9 25q29-25 58 0M20 36q18-16 36 0M31 47q7-6 14 0" />
            <circle cx="38" cy="57" r="3" fill={k.blue} />
            <path d="M60 7v12m0 5v1" stroke="#e87b1d" strokeWidth="5" />
          </>
        )}
        {name === 'construction' && (
          <>
            <path d="M7 30 38 6l31 24M15 26v36h46V26" fill={k.pale} />
            <path d="M32 62V39h12v23M12 9l52 54" stroke="#e87b1d" />
          </>
        )}
        {name === 'unknown' && (
          <>
            <rect x="18" y="8" width="40" height="55" rx="6" fill={k.pale} />
            <path d="M30 25q0-8 8-8t8 8q0 5-8 9v7m0 8v1" strokeWidth="4" />
          </>
        )}
      </g>
    </svg>
  )
}

/** 回線の種類のイラスト（光回線・ホームルーター・モバイルWi-Fi） */
export function LineTypeArt({ kind }: { kind: 'fiber' | 'router' | 'mobile' }) {
  return (
    <svg viewBox="0 0 160 140" aria-hidden="true" focusable="false">
      <ellipse cx="80" cy="128" rx="62" ry="7" fill={k.ink} opacity=".12" />
      <g {...line}>
        {kind === 'fiber' && (
          <>
            <path d="M18 128V40M8 50h20" fill="none" />
            <path d="M22 54q30 34 54 40" fill="none" stroke={k.green} strokeWidth="5" />
            <path d="M58 76l38-30 38 30v52H58z" fill={k.paper} />
            <path d="M50 80l46-38 46 38" fill="none" stroke={k.blue} strokeWidth="8" />
            <path d="M88 128v-28h18v28" fill={k.sky} />
            <rect x="66" y="88" width="14" height="14" fill={k.yellow} />
            <path d="M112 22l-8 16h10l-6 14" fill="none" stroke={k.orange} strokeWidth="4" />
          </>
        )}
        {kind === 'router' && (
          <>
            <path d="M24 70l56-44 56 44v58H24z" fill={k.pale} />
            <path d="M16 74l64-50 64 50" fill="none" stroke={k.blue} strokeWidth="8" />
            <rect x="64" y="70" width="32" height="54" rx="8" fill={k.paper} />
            <circle cx="80" cy="88" r="5" fill={k.green} />
            <path d="M54 76q-8 14 0 28M106 76q8 14 0 28" fill="none" stroke={k.green} strokeWidth="4" />
            <path d="M118 108h14v16h-14z" fill={k.yellow} />
            <path d="M122 113v5m6-5v5" />
          </>
        )}
        {kind === 'mobile' && (
          <>
            <path d="M30 70a20 20 0 1 1 40 0c0 16-20 36-20 36S30 86 30 70Z" fill={k.green} />
            <circle cx="50" cy="70" r="7" fill={k.paper} />
            <rect x="80" y="56" width="58" height="40" rx="8" fill={k.blue} />
            <path d="M94 86v-6m10 6v-12m10 12V68m10 18V62" stroke={k.yellow} strokeWidth="5" />
            <path d="M88 44q21-20 42 0M97 32q12-10 24 0" fill="none" stroke={k.sky} strokeWidth="5" />
            <path d="M40 116h80" fill="none" strokeDasharray="2 10" />
          </>
        )}
      </g>
    </svg>
  )
}
