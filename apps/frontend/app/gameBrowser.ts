// Preserve the browser ID already used for anonymous votes.
const browserKey = 'gora.choices.browser.v1'
let fallbackId: string | undefined

export function getBrowserId() {
  const readOrCreate = () => {
    try {
      const id = localStorage.getItem(browserKey)
      if (id && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return id
      fallbackId ??= crypto.randomUUID()
      localStorage.setItem(browserKey, fallbackId)
    } catch { /* The API cookie can still identify this browser. */ }
    return fallbackId ??= crypto.randomUUID()
  }
  return navigator.locks ? navigator.locks.request(browserKey, readOrCreate) : readOrCreate()
}
