import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ClinicDataContext, type ClinicDataContextValue } from './context'
import {
  createAppointmentRequest,
  createProcedureRequest,
  createProfessionalRequest,
  deleteAppointmentRequest,
  deleteProcedureRequest,
  deleteProfessionalRequest,
  loadClinicSnapshot,
  updateAppointmentRequest,
  updateProcedureRequest,
  updateProfessionalRequest,
} from './api'
import {
  normalizeAppointmentDraft,
  normalizeProcedureDraft,
  normalizeProfessionalDraft,
} from './validators'
import type { AppointmentItem, ProcedureItem, ProfessionalItem } from './types'

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Nao foi possivel sincronizar os dados com o backend.'
}

export function ClinicDataProvider({ children }: { children: ReactNode }) {
  const [procedures, setProcedures] = useState<ProcedureItem[]>([])
  const [professionals, setProfessionals] = useState<ProfessionalItem[]>([])
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const refreshClinicData = async () => {
    const snapshot = await loadClinicSnapshot()
    setProcedures(snapshot.procedures)
    setProfessionals(snapshot.professionals)
    setAppointments(snapshot.appointments)
  }

  useEffect(() => {
    let isMounted = true

    const loadInitialData = async () => {
      try {
        const snapshot = await loadClinicSnapshot()

        if (!isMounted) {
          return
        }

        setProcedures(snapshot.procedures)
        setProfessionals(snapshot.professionals)
        setAppointments(snapshot.appointments)
        setErrorMessage(null)
      } catch (error) {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error))
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadInitialData()

    return () => {
      isMounted = false
    }
  }, [])

  const executeMutation = async (action: () => Promise<void>) => {
    try {
      setErrorMessage(null)
      await action()
      return true
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      return false
    }
  }

  const value = useMemo<ClinicDataContextValue>(() => {
    return {
      procedures,
      professionals,
      appointments,
      isLoading,
      errorMessage,
      clearError: () => setErrorMessage(null),
      createProcedure: (procedure) => {
        const normalized = normalizeProcedureDraft(procedure)

        if (!normalized) {
          setErrorMessage('Preencha nome, valor e duracao do procedimento corretamente.')
          return Promise.resolve(false)
        }

        return executeMutation(async () => {
          await createProcedureRequest(normalized)
          await refreshClinicData()
        })
      },
      updateProcedure: (id, procedure) => {
        const normalized = normalizeProcedureDraft(procedure)

        if (!normalized || !procedures.some((item) => item.id === id)) {
          setErrorMessage('Nao foi possivel validar os dados do procedimento.')
          return Promise.resolve(false)
        }

        return executeMutation(async () => {
          await updateProcedureRequest(id, normalized)
          await refreshClinicData()
        })
      },
      deleteProcedure: (id) =>
        executeMutation(async () => {
          await deleteProcedureRequest(id)
          await refreshClinicData()
        }),
      createProfessional: (professional) => {
        const normalized = normalizeProfessionalDraft(professional, procedures)

        if (!normalized) {
          setErrorMessage('Informe nome e ao menos um procedimento valido para a profissional.')
          return Promise.resolve(false)
        }

        return executeMutation(async () => {
          await createProfessionalRequest(normalized)
          await refreshClinicData()
        })
      },
      updateProfessional: (id, professional) => {
        const normalized = normalizeProfessionalDraft(professional, procedures)

        if (!normalized || !professionals.some((item) => item.id === id)) {
          setErrorMessage('Nao foi possivel validar os dados da profissional.')
          return Promise.resolve(false)
        }

        return executeMutation(async () => {
          await updateProfessionalRequest(id, normalized)
          await refreshClinicData()
        })
      },
      deleteProfessional: (id) =>
        executeMutation(async () => {
          await deleteProfessionalRequest(id)
          await refreshClinicData()
        }),
      createAppointment: (appointment) => {
        const normalized = normalizeAppointmentDraft(appointment, procedures, professionals)

        if (!normalized) {
          setErrorMessage('Confira cliente, data, horario e a compatibilidade entre profissional e procedimento.')
          return Promise.resolve(false)
        }

        return executeMutation(async () => {
          await createAppointmentRequest(normalized)
          await refreshClinicData()
        })
      },
      updateAppointment: (id, appointment) => {
        const normalized = normalizeAppointmentDraft(appointment, procedures, professionals)

        if (!normalized || !appointments.some((item) => item.id === id)) {
          setErrorMessage('Nao foi possivel validar os dados do agendamento.')
          return Promise.resolve(false)
        }

        return executeMutation(async () => {
          await updateAppointmentRequest(id, normalized)
          await refreshClinicData()
        })
      },
      deleteAppointment: (id) =>
        executeMutation(async () => {
          await deleteAppointmentRequest(id)
          await refreshClinicData()
        }),
    }
  }, [appointments, errorMessage, isLoading, procedures, professionals])

  return <ClinicDataContext.Provider value={value}>{children}</ClinicDataContext.Provider>
}
