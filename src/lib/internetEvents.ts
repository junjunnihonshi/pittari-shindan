/**
 * ネット回線診断の計測用イベント。今は外部の計測サービスには送らず、ページ内に通知するだけ。
 * 計測を始めるときは、ここで trackEvent（src/lib/analytics.ts）などを呼ぶか、
 * window の 'pittari:track' イベントを受け取って送信する。
 */
export type InternetEventName = 'internet_diagnosis_start' | 'internet_diagnosis_complete' | 'internet_offer_click'

export function emitInternetEvent(name: InternetEventName, params: Record<string, string | number> = {}) {
  try {
    window.dispatchEvent(new CustomEvent('pittari:track', { detail: { name, ...params } }))
  } catch {
    // 計測の失敗でサイトの動作を止めない
  }
}
