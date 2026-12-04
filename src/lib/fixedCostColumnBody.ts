/**
 * 固定費見直しコラムの本文（Markdown の一部）を表示用のブロックに分ける。
 * 支給された最終稿をそのまま表示するため、文章には手を加えない（キャプションの追加や言い換えをしない）。
 * 対応：## / ### 見出し、段落、- 箇条書き、1. 番号付きリスト、> 引用、表（| 見出し | … | の次に |---|---:| の区切り行）、
 * 文中の [文字](URL)（サイト内・サイト外）。商品の選び方コラム（src/lib/columnBody.ts）とは別にしている
 */
export type FixedCostBlock =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3' | 'p' | 'quote'; text: string }
  | { type: 'ul' | 'ol'; items: string[] }
  | { type: 'table'; head: string[]; align: ('left' | 'right' | 'center')[]; rows: string[][] }

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())
const isSeparator = (line: string) => /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(line.trim())

export function parseFixedCostBody(body: string): FixedCostBlock[] {
  const blocks: FixedCostBlock[] = []
  const lines = body.split('\n')
  let h2 = 0
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    const last = blocks[blocks.length - 1]
    // 表：見出し行の次が区切り行のとき。空行または表でない行で終わる
    if (line.startsWith('|') && isSeparator(lines[i + 1] ?? '')) {
      const align = cells(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left'))
      const table: FixedCostBlock = { type: 'table', head: cells(line), align, rows: [] }
      i += 2
      for (; i < lines.length && lines[i].trim().startsWith('|'); i++) table.rows.push(cells(lines[i]))
      i--
      blocks.push(table)
      continue
    }
    const item = line.match(/^(?:(-)|\d+\.)\s+(.*)$/)
    if (item) {
      const type = item[1] ? 'ul' : 'ol'
      // 直前の行が同じ種類のリストの項目なら続きにする（空行をはさむと別のリスト）
      if (last && last.type === type && lines[i - 1]?.trim()) last.items.push(item[2])
      else blocks.push({ type, items: [item[2]] })
    } else if (line.startsWith('## ')) blocks.push({ type: 'h2', id: `section-${++h2}`, text: line.slice(3) })
    else if (line.startsWith('### ')) blocks.push({ type: 'h3', text: line.slice(4) })
    else if (line.startsWith('> ')) blocks.push({ type: 'quote', text: line.slice(2) })
    else blocks.push({ type: 'p', text: line })
  }
  return blocks
}

/** 文中のリンク [文字](URL)。サイト内（/ から始まる）とサイト外（https://）を分けて返す */
export type InlinePart = string | { text: string; href: string; external: boolean }
const LINK = /\[([^\]]+)\]\(((?:https:\/\/)[^)\s]+|\/[^)\s]*)\)/g
export function splitInlineLinks(text: string, siteUrl: string): InlinePart[] {
  const parts: InlinePart[] = []
  let last = 0
  for (const m of text.matchAll(LINK)) {
    const start = m.index ?? 0
    if (start > last) parts.push(text.slice(last, start))
    let href = m[2]
    if (href.startsWith(siteUrl)) href = href.slice(siteUrl.length) || '/'
    parts.push({ text: m[1], href, external: href.startsWith('https://') })
    last = start + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

/** ブロックの文字数（位置の計算用） */
export function blockTextLength(b: FixedCostBlock): number {
  if ('items' in b) return b.items.join('').length
  if ('head' in b) return [...b.head, ...b.rows.flat()].join('').length
  return b.text.length
}

/** 見出し（## の文言）が本文全体の何割の位置から始まるか（見つからなければ -1） */
export function headingPosition(blocks: FixedCostBlock[], heading: string): number {
  const total = blocks.reduce((s, b) => s + blockTextLength(b), 0)
  let acc = 0
  for (const b of blocks) {
    if (b.type === 'h2' && b.text === heading) return total ? acc / total : -1
    acc += blockTextLength(b)
  }
  return -1
}

/**
 * 記事のバナー広告の位置（見出しの文言。その見出しの直前に置く）。
 * inline：本文の65〜80%にある最初の見出し。side：20%以降で中間CTAより10%以上前の見出し（最初の見出し・目次の直後は除く）。
 * 中間CTAの見出し・参考情報・まとめの見出しは使わず、inline は最後の見出しにも置かない（末尾CTAと離す）。条件に合う見出しがなければ置かない
 */
export function columnAdAnchors(blocks: FixedCostBlock[], midCtaHeading?: string): { inline?: string; side?: string } {
  const headings = blocks.flatMap((b) => (b.type === 'h2' ? [b.text] : []))
  const pos = (t: string) => headingPosition(blocks, t)
  const usable = (t: string) => t !== midCtaHeading && !/^(参考情報|まとめ)/.test(t)
  const mid = midCtaHeading ? pos(midCtaHeading) : 0.5
  const inline = headings.find((t, i) => usable(t) && i < headings.length - 1 && pos(t) >= 0.65 && pos(t) <= 0.8)
  const side = headings.find((t, i) => usable(t) && i > 0 && pos(t) >= 0.2 && pos(t) <= mid - 0.1)
  return { inline, side }
}
