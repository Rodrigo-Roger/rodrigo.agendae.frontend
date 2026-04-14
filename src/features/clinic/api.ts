import { apiFetch } from '../../services/http'
import type {
  AppointmentDraft,
  AppointmentItem,
  ProcedureDraft,
  ProcedureItem,
  ProfessionalDraft,
  ProfessionalItem,
} from './types'

interface ApiProcedure {
  id: number
  nome: string
  descricao: string
  duracao: string
  duracao_minutos: number
  valor: number | string
}

interface ApiProfessional {
  id: number
  nome: string
  especialidade?: string
  servico_ids?: number[]
}

interface ApiAppointment {
  id: number
  nome: string
  data_hora: string
  servico_id?: number
  responsavel_id?: number
  servico?: { id?: number }
  responsavel?: { id?: number }
}

interface PaginatedResponse<T> {
  results?: T[]
  items?: T[]
}

export interface AppointmentFilters {
  data?: string
  servicoId?: number
  responsavelId?: number
}

function buildQueryString(filters: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '' && value !== 0) {
      searchParams.set(key, String(value))
    }
  })

  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

function formatDurationLabel(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) {
    return `${hours}h`
  }

  return `${hours}h ${remainingMinutes} min`
}

function parseDurationToMinutes(value: string) {
  const normalized = value.trim().toLowerCase()

  if (!normalized) {
    return null
  }

  if (/^\d+$/.test(normalized)) {
    return Number(normalized)
  }

  const timeMatch = normalized.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/)

  if (timeMatch) {
    const hours = Number(timeMatch[1])
    const minutes = Number(timeMatch[2])
    return hours * 60 + minutes
  }

  const hourMatch = normalized.match(/(\d+)\s*h/)
  const minuteMatch = normalized.match(/(\d+)\s*min/)
  const hours = hourMatch ? Number(hourMatch[1]) : 0
  const minutes = minuteMatch ? Number(minuteMatch[1]) : 0
  const totalMinutes = hours * 60 + minutes

  return totalMinutes > 0 ? totalMinutes : null
}

function getErrorMessageFromPayload(payload: unknown) {
  if (!payload || typeof payload !== 'object') {
    return null
  }

  if ('detail' in payload && typeof payload.detail === 'string') {
    return payload.detail
  }

  const messages = Object.entries(payload)
    .flatMap(([, value]) => {
      if (typeof value === 'string') {
        return [value]
      }

      if (Array.isArray(value)) {
        return value.filter((item): item is string => typeof item === 'string')
      }

      return []
    })
    .filter(Boolean)

  return messages[0] || null
}

async function parseJson<T>(response: Response) {
  return (await response.json().catch(() => null)) as T | null
}

async function requestJson<T>(path: string, init?: RequestInit) {
  const response = await apiFetch(path, init)
  const data = await parseJson<T>(response)

  if (!response.ok) {
    throw new Error(getErrorMessageFromPayload(data) || 'A requisicao ao backend falhou.')
  }

  if (data === null) {
    throw new Error('O backend retornou uma resposta vazia.')
  }

  return data
}

async function requestWithoutBody(path: string, init?: RequestInit) {
  const response = await apiFetch(path, init)

  if (response.ok) {
    return
  }

  const data = await parseJson<unknown>(response)
  throw new Error(getErrorMessageFromPayload(data) || 'A requisicao ao backend falhou.')
}

function extractList<T>(payload: T[] | PaginatedResponse<T>) {
  if (Array.isArray(payload)) {
    return payload
  }

  if (Array.isArray(payload.results)) {
    return payload.results
  }

  if (Array.isArray(payload.items)) {
    return payload.items
  }

  throw new Error('O backend retornou uma lista em formato inesperado.')
}

function toProcedureItem(item: ApiProcedure): ProcedureItem {
  const valor = typeof item.valor === 'number' ? item.valor : Number(item.valor)

  return {
    id: item.id,
    nome: item.nome,
    valor: Number.isFinite(valor) ? valor : 0,
    tempo: formatDurationLabel(item.duracao_minutos),
    observacao: item.descricao || '',
    duracaoMinutos: item.duracao_minutos,
  }
}

function toProfessionalItem(item: ApiProfessional): ProfessionalItem {
  return {
    id: item.id,
    nome: item.nome,
    especialidade: item.especialidade || '',
    procedimentoIds: item.servico_ids || [],
  }
}

function formatOffset(date: Date) {
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absolute = Math.abs(offsetMinutes)
  const hours = String(Math.floor(absolute / 60)).padStart(2, '0')
  const minutes = String(absolute % 60).padStart(2, '0')
  return `${sign}${hours}:${minutes}`
}

function buildAppointmentDateTime(date: string, time: string) {
  const localDate = new Date(`${date}T${time}:00`)
  return `${date}T${time}:00${formatOffset(localDate)}`
}

