// The socket only tells us that this account changed. Fetch the actual data
// through the same authenticated API as a normal progress refresh.
export function openNotificationStream(
  base: string,
  refresh: (event: 'ready' | 'changed') => void,
  restore: () => Promise<void>,
  dashboard?: () => void,
  ai?: () => void,
) {
  const url = new URL('/progress/notifications/ws', base)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  let socket: WebSocket | undefined
  let retry: number | undefined
  let failures = 0
  let stopped = false

  function disconnect() {
    window.clearTimeout(retry)
    const previous = socket
    socket = undefined
    previous?.close()
  }

  function reconnect() {
    if (stopped || !navigator.onLine) return
    window.clearTimeout(retry)
    retry = window.setTimeout(connect, Math.min(20000, 500 * 2 ** failures++) + Math.random() * 300)
  }

  function connect() {
    if (stopped || socket || !navigator.onLine) return
    let ws: WebSocket
    try {
      ws = socket = dashboard ? new WebSocket(url, 'gora-analytics') : new WebSocket(url)
    } catch {
      reconnect()
      return
    }
    ws.onmessage = ({ data }) => {
      if (socket !== ws) return
      if (data === 'ready') failures = 0
      if (data === 'ready' || data === 'ai') ai?.()
      if (data === 'ready' || data === 'analytics') dashboard?.()
      // Also catch changes made between the first HTTP response and the upgrade.
      if (data === 'ready' || data === 'changed') refresh(data)
    }
    ws.onclose = async ({ code }) => {
      if (socket !== ws) return
      socket = undefined
      if (code === 4001 || failures === 1) await restore()
      reconnect()
    }
  }

  window.addEventListener('offline', disconnect)
  window.addEventListener('online', connect)
  window.addEventListener('pagehide', disconnect)
  window.addEventListener('pageshow', connect)
  connect()
  return () => {
    stopped = true
    window.removeEventListener('offline', disconnect)
    window.removeEventListener('online', connect)
    window.removeEventListener('pagehide', disconnect)
    window.removeEventListener('pageshow', connect)
    disconnect()
  }
}
