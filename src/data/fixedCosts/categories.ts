/** 固定費のカテゴリ。path があるものだけ公開中（なければ「準備中」でクリック不可） */
export interface FixedCostCategory {
  id: string
  name: string
  /** src/components/Icon.tsx のアイコン名 */
  icon: 'bolt' | 'wifi' | 'phone' | 'flame'
  description?: string
  cta?: string
  path?: string
}

export const electricityPath = '/diagnosis/electricity/'
export const internetPath = '/diagnosis/internet/'
/** 有料広告からの流入専用のネット回線診断（noindex・sitemap 対象外。自然検索用ページへはリンクしない） */
export const paidInternetPath = '/lp/internet/'

export const fixedCostCategories: FixedCostCategory[] = [
  {
    id: 'electricity',
    name: '電気代',
    icon: 'bolt',
    description: '世帯人数や毎月の電気代、在宅時間などから見直し優先度を診断',
    cta: '電気代を診断する',
    path: electricityPath,
  },
  {
    id: 'internet',
    name: 'ネット回線',
    icon: 'wifi',
    description: '住まいや利用人数、使い方などから合いやすい回線タイプを診断',
    cta: 'ネット回線を診断する',
    path: internetPath,
  },
  { id: 'mobile', name: 'スマホ', icon: 'phone' },
  { id: 'gas', name: 'ガス', icon: 'flame' },
]
