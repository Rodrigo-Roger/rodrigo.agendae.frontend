const DEFAULT_API_URL = 'http://localhost:8000'

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '')
}

function isAbsoluteUrl(value: string) {
  return /^https?:\/\//i.test(value)
}

const configuredApiUrl = trimTrailingSlash(import.meta.env.VITE_API_URL || DEFAULT_API_URL)

export const API_BASE_URL =
  import.meta.env.DEV && isAbsoluteUrl(configuredApiUrl) ? '' : configuredApiUrl

export function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath
}
