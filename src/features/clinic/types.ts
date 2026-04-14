export interface ProcedureItem {
  id: number
  nome: string
  valor: number
  tempo: string
  observacao: string
  duracaoMinutos: number
}

export interface ProfessionalItem {
  id: number
  nome: string
  especialidade: string
  procedimentoIds: number[]
}

export interface AppointmentItem {
  id: number
  cliente: string
  procedimentoId: number
  profissionalId: number
  data: string
  horario: string
  dataHora: string
  valor: number
}

export interface ClinicDataState {
  procedures: ProcedureItem[]
  professionals: ProfessionalItem[]
  appointments: AppointmentItem[]
}

export type ProcedureDraft = Omit<ProcedureItem, 'id' | 'duracaoMinutos'>
export type ProfessionalDraft = Omit<ProfessionalItem, 'id'>
export type AppointmentDraft = Omit<AppointmentItem, 'id' | 'valor' | 'dataHora'>
