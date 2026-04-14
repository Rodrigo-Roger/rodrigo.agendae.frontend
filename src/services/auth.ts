import { apiFetch, ensureCsrfToken } from './http'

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

function normalizeCredential(value: string, maxLength: number) {
  return value.trim().slice(0, maxLength)
}

async function parseJson<T>(response: Response) {
  return (await response.json().catch(() => null)) as T | null
}

export async function signin(params: SigninParams) {
  const username = normalizeCredential(params.username, 120)
  const password = normalizeCredential(params.password, 120)

  if (!username || !password) {
    throw new Error('Informe usuario e senha validos.')
  }

  const csrfToken = await ensureCsrfToken()

  if (!csrfToken) {
    throw new Error('Nao foi possivel obter o token CSRF do backend.')
  }

  const response = await apiFetch(LOGIN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrfToken,
    },
    body: JSON.stringify({ username, password }),
  })

  const data = await parseJson<AuthResponse | { detail?: string }>(response)

  if (!response.ok || !data || !('user' in data)) {
    throw new Error(data?.detail || 'Nao foi possivel entrar.')
  }

  return data
}

export async function logout() {
  const csrfToken = await ensureCsrfToken()

  if (!csrfToken) {
    throw new Error('Nao foi possivel obter o token CSRF do backend.')
  }

  const response = await apiFetch(LOGOUT_URL, {
    method: 'POST',
    headers: {
      'X-CSRFToken': csrfToken,
    },
  })

  const data = await parseJson<{ detail?: string }>(response)

  if (!response.ok) {
    throw new Error(data?.detail || 'Nao foi possivel encerrar a sessao.')
  }

  return data
}

export async function getCurrentUser() {
  const response = await apiFetch(ME_URL, {
    method: 'GET',
  })

  if (response.status === 401) {
    return null
  }

  const data = await parseJson<MeResponse>(response)

  if (!response.ok || !data?.authenticated) {
    throw new Error('Nao foi possivel carregar a sessao atual.')
  }

  return data.user
}
