import { buildApiUrl } from '../config/api'

const CSRF_URL = '/auth/csrf/'

function readCookie(name: string) {
  if (typeof document === 'undefined') {
    return null
  }

  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`))

  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : null
}

function isUnsafeMethod(method?: string) {
  const normalizedMethod = (method || 'GET').toUpperCase()
  return ['POST', 'PUT', 'PATCH', 'DELETE'].includes(normalizedMethod)
}

function mergeHeaders(headers?: HeadersInit) {
  const mergedHeaders = new Headers(headers)

  if (!mergedHeaders.has('Accept')) {
    mergedHeaders.set('Accept', 'application/json')
  }

  return mergedHeaders
}

export async function ensureCsrfToken() {
  let csrfToken = readCookie('csrftoken')

  if (csrfToken) {
    return csrfToken
  }

  const response = await fetch(buildApiUrl(CSRF_URL), {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error('Nao foi possivel inicializar o CSRF no backend.')
  }

  csrfToken = readCookie('csrftoken')

  if (!csrfToken) {
    throw new Error('Nao foi possivel obter o token CSRF do backend.')
  }

  return csrfToken
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = mergeHeaders(init.headers)

  if (isUnsafeMethod(init.method) && !headers.has('X-CSRFToken')) {
    headers.set('X-CSRFToken', await ensureCsrfToken())
  }

  return fetch(buildApiUrl(path), {
    ...init,
    credentials: init.credentials ?? 'include',
    headers,
  })
}
