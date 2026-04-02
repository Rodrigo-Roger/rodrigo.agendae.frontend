import { useMemo, useState, type FormEvent } from 'react'
import { useClinicData } from '../features/clinic/useClinicData'
import './DashboardPage.css'

type DashboardPeriod = 'todos' | 'hoje' | 'semana' | 'mes' | 'personalizado'

function getStartOfDay(date: Date) {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  return value
}

function getEndOfDay(date: Date) {
  const value = new Date(date)
  value.setHours(23, 59, 59, 999)
  return value
}

function getDateRange(period: DashboardPeriod, customStart?: string, customEnd?: string) {
  const now = new Date()

  if (period === 'todos') {
    return null
  }

  if (period === 'hoje') {
    return {
      start: getStartOfDay(now),
      end: getEndOfDay(now),
    }
  }

  if (period === 'semana') {
    const start = getStartOfDay(now)
    start.setDate(now.getDate() - now.getDay())

    const end = getEndOfDay(new Date(start))
    end.setDate(start.getDate() + 6)

    return { start, end }
  }

  if (period === 'mes') {
    const start = getStartOfDay(new Date(now.getFullYear(), now.getMonth(), 1))
    const end = getEndOfDay(new Date(now.getFullYear(), now.getMonth() + 1, 0))
    return { start, end }
  }

  if (!customStart || !customEnd) {
    return null
  }

  const start = getStartOfDay(new Date(`${customStart}T00:00:00`))
  const end = getEndOfDay(new Date(`${customEnd}T00:00:00`))

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return null
  }

  return { start, end }
}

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
  const { appointments, procedures, professionals, createAppointment, deleteAppointment } = useClinicData()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [period, setPeriod] = useState<DashboardPeriod>('todos')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [cliente, setCliente] = useState('')
  const [procedimentoId, setProcedimentoId] = useState<number>(procedures[0]?.id ?? 0)
  const [profissionalId, setProfissionalId] = useState<number>(0)
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10))
  const [horario, setHorario] = useState('09:00')

  const currentProcedureId = procedures.some((item) => item.id === procedimentoId)
    ? procedimentoId
    : procedures[0]?.id ?? 0

  const selectedProcedure = procedures.find((item) => item.id === currentProcedureId)

  const availableProfessionals = useMemo(() => {
    if (!selectedProcedure) {
      return professionals
    }

    return professionals.filter((professional) => professional.procedimentoIds.includes(selectedProcedure.id))
  }, [professionals, selectedProcedure])

  const currentProfessionalId = availableProfessionals.some((professional) => professional.id === profissionalId)
    ? profissionalId
    : availableProfessionals[0]?.id ?? 0

  const filteredAppointments = useMemo(() => {
    const range = getDateRange(period, startDate, endDate)

    if (!range) {
      return appointments
    }

    return appointments.filter((item) => {
      const date = new Date(`${item.data}T00:00:00`)
      return date >= range.start && date <= range.end
    })
  }, [appointments, period, startDate, endDate])

  const totalValue = useMemo(() => {
    return filteredAppointments.reduce((sum, item) => sum + item.valor, 0)
  }, [filteredAppointments])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!cliente.trim() || !currentProcedureId || !currentProfessionalId || !data || !horario) {
      return
    }

    const created = createAppointment({
      cliente: cliente.trim(),
      procedimentoId: currentProcedureId,
      profissionalId: currentProfessionalId,
      data,
      horario,
    })

    if (!created) {
      return
    }

    setCliente('')
    setProcedimentoId(procedures[0]?.id ?? 0)
    setProfissionalId(availableProfessionals[0]?.id ?? 0)
    setData(new Date().toISOString().slice(0, 10))
    setHorario('09:00')
    setIsFormOpen(false)
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <section className="dashboard-toolbar" aria-label="Filtros e acoes da agenda">
          <label className="dashboard-controls__field">
            <span>Periodo</span>
            <select value={period} onChange={(event) => setPeriod(event.target.value as DashboardPeriod)}>
              <option value="todos">Todos</option>
              <option value="hoje">Hoje</option>
              <option value="semana">Semana atual</option>
              <option value="mes">Mes atual</option>
              <option value="personalizado">Personalizado</option>
            </select>
          </label>

          <label className="dashboard-controls__field">
            <span>Data inicial</span>
            <input
              type="date"
              value={startDate}
              disabled={period !== 'personalizado'}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label className="dashboard-controls__field">
            <span>Data final</span>
            <input
              type="date"
              value={endDate}
              disabled={period !== 'personalizado'}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>

          <article className="dashboard-stat-card">
            <span>Atendimentos</span>
            <strong>{filteredAppointments.length}</strong>
          </article>

          <article className="dashboard-stat-card">
            <span>Valor previsto</span>
            <strong>{currencyFormatter.format(totalValue)}</strong>
          </article>

          <button className="dashboard-toolbar__action" type="button" onClick={() => setIsFormOpen(true)}>
            Agendar
          </button>
        </section>

        {isFormOpen ? (
          <div className="dashboard-modal" role="dialog" aria-modal="true" aria-label="Agendar cliente">
            <div className="dashboard-modal__backdrop" onClick={() => setIsFormOpen(false)} />
            <form className="dashboard-form dashboard-modal__content" onSubmit={handleSubmit}>
              <div className="dashboard-modal__header">
                <div>
                  <p className="dashboard-form-shell__eyebrow">Novo atendimento</p>
                  <h3>Agendar cliente</h3>
                </div>
                <button className="dashboard-modal__close" type="button" onClick={() => setIsFormOpen(false)}>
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
                />
              </label>

              <label className="dashboard-form__field">
                <span>Procedimento</span>
                <select
                  value={currentProcedureId}
                  onChange={(event) => {
                    const nextProcedureId = Number(event.target.value)
                    setProcedimentoId(nextProcedureId)

                    const nextProfessionals = professionals.filter((professional) =>
                      professional.procedimentoIds.includes(nextProcedureId),
                    )

                    setProfissionalId(nextProfessionals[0]?.id ?? 0)
                  }}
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
                  disabled={availableProfessionals.length === 0}
                >
                  <option value={0} disabled>
                    {availableProfessionals.length === 0 ? 'Sem profissional disponivel' : 'Selecione'}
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
                <input type="date" value={data} onChange={(event) => setData(event.target.value)} />
              </label>

              <label className="dashboard-form__field">
                <span>Horario</span>
                <input type="time" value={horario} onChange={(event) => setHorario(event.target.value)} />
              </label>

              <div className="dashboard-form__actions">
                <button className="dashboard-form__submit" type="submit">
                  Agendar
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
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((item) => {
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
                          <button className="dashboard-table__action" type="button" onClick={() => deleteAppointment(item.id)}>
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
