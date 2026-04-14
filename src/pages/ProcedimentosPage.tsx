import { useMemo, useState, type FormEvent } from 'react'
import { useClinicData } from '../features/clinic/useClinicData'
import './ProcedimentosPage.css'

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const INITIAL_FORM = {
  nome: '',
  valor: '',
  tempo: '',
  observacao: '',
}

export function ProcedimentosPage() {
  const { procedures, createProcedure, updateProcedure, deleteProcedure, isLoading, errorMessage, clearError } = useClinicData()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState(INITIAL_FORM)

  const totalValue = useMemo(() => procedures.reduce((sum, procedure) => sum + procedure.valor, 0), [procedures])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.nome.trim() || !form.valor.trim() || !form.tempo.trim()) {
      return
    }

    const payload = {
      nome: form.nome.trim(),
      valor: Number(form.valor),
      tempo: form.tempo.trim(),
      observacao: form.observacao.trim(),
    }

    setIsSubmitting(true)
    const success = editingId
      ? await updateProcedure(editingId, payload)
      : await createProcedure(payload)
    setIsSubmitting(false)

    if (!success) {
      return
    }

    setEditingId(null)
    setForm(INITIAL_FORM)
    setIsFormOpen(false)
  }

  const handleEdit = (procedureId: number) => {
    const procedure = procedures.find((item) => item.id === procedureId)

    if (!procedure) {
      return
    }

    setEditingId(procedure.id)
    setIsFormOpen(true)
    setForm({
      nome: procedure.nome,
      valor: String(procedure.valor),
      tempo: procedure.tempo,
      observacao: procedure.observacao,
    })
  }

  const handleReset = () => {
    clearError()
    setEditingId(null)
    setForm(INITIAL_FORM)
    setIsFormOpen(false)
  }

  const handleOpenCreate = () => {
    handleReset()
    setIsFormOpen(true)
  }

  return (
    <section className="procedimentos-page">
      <header className="procedimentos-page__header page-card">
        <div>
          <p className="page-card__eyebrow">Cadastro</p>
          <h2>Procedimentos e servicos</h2>
        </div>

        <div className="procedimentos-page__header-actions">
          <div className="procedimentos-page__stats">
            <article className="page-metric">
              <span>Total</span>
              <strong>{procedures.length}</strong>
            </article>
            <article className="page-metric">
              <span>Valor total</span>
              <strong>{currencyFormatter.format(totalValue)}</strong>
            </article>
          </div>

          <button className="page-action-button" type="button" onClick={handleOpenCreate}>
            Cadastrar procedimento
          </button>
        </div>
      </header>

      {errorMessage ? <p className="page-feedback page-feedback--error">{errorMessage}</p> : null}

      {isLoading ? <p className="page-feedback">Carregando procedimentos do backend...</p> : null}

      {isFormOpen ? (
        <div className="page-modal" role="dialog" aria-modal="true" aria-label="Cadastro de procedimento">
          <div className="page-modal__backdrop" onClick={handleReset} />
          <form className="page-card page-modal__content procedimentos-form" onSubmit={handleSubmit}>
            <div className="procedimentos-form__header">
              <div>
                <p className="page-card__eyebrow">{editingId ? 'Editar' : 'Novo'}</p>
                <h3>{editingId ? 'Editar procedimento' : 'Criar procedimento'}</h3>
              </div>
              <button className="procedimentos-form__ghost" type="button" onClick={handleReset}>
                Fechar
              </button>
            </div>

            <label className="procedimentos-form__field">
              <span>Nome do procedimento</span>
              <input
                type="text"
                value={form.nome}
                maxLength={80}
                onChange={(event) => setForm((current) => ({ ...current, nome: event.target.value }))}
                placeholder="Ex: Escova modelada"
                disabled={isSubmitting}
                required
              />
            </label>

            <div className="procedimentos-form__row">
              <label className="procedimentos-form__field">
                <span>Valor</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.valor}
                  onChange={(event) => setForm((current) => ({ ...current, valor: event.target.value }))}
                  placeholder="0,00"
                  disabled={isSubmitting}
                  required
                />
              </label>

              <label className="procedimentos-form__field">
                <span>Tempo</span>
                <input
                  type="text"
                  value={form.tempo}
                  maxLength={40}
                  onChange={(event) => setForm((current) => ({ ...current, tempo: event.target.value }))}
                  placeholder="Ex: 45 min ou 01:15"
                  disabled={isSubmitting}
                  required
                />
              </label>
            </div>

            <label className="procedimentos-form__field">
              <span>Observacao</span>
              <textarea
                value={form.observacao}
                maxLength={240}
                onChange={(event) => setForm((current) => ({ ...current, observacao: event.target.value }))}
                placeholder="Observacoes sobre o procedimento"
                disabled={isSubmitting}
              />
            </label>

            <button className="procedimentos-form__submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Salvando...' : editingId ? 'Salvar alteracoes' : 'Cadastrar procedimento'}
            </button>
          </form>
        </div>
      ) : null}

      <div className="page-card procedimentos-table-shell">
        <div className="procedimentos-table-shell__header">
          <div>
            <p className="page-card__eyebrow">Lista</p>
            <h3>Procedimentos cadastrados</h3>
          </div>
          <p>Estes itens alimentam a agenda e a selecao das profissionais.</p>
        </div>

        <div className="procedimentos-table-wrap">
          <table className="procedimentos-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Valor</th>
                <th>Tempo</th>
                <th>Observacao</th>
                <th>Acoes</th>
              </tr>
            </thead>
            <tbody>
              {procedures.length > 0 ? (
                procedures.map((procedure) => (
                  <tr key={procedure.id}>
                    <td>{procedure.nome}</td>
                    <td>{currencyFormatter.format(procedure.valor)}</td>
                    <td>{procedure.tempo}</td>
                    <td>{procedure.observacao || '-'}</td>
                    <td>
                      <div className="procedimentos-table__actions">
                        <button type="button" onClick={() => handleEdit(procedure.id)}>
                          Editar
                        </button>
                        <button type="button" onClick={() => void deleteProcedure(procedure.id)}>
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="procedimentos-table__empty">
                    Nenhum procedimento cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
