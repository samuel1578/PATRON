const SESSION_KEY = 'patron-admin-demo-session'

export function hasAdminSession(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === 'active'
  } catch {
    return false
  }
}

export function startAdminSession(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, 'active')
  } catch {
    return
  }
}

export function endAdminSession(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    return
  }
}