function toAppointmentItem(item: ApiAppointment, procedures: ProcedureItem[]): AppointmentItem {
  const serviceId = item.servico_id || item.servico?.id || 0
  const procedure = procedures.find((entry) => entry.id === serviceId)

  return {
    id: item.id,
    cliente: item.nome,
    procedimentoId: serviceId,
    profissionalId: item.responsavel_id || item.responsavel?.id || 0,
    data: item.data_hora.slice(0, 10),
    horario: item.data_hora.slice(11, 16),
    dataHora: item.data_hora,
    valor: procedure?.valor || 0,
  }
}

function buildProcedurePayload(procedure: ProcedureDraft) {
  const durationMinutes = parseDurationToMinutes(procedure.tempo)

  if (!durationMinutes) {
    throw new Error('Informe a duracao como minutos, HH:MM ou texto como 1h 20 min.')
  }

  return {
    nome: procedure.nome,
    descricao: procedure.observacao,
    duracao: durationMinutes,
    valor: procedure.valor,
  }
}

function buildProfessionalPayload(professional: ProfessionalDraft) {
  return {
    nome: professional.nome,
    especialidade: professional.especialidade,
    servico_ids: professional.procedimentoIds,
  }
}

function buildAppointmentPayload(appointment: AppointmentDraft) {
  return {
    nome: appointment.cliente,
    data_hora: buildAppointmentDateTime(appointment.data, appointment.horario),
    servico_id: appointment.procedimentoId,
    responsavel_id: appointment.profissionalId,
  }
}

export async function loadClinicSnapshot() {
  const [proceduresResponse, professionalsResponse, appointmentsResponse] = await Promise.all([
    requestJson<ApiProcedure[] | PaginatedResponse<ApiProcedure>>('/api/servicos/'),
    requestJson<ApiProfessional[] | PaginatedResponse<ApiProfessional>>('/api/responsaveis/'),
    requestJson<ApiAppointment[] | PaginatedResponse<ApiAppointment>>('/api/agendamentos/'),
  ])

  const procedures = extractList(proceduresResponse).map(toProcedureItem)
  const professionals = extractList(professionalsResponse).map(toProfessionalItem)
  const appointments = extractList(appointmentsResponse).map((item) => toAppointmentItem(item, procedures))

  return { procedures, professionals, appointments }
}

export async function listProfessionals(filters?: { servicoId?: number }) {
  const query = buildQueryString({ servico_id: filters?.servicoId })
  const response = await requestJson<ApiProfessional[] | PaginatedResponse<ApiProfessional>>(
    `/api/responsaveis/${query}`,
  )
  return extractList(response).map(toProfessionalItem)
}

export async function createProcedureRequest(procedure: ProcedureDraft) {
  await requestJson<ApiProcedure>('/api/servicos/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildProcedurePayload(procedure)),
  })
}

export async function updateProcedureRequest(id: number, procedure: ProcedureDraft) {
  await requestJson<ApiProcedure>(`/api/servicos/${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildProcedurePayload(procedure)),
  })
}

export function deleteProcedureRequest(id: number) {
  return requestWithoutBody(`/api/servicos/${id}/`, {
    method: 'DELETE',
  })
}

export async function createProfessionalRequest(professional: ProfessionalDraft) {
  await requestJson<ApiProfessional>('/api/responsaveis/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildProfessionalPayload(professional)),
  })
}

export async function updateProfessionalRequest(id: number, professional: ProfessionalDraft) {
  await requestJson<ApiProfessional>(`/api/responsaveis/${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildProfessionalPayload(professional)),
  })
}

export function deleteProfessionalRequest(id: number) {
  return requestWithoutBody(`/api/responsaveis/${id}/`, {
    method: 'DELETE',
  })
}

export async function createAppointmentRequest(appointment: AppointmentDraft) {
  await requestJson<ApiAppointment>('/api/agendamentos/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildAppointmentPayload(appointment)),
  })
}

export async function listAppointments(procedures: ProcedureItem[], filters?: AppointmentFilters) {
  const query = buildQueryString({
    data: filters?.data,
    servico_id: filters?.servicoId,
    responsavel_id: filters?.responsavelId,
  })
  const response = await requestJson<ApiAppointment[] | PaginatedResponse<ApiAppointment>>(
    `/api/agendamentos/${query}`,
  )
  return extractList(response).map((item) => toAppointmentItem(item, procedures))
}

export async function updateAppointmentRequest(id: number, appointment: AppointmentDraft) {
  await requestJson<ApiAppointment>(`/api/agendamentos/${id}/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildAppointmentPayload(appointment)),
  })
}

export function deleteAppointmentRequest(id: number) {
  return requestWithoutBody(`/api/agendamentos/${id}/`, {
    method: 'DELETE',
  })
}
