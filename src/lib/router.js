export function getCurrentPath() {
  if (typeof window === 'undefined') return '/'
  return window.location.pathname || '/'
}

export function navigate(to, { replace = false } = {}) {
  if (typeof window === 'undefined') return
  if (window.location.pathname === to) return
  if (replace) {
    window.history.replaceState({}, '', to)
  } else {
    window.history.pushState({}, '', to)
  }
  window.dispatchEvent(new PopStateEvent('popstate'))
}
