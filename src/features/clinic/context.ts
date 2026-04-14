import { createContext } from 'react'
import type { AppointmentDraft, AppointmentItem, ProcedureDraft, ProcedureItem, ProfessionalDraft, ProfessionalItem } from './types'

export interface ClinicDataContextValue {
  procedures: ProcedureItem[]
  professionals: ProfessionalItem[]
  appointments: AppointmentItem[]
  isLoading: boolean
  errorMessage: string | null
  clearError: () => void
  createProcedure: (procedure: ProcedureDraft) => Promise<boolean>
  updateProcedure: (id: number, procedure: ProcedureDraft) => Promise<boolean>
  deleteProcedure: (id: number) => Promise<boolean>
  createProfessional: (professional: ProfessionalDraft) => Promise<boolean>
  updateProfessional: (id: number, professional: ProfessionalDraft) => Promise<boolean>
  deleteProfessional: (id: number) => Promise<boolean>
  createAppointment: (appointment: AppointmentDraft) => Promise<boolean>
  updateAppointment: (id: number, appointment: AppointmentDraft) => Promise<boolean>
  deleteAppointment: (id: number) => Promise<boolean>
}

export const ClinicDataContext = createContext<ClinicDataContextValue | null>(null)
