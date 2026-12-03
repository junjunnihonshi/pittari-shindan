/**
 * 商品選び診断の一覧（/diagnosis/）の絞り込み。通信・保存・計測はしない（画面内だけで使う純粋関数）。
 * 全角・半角、大文字・小文字、カタカナ・ひらがなをそろえ、空白・中黒・ハイフン類を無視する（「wifi」で「Wi-Fi」に一致）。
 * 記事一覧などで使う src/lib/diagnosisSearch.ts とは別にしている（他ページの検索結果を変えないため）
 */
export function normalizeCatalogText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s・･_‐‑–—−-]+/gu, '')
}

/** 入力を空白で区切った検索語（すべてを含むものに一致）。空なら絞り込みなし */
export function catalogTerms(query: unknown): string[] {
  return String(query ?? '')
    .normalize('NFKC')
    .trim()
    .split(/\s+/u)
    .map(normalizeCatalogText)
    .filter(Boolean)
}

export function catalogMatches(query: unknown, fields: readonly (string | null | undefined)[]): boolean {
  const haystack = normalizeCatalogText(fields.filter(Boolean).join(' '))
  return catalogTerms(query).every((term) => haystack.includes(term))
}
