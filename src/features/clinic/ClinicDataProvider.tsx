import { useMemo, useState, type ReactNode } from 'react'
import { CLINIC_STORAGE_KEYS } from './constants'
import { ClinicDataContext, type ClinicDataContextValue } from './context'
import { loadClinicState, nextId, saveStoredState } from './storage'
import {
  normalizeAppointmentDraft,
  normalizeProcedureDraft,
  normalizeProfessionalDraft,
} from './validators'
import type { AppointmentItem, ProcedureItem, ProfessionalItem } from './types'

function persistProcedures(updatedProcedures: ProcedureItem[]) {
  saveStoredState(CLINIC_STORAGE_KEYS.procedures, updatedProcedures)
}

function persistProfessionals(updatedProfessionals: ProfessionalItem[]) {
  saveStoredState(CLINIC_STORAGE_KEYS.professionals, updatedProfessionals)
}

function persistAppointments(updatedAppointments: AppointmentItem[]) {
  saveStoredState(CLINIC_STORAGE_KEYS.appointments, updatedAppointments)
}

export function ClinicDataProvider({ children }: { children: ReactNode }) {
  const initialState = useMemo(() => loadClinicState(), [])
  const [procedures, setProcedures] = useState<ProcedureItem[]>(initialState.procedures)
  const [professionals, setProfessionals] = useState<ProfessionalItem[]>(initialState.professionals)
  const [appointments, setAppointments] = useState<AppointmentItem[]>(initialState.appointments)

  const value = useMemo<ClinicDataContextValue>(() => {
    return {
      procedures,
      professionals,
      appointments,
      createProcedure: (procedure) => {
        const normalized = normalizeProcedureDraft(procedure)

        if (!normalized) {
          return false
        }

        const updatedProcedures = [...procedures, { id: nextId(procedures), ...normalized }]
        setProcedures(updatedProcedures)
        persistProcedures(updatedProcedures)
        return true
      },
      updateProcedure: (id, procedure) => {
        const normalized = normalizeProcedureDraft(procedure)

        if (!normalized || !procedures.some((item) => item.id === id)) {
          return false
        }

        const updatedProcedures = procedures.map((item) => (item.id === id ? { id, ...normalized } : item))
        const updatedAppointments = appointments.map((item) =>
          item.procedimentoId === id ? { ...item, valor: normalized.valor } : item,
        )

        setProcedures(updatedProcedures)
        setAppointments(updatedAppointments)
        persistProcedures(updatedProcedures)
        persistAppointments(updatedAppointments)
        return true
      },
      deleteProcedure: (id) => {
        const updatedProcedures = procedures.filter((item) => item.id !== id)
        const updatedProfessionals = professionals
          .map((professional) => ({
            ...professional,
            procedimentoIds: professional.procedimentoIds.filter((procedureId) => procedureId !== id),
          }))
          .filter((professional) => professional.procedimentoIds.length > 0)
        const updatedAppointments = appointments.filter((item) => item.procedimentoId !== id)

        setProcedures(updatedProcedures)
        setProfessionals(updatedProfessionals)
        setAppointments(updatedAppointments)
        persistProcedures(updatedProcedures)
        persistProfessionals(updatedProfessionals)
        persistAppointments(updatedAppointments)
      },
      createProfessional: (professional) => {
        const normalized = normalizeProfessionalDraft(professional, procedures)

        if (!normalized) {
          return false
        }

        const updatedProfessionals = [...professionals, { id: nextId(professionals), ...normalized }]
        setProfessionals(updatedProfessionals)
        persistProfessionals(updatedProfessionals)
        return true
      },
      updateProfessional: (id, professional) => {
        const normalized = normalizeProfessionalDraft(professional, procedures)

        if (!normalized || !professionals.some((item) => item.id === id)) {
          return false
        }

        const updatedProfessionals = professionals.map((item) => (item.id === id ? { id, ...normalized } : item))
        const updatedAppointments = appointments.filter(
          (item) => item.profissionalId !== id || normalized.procedimentoIds.includes(item.procedimentoId),
        )

        setProfessionals(updatedProfessionals)
        setAppointments(updatedAppointments)
        persistProfessionals(updatedProfessionals)
        persistAppointments(updatedAppointments)
        return true
      },
      deleteProfessional: (id) => {
        const updatedProfessionals = professionals.filter((item) => item.id !== id)
        const updatedAppointments = appointments.filter((item) => item.profissionalId !== id)

        setProfessionals(updatedProfessionals)
        setAppointments(updatedAppointments)
        persistProfessionals(updatedProfessionals)
        persistAppointments(updatedAppointments)
      },
      createAppointment: (appointment) => {
        const normalized = normalizeAppointmentDraft(appointment, procedures, professionals)

        if (!normalized) {
          return false
        }

        const updatedAppointments = [...appointments, { id: nextId(appointments), ...normalized }]
        setAppointments(updatedAppointments)
        persistAppointments(updatedAppointments)
        return true
      },
      deleteAppointment: (id) => {
        const updatedAppointments = appointments.filter((item) => item.id !== id)
        setAppointments(updatedAppointments)
        persistAppointments(updatedAppointments)
      },
    }
  }, [appointments, procedures, professionals])

  return <ClinicDataContext.Provider value={value}>{children}</ClinicDataContext.Provider>
}
