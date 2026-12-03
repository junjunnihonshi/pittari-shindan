import type { FixedCostColumn } from '../index.ts'

/**
 * 下書き（本文・イラストは別途支給。支給までは status: 'draft' のまま公開しない）
 * 公開するとき：description・body・publishedAt（必要なら image）を入れ、status を 'published' にする
 */
export const apartmentFreeInternetSlow: FixedCostColumn = {
  slug: 'apartment-free-internet-slow',
  title: 'マンションの無料インターネットが遅いときの対処法',
  shortTitle: 'マンションの無料インターネットが遅いときの対処法',
  description: '',
  category: 'internet',
  status: 'draft',
  body: '',
}
