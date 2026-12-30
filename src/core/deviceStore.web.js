export async function deviceStore() {
  return window.localStorage
}
export function initialRoute() {
  return location.hash.slice(1) || 'learn'
}
export function pushRoute(route) {
  location.hash = route
}
export function listenRoute(fn) {
  const change = () => fn(initialRoute())
  window.addEventListener('hashchange', change)
  return () => window.removeEventListener('hashchange', change)
}
