import type { FixedCostColumn } from '../index.ts'

/**
 * 下書き（本文・イラストは別途支給。支給までは status: 'draft' のまま公開しない）
 * 公開するとき：description・body・publishedAt（必要なら image）を入れ、status を 'published' にする
 */
export const hikariConstructionFeeFree: FixedCostColumn = {
  slug: 'hikari-construction-fee-free',
  title: '光回線の工事費「実質無料」と「完全無料」は何が違う？',
  shortTitle: '光回線の工事費「実質無料」と「完全無料」は何が違う？',
  description: '',
  category: 'internet',
  status: 'draft',
  body: '',
}
