/** 固定費のカテゴリ。path があるものだけ公開中（なければ「準備中」でクリック不可） */
export interface FixedCostCategory {
  id: string
  name: string
  icon: string
  description?: string
  cta?: string
  path?: string
}

export const electricityPath = '/diagnosis/electricity/'

export const fixedCostCategories: FixedCostCategory[] = [
  {
    id: 'electricity',
    name: '電気代',
    icon: '💡',
    description: '世帯人数や毎月の電気代、在宅時間などから見直し優先度を診断',
    cta: '電気代を診断する',
    path: electricityPath,
  },
  { id: 'internet', name: 'ネット回線', icon: '🌐' },
  { id: 'mobile', name: 'スマホ', icon: '📱' },
  { id: 'gas', name: 'ガス', icon: '🔥' },
]
