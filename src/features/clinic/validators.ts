import type {
  AppointmentDraft,
  AppointmentItem,
  ClinicDataState,
  ProcedureDraft,
  ProcedureItem,
  ProfessionalDraft,
  ProfessionalItem,
} from './types'

const MAX_NAME_LENGTH = 80
const MAX_NOTE_LENGTH = 240
const MAX_TIME_LABEL_LENGTH = 40
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^\d{2}:\d{2}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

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

  return { nome, procedimentoIds }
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
    valor: procedure.valor,
  }
}

function parseProcedureItem(value: unknown): ProcedureItem | null {
  if (!isRecord(value)) {
    return null
  }

  const id = normalizeId(value.id)
  const draft = normalizeProcedureDraft({
    nome: value.nome as string,
    valor: value.valor as number,
    tempo: value.tempo as string,
    observacao: value.observacao as string,
  })

  if (!id || !draft) {
    return null
  }

  return { id, ...draft }
}

function parseProfessionalItem(value: unknown, procedures: ProcedureItem[]): ProfessionalItem | null {
  if (!isRecord(value) || !Array.isArray(value.procedimentoIds)) {
    return null
  }

  const id = normalizeId(value.id)
  const draft = normalizeProfessionalDraft(
    {
      nome: value.nome as string,
      procedimentoIds: value.procedimentoIds as number[],
    },
    procedures,
  )

  if (!id || !draft) {
    return null
  }

  return { id, ...draft }
}

function parseAppointmentItem(
  value: unknown,
  procedures: ProcedureItem[],
  professionals: ProfessionalItem[],
): AppointmentItem | null {
  if (!isRecord(value)) {
    return null
  }

  const id = normalizeId(value.id)
  const normalized = normalizeAppointmentDraft(
    {
      cliente: value.cliente as string,
      procedimentoId: value.procedimentoId as number,
      profissionalId: value.profissionalId as number,
      data: value.data as string,
      horario: value.horario as string,
    },
    procedures,
    professionals,
  )

  if (!id || !normalized) {
    return null
  }

  return { id, ...normalized }
}

export function sanitizeClinicState(state: ClinicDataState) {
  const procedures = state.procedures
    .map((item) => parseProcedureItem(item))
    .filter((item): item is ProcedureItem => item !== null)

  const professionals = state.professionals
    .map((item) => parseProfessionalItem(item, procedures))
    .filter((item): item is ProfessionalItem => item !== null)

  const appointments = state.appointments
    .map((item) => parseAppointmentItem(item, procedures, professionals))
    .filter((item): item is AppointmentItem => item !== null)

  return { procedures, professionals, appointments }
}
