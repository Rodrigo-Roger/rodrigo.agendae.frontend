export interface ProcedureItem {
  id: number
  nome: string
  valor: number
  tempo: string
  observacao: string
}

export interface ProfessionalItem {
  id: number
  nome: string
  procedimentoIds: number[]
}

export interface AppointmentItem {
  id: number
  cliente: string
  procedimentoId: number
  profissionalId: number
  data: string
  horario: string
  valor: number
}

export interface ClinicDataState {
  procedures: ProcedureItem[]
  professionals: ProfessionalItem[]
  appointments: AppointmentItem[]
}

export type ProcedureDraft = Omit<ProcedureItem, 'id'>
export type ProfessionalDraft = Omit<ProfessionalItem, 'id'>
export type AppointmentDraft = Omit<AppointmentItem, 'id' | 'valor'>
