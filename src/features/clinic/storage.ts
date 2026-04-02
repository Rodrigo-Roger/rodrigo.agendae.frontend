import { APPOINTMENT_SEED, CLINIC_STORAGE_KEYS, PROCEDURE_SEED, PROFESSIONAL_SEED } from './constants'
import { sanitizeClinicState } from './validators'
import type { AppointmentItem, ProcedureItem, ProfessionalItem } from './types'

function canUseStorage() {
  return typeof window !== 'undefined'
}

function loadStoredArray<T>(key: string, fallback: T[]) {
  if (!canUseStorage()) {
    return fallback
  }

  try {
    const storedValue = window.localStorage.getItem(key)

    if (!storedValue) {
      return fallback
    }

    const parsedValue = JSON.parse(storedValue) as unknown
    return Array.isArray(parsedValue) ? (parsedValue as T[]) : fallback
  } catch {
    return fallback
  }
}

export function saveStoredState<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

export function loadClinicState() {
  return sanitizeClinicState({
    procedures: loadStoredArray<ProcedureItem>(CLINIC_STORAGE_KEYS.procedures, PROCEDURE_SEED),
    professionals: loadStoredArray<ProfessionalItem>(CLINIC_STORAGE_KEYS.professionals, PROFESSIONAL_SEED),
    appointments: loadStoredArray<AppointmentItem>(CLINIC_STORAGE_KEYS.appointments, APPOINTMENT_SEED),
  })
}

export function nextId<T extends { id: number }>(items: T[]) {
  return items.reduce((maximum, item) => Math.max(maximum, item.id), 0) + 1
}
