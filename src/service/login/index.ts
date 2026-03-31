export interface SigninParams {
  username: string
  password: string
}

export interface AuthUser {
  id: number
  username: string
  email: string
}

interface AuthResponse {
  detail: string
  user: AuthUser
}

interface MeResponse {
  authenticated: boolean
  user: AuthUser
}

const LOGIN_URL = '/auth/login/'
const LOGOUT_URL = '/auth/logout/'
const ME_URL = '/auth/me/'
const CSRF_URL = '/auth/csrf/'
const PLATFORM_URL = '/auth/plataforma/'

function readCookie(name: string) {
  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${name}=`))

  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : null
}

async function ensureCsrfToken() {
  const response = await fetch(CSRF_URL, {
    method: 'GET',
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error('Nao foi possivel inicializar o CSRF no backend.')
  }

  return readCookie('csrftoken')
}

export async function signin(params: SigninParams) {
  const csrfToken = await ensureCsrfToken()

  if (!csrfToken) {
    throw new Error('Nao foi possivel obter o token CSRF do Django.')
  }

  const response = await fetch(LOGIN_URL, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrfToken,
    },
    body: JSON.stringify({
      username: params.username,
      password: params.password,
    }),
  })

  const data = (await response.json().catch(() => null)) as AuthResponse | {
    detail?: string
  } | null

  if (!response.ok || !data || !('user' in data)) {
    throw new Error(data?.detail || 'Nao foi possivel entrar.')
  }

  return data
}

export async function logout() {
  const csrfToken = await ensureCsrfToken()

  if (!csrfToken) {
    throw new Error('Nao foi possivel obter o token CSRF do Django.')
  }

  const response = await fetch(LOGOUT_URL, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-CSRFToken': csrfToken,
    },
  })

  const data = (await response.json().catch(() => null)) as
    | { detail?: string }
    | null

  if (!response.ok) {
    throw new Error(data?.detail || 'Nao foi possivel encerrar a sessao.')
  }

  return data
}

export async function getCurrentUser() {
  const response = await fetch(ME_URL, {
    method: 'GET',
    credentials: 'include',
  })

  if (response.status === 401) {
    return null
  }

  const data = (await response.json().catch(() => null)) as MeResponse | null

  if (!response.ok || !data?.authenticated) {
    throw new Error('Nao foi possivel carregar a sessao atual.')
  }

  return data.user
}

export async function checkAuthenticatedSession() {
  const response = await fetch(PLATFORM_URL, {
    method: 'GET',
    credentials: 'include',
  })

  if (response.status === 401) {
    return false
  }

  const data = (await response.json().catch(() => null)) as
    | { detail?: string }
    | null

  return response.ok && data?.detail === 'logado'
}
