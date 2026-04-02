import type { AppointmentItem, ProcedureItem, ProfessionalItem } from './types'

export const CLINIC_STORAGE_KEYS = {
  procedures: 'agendae.procedures',
  professionals: 'agendae.professionals',
  appointments: 'agendae.appointments',
} as const

export const PROCEDURE_SEED: ProcedureItem[] = [
  { id: 1, nome: 'Corte Feminino', valor: 95, tempo: '45 min', observacao: 'Inclui finalizacao simples' },
  { id: 2, nome: 'Escova Modelada', valor: 120, tempo: '1h', observacao: 'Ideal para ocasioes especiais' },
  { id: 3, nome: 'Hidratacao Profunda', valor: 150, tempo: '1h 20 min', observacao: 'Tratamento capilar intensivo' },
  { id: 4, nome: 'Design de Sobrancelha', valor: 80, tempo: '30 min', observacao: 'Modelagem com acabamento natural' },
  { id: 5, nome: 'Pedicure Spa', valor: 110, tempo: '50 min', observacao: 'Servico completo de pes' },
  { id: 6, nome: 'Manicure Gel', valor: 95, tempo: '40 min', observacao: 'Acabamento com esmaltacao em gel' },
]

export const PROFESSIONAL_SEED: ProfessionalItem[] = [
  { id: 1, nome: 'Juliana Mendes', procedimentoIds: [1, 2, 3] },
  { id: 2, nome: 'Carla Souza', procedimentoIds: [5, 6] },
  { id: 3, nome: 'Mariana Alves', procedimentoIds: [4] },
]

export const APPOINTMENT_SEED: AppointmentItem[] = [
  { id: 1, cliente: 'Ana Paula Costa', procedimentoId: 2, profissionalId: 1, data: '2026-04-02', horario: '09:30', valor: 120 },
  { id: 2, cliente: 'Bianca Torres', procedimentoId: 6, profissionalId: 2, data: '2026-04-03', horario: '13:00', valor: 95 },
]
