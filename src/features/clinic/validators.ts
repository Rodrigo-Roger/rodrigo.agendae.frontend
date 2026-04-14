import type {
  AppointmentDraft,
  ProcedureDraft,
  ProcedureItem,
  ProfessionalDraft,
  ProfessionalItem,
} from './types'

const MAX_NAME_LENGTH = 80
const MAX_NOTE_LENGTH = 240
const MAX_SPECIALTY_LENGTH = 120
const MAX_TIME_LABEL_LENGTH = 40
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^\d{2}:\d{2}$/

function normalizeText(value: unknown, maxLength: number) {
  if (typeof value !== 'string') {
    return ''
  }

  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength)
}

function normalizeNumber(value: unknown) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null
  }

  return Math.round(value * 100) / 100
}

function normalizeId(value: unknown) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value <= 0) {
    return null
  }

  return value
}

function isIsoDate(value: string) {
  return DATE_PATTERN.test(value)
}

function isTimeValue(value: string) {
  return TIME_PATTERN.test(value)
}

export function normalizeProcedureDraft(value: ProcedureDraft) {
  const nome = normalizeText(value.nome, MAX_NAME_LENGTH)
  const tempo = normalizeText(value.tempo, MAX_TIME_LABEL_LENGTH)
  const observacao = normalizeText(value.observacao, MAX_NOTE_LENGTH)
  const valor = normalizeNumber(value.valor)

  if (!nome || !tempo || valor === null) {
    return null
  }

  return { nome, tempo, observacao, valor }
}

export function normalizeProfessionalDraft(value: ProfessionalDraft, procedures: ProcedureItem[]) {
  const nome = normalizeText(value.nome, MAX_NAME_LENGTH)
  const especialidade = normalizeText(value.especialidade, MAX_SPECIALTY_LENGTH)
  const validProcedureIds = new Set(procedures.map((item) => item.id))
  const procedimentoIds = Array.from(
    new Set(
      value.procedimentoIds
        .map((item) => normalizeId(item))
        .filter((item): item is number => item !== null && validProcedureIds.has(item)),
    ),
  )

  if (!nome || procedimentoIds.length === 0) {
    return null
  }

  return { nome, especialidade, procedimentoIds }
}

export function normalizeAppointmentDraft(
  value: AppointmentDraft,
  procedures: ProcedureItem[],
  professionals: ProfessionalItem[],
) {
  const cliente = normalizeText(value.cliente, MAX_NAME_LENGTH)
  const procedimentoId = normalizeId(value.procedimentoId)
  const profissionalId = normalizeId(value.profissionalId)
  const data = normalizeText(value.data, 10)
  const horario = normalizeText(value.horario, 5)

  if (!cliente || !procedimentoId || !profissionalId || !isIsoDate(data) || !isTimeValue(horario)) {
    return null
  }

  const procedure = procedures.find((item) => item.id === procedimentoId)
  const professional = professionals.find((item) => item.id === profissionalId)

  if (!procedure || !professional || !professional.procedimentoIds.includes(procedimentoId)) {
    return null
  }

  return {
    cliente,
    procedimentoId,
    profissionalId,
    data,
    horario,
    dataHora: '',
    valor: procedure.valor,
  }
}
