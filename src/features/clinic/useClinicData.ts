import { useContext } from 'react'
import { ClinicDataContext } from './context'

export function useClinicData() {
  const context = useContext(ClinicDataContext)

  if (!context) {
    throw new Error('useClinicData deve ser usado dentro de ClinicDataProvider.')
  }

  return context
}
