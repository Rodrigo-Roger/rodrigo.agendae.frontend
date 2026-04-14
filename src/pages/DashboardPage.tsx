import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { listAppointments, listProfessionals } from '../features/clinic/api'
import { useClinicData } from '../features/clinic/useClinicData'
import type { AppointmentItem } from '../features/clinic/types'
import './DashboardPage.css'

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export function DashboardPage() {
  const {
    procedures,
    professionals,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    isLoading,
    errorMessage,
    clearError,
  } = useClinicData()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [filterDate, setFilterDate] = useState('')
  const [filterProcedureId, setFilterProcedureId] = useState<number>(0)
  const [filterProfessionalId, setFilterProfessionalId] = useState<number>(0)
  const [visibleAppointments, setVisibleAppointments] = useState<AppointmentItem[]>([])
  const [availableProfessionals, setAvailableProfessionals] = useState(professionals)
  const [isLoadingAppointments, setIsLoadingAppointments] = useState(false)
  const [isLoadingAvailableProfessionals, setIsLoadingAvailableProfessionals] = useState(false)
  const [cliente, setCliente] = useState('')
  const [procedimentoId, setProcedimentoId] = useState<number>(procedures[0]?.id ?? 0)
  const [profissionalId, setProfissionalId] = useState<number>(0)
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10))
  const [horario, setHorario] = useState('09:00')

  const currentProcedureId = procedures.some((item) => item.id === procedimentoId)
    ? procedimentoId
    : procedures[0]?.id ?? 0

  const currentProfessionalId = availableProfessionals.some((professional) => professional.id === profissionalId)
    ? profissionalId
    : availableProfessionals[0]?.id ?? 0

  const loadVisibleAppointments = useCallback(async () => {
    setIsLoadingAppointments(true)

    try {
      const nextAppointments = await listAppointments(procedures, {
        data: filterDate || undefined,
        servicoId: filterProcedureId || undefined,
        responsavelId: filterProfessionalId || undefined,
      })
      setVisibleAppointments(nextAppointments)
    } finally {
      setIsLoadingAppointments(false)
    }
  }, [procedures, filterDate, filterProcedureId, filterProfessionalId])

  useEffect(() => {
    if (procedures.length === 0) {
      setVisibleAppointments([])
      return
    }

    void loadVisibleAppointments()
  }, [procedures.length, loadVisibleAppointments])

  useEffect(() => {
    let isMounted = true

    const loadSelectableProfessionals = async () => {
      if (!currentProcedureId) {
        setAvailableProfessionals(professionals)
        return
      }

      setIsLoadingAvailableProfessionals(true)

      try {
        const nextProfessionals = await listProfessionals({ servicoId: currentProcedureId })

        if (isMounted) {
          setAvailableProfessionals(nextProfessionals)
          setProfissionalId((current) =>
            nextProfessionals.some((professional) => professional.id === current)
              ? current
              : nextProfessionals[0]?.id ?? 0,
          )
        }
      } finally {
        if (isMounted) {
          setIsLoadingAvailableProfessionals(false)
        }
      }
    }

    void loadSelectableProfessionals()

    return () => {
      isMounted = false
    }
  }, [currentProcedureId, professionals])

  const totalValue = useMemo(() => {
    return visibleAppointments.reduce((sum, item) => sum + item.valor, 0)
  }, [visibleAppointments])

  const resetAppointmentForm = () => {
    setEditingId(null)
    setCliente('')
    setProcedimentoId(procedures[0]?.id ?? 0)
    setProfissionalId(availableProfessionals[0]?.id ?? 0)
    setData(new Date().toISOString().slice(0, 10))
    setHorario('09:00')
    clearError()
    setIsFormOpen(false)
  }

  const handleCreateClick = () => {
    resetAppointmentForm()
    setIsFormOpen(true)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!cliente.trim() || !currentProcedureId || !currentProfessionalId || !data || !horario) {
      return
    }

    setIsSubmitting(true)
    const created = editingId
      ? await updateAppointment(editingId, {
          cliente: cliente.trim(),
          procedimentoId: currentProcedureId,
          profissionalId: currentProfessionalId,
          data,
          horario,
        })
      : await createAppointment({
          cliente: cliente.trim(),
          procedimentoId: currentProcedureId,
          profissionalId: currentProfessionalId,
          data,
          horario,
        })
    if (created) {
      await loadVisibleAppointments()
    }
    setIsSubmitting(false)

    if (!created) {
      return
    }

    resetAppointmentForm()
  }

  const handleEdit = (appointmentId: number) => {
    const appointment = visibleAppointments.find((item) => item.id === appointmentId)

    if (!appointment) {
      return
    }

    setEditingId(appointment.id)
    setCliente(appointment.cliente)
    setProcedimentoId(appointment.procedimentoId)
    setProfissionalId(appointment.profissionalId)
    setData(appointment.data)
    setHorario(appointment.horario)
    setIsFormOpen(true)
  }

  const handleDelete = async (appointmentId: number) => {
    const deleted = await deleteAppointment(appointmentId)

    if (!deleted) {
      return
    }

    await loadVisibleAppointments()
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <section className="dashboard-toolbar" aria-label="Filtros e acoes da agenda">
          <label className="dashboard-controls__field">
            <span>Data</span>
            <input type="date" value={filterDate} onChange={(event) => setFilterDate(event.target.value)} />
          </label>

          <label className="dashboard-controls__field">
            <span>Procedimento</span>
            <select value={filterProcedureId} onChange={(event) => setFilterProcedureId(Number(event.target.value))}>
              <option value={0}>Todos</option>
              {procedures.map((procedure) => (
                <option key={procedure.id} value={procedure.id}>
                  {procedure.nome}
                </option>
              ))}
            </select>
          </label>

          <label className="dashboard-controls__field">
            <span>Profissional</span>
            <select value={filterProfessionalId} onChange={(event) => setFilterProfessionalId(Number(event.target.value))}>
              <option value={0}>Todos</option>
              {professionals.map((professional) => (
                <option key={professional.id} value={professional.id}>
                  {professional.nome}
                </option>
              ))}
            </select>
          </label>

          <article className="dashboard-stat-card">
            <span>Atendimentos</span>
            <strong>{visibleAppointments.length}</strong>
          </article>

          <article className="dashboard-stat-card">
            <span>Valor previsto</span>
            <strong>{currencyFormatter.format(totalValue)}</strong>
          </article>

          <button className="dashboard-toolbar__action" type="button" onClick={handleCreateClick}>
            Novo agendamento
          </button>
        </section>

        {errorMessage ? <p className="dashboard-feedback dashboard-feedback--error">{errorMessage}</p> : null}

        {isLoading || isLoadingAppointments ? <p className="dashboard-feedback">Carregando agenda do backend...</p> : null}

        {isFormOpen ? (
          <div className="dashboard-modal" role="dialog" aria-modal="true" aria-label="Agendar cliente">
            <div
              className="dashboard-modal__backdrop"
              onClick={resetAppointmentForm}
            />
            <form className="dashboard-form dashboard-modal__content" onSubmit={handleSubmit}>
              <div className="dashboard-modal__header">
                <div>
                  <p className="dashboard-form-shell__eyebrow">{editingId ? 'Edicao' : 'Novo atendimento'}</p>
                  <h3>{editingId ? 'Editar agendamento' : 'Agendar cliente'}</h3>
                </div>
                <button
                  className="dashboard-modal__close"
                  type="button"
                  onClick={resetAppointmentForm}
                >
                  Fechar
                </button>
              </div>

              <label className="dashboard-form__field dashboard-form__field--wide">
                <span>Cliente</span>
                <input
                  type="text"
                  value={cliente}
                  placeholder="Nome da cliente"
                  maxLength={80}
                  onChange={(event) => setCliente(event.target.value)}
                  disabled={isSubmitting}
                />
              </label>

              <label className="dashboard-form__field">
                <span>Procedimento</span>
                <select
                  value={currentProcedureId}
                  onChange={(event) => {
                    const nextProcedureId = Number(event.target.value)
                    setProcedimentoId(nextProcedureId)
                    setProfissionalId(0)
                  }}
                  disabled={isSubmitting}
                >
                  <option value={0} disabled>
                    Selecione
                  </option>
                  {procedures.map((procedure) => (
                    <option key={procedure.id} value={procedure.id}>
                      {procedure.nome}
                    </option>
                  ))}
                </select>
              </label>

              <label className="dashboard-form__field">
                <span>Profissional</span>
                <select
                  value={currentProfessionalId}
                  onChange={(event) => setProfissionalId(Number(event.target.value))}
                  disabled={availableProfessionals.length === 0 || isSubmitting || isLoadingAvailableProfessionals}
                >
                  <option value={0} disabled>
                    {isLoadingAvailableProfessionals
                      ? 'Carregando profissionais...'
                      : availableProfessionals.length === 0
                        ? 'Sem profissional disponivel'
                        : 'Selecione'}
                  </option>
                  {availableProfessionals.map((professional) => (
                    <option key={professional.id} value={professional.id}>
                      {professional.nome}
                    </option>
                  ))}
                </select>
              </label>

              <label className="dashboard-form__field">
                <span>Data</span>
                <input type="date" value={data} onChange={(event) => setData(event.target.value)} disabled={isSubmitting} />
              </label>

              <label className="dashboard-form__field">
                <span>Horario</span>
                <input type="time" value={horario} onChange={(event) => setHorario(event.target.value)} disabled={isSubmitting} />
              </label>

              <div className="dashboard-form__actions">
                <button className="dashboard-form__submit" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Salvando...' : editingId ? 'Salvar alteracoes' : 'Agendar'}
                </button>
              </div>
            </form>
          </div>
        ) : null}

        <section className="dashboard-table-shell" aria-label="Agenda de atendimentos">
          <div className="dashboard-table-wrap">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Procedimento</th>
                  <th>Profissional</th>
                  <th>Data</th>
                  <th>Horario</th>
                  <th>Valor</th>
                  <th>Acoes</th>
                </tr>
              </thead>
              <tbody>
                {visibleAppointments.length > 0 ? (
                  visibleAppointments.map((item) => {
                    const procedure = procedures.find((procedureItem) => procedureItem.id === item.procedimentoId)
                    const professional = professionals.find((professionalItem) => professionalItem.id === item.profissionalId)

                    return (
                      <tr key={item.id}>
                        <td>{item.cliente}</td>
                        <td>{procedure?.nome || 'Procedimento removido'}</td>
                        <td>{professional?.nome || 'Profissional removida'}</td>
                        <td>{dateFormatter.format(new Date(`${item.data}T00:00:00`))}</td>
                        <td>{item.horario}</td>
                        <td>{currencyFormatter.format(item.valor)}</td>
                        <td>
                          <button className="dashboard-table__action" type="button" onClick={() => handleEdit(item.id)}>
                            Editar
                          </button>
                          <button className="dashboard-table__action" type="button" onClick={() => void handleDelete(item.id)}>
                            Excluir
                          </button>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="dashboard-table__empty">
                      Nenhum atendimento encontrado para o periodo selecionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  )
}
