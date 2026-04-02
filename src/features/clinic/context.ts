import { createContext } from 'react'
import type { AppointmentDraft, AppointmentItem, ProcedureDraft, ProcedureItem, ProfessionalDraft, ProfessionalItem } from './types'

export interface ClinicDataContextValue {
  procedures: ProcedureItem[]
  professionals: ProfessionalItem[]
  appointments: AppointmentItem[]
  createProcedure: (procedure: ProcedureDraft) => boolean
  updateProcedure: (id: number, procedure: ProcedureDraft) => boolean
  deleteProcedure: (id: number) => void
  createProfessional: (professional: ProfessionalDraft) => boolean
  updateProfessional: (id: number, professional: ProfessionalDraft) => boolean
  deleteProfessional: (id: number) => void
  createAppointment: (appointment: AppointmentDraft) => boolean
  deleteAppointment: (id: number) => void
}

export const ClinicDataContext = createContext<ClinicDataContextValue | null>(null)
