import { useState, type FormEvent } from 'react'
import { useClinicData } from '../features/clinic/useClinicData'
import './ProfissionaisPage.css'

function resetProfessionalForm(
  setEditingId: (value: number | null) => void,
  setNome: (value: string) => void,
  setProcedureIds: (value: number[]) => void,
  setIsFormOpen: (value: boolean) => void,
) {
  setEditingId(null)
  setNome('')
  setProcedureIds([])
  setIsFormOpen(false)
}

export function ProfissionaisPage() {
  const { procedures, professionals, createProfessional, updateProfessional, deleteProfessional } = useClinicData()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [nome, setNome] = useState('')
  const [procedureIds, setProcedureIds] = useState<number[]>([])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!nome.trim() || procedureIds.length === 0) {
      return
    }

    const payload = {
      nome: nome.trim(),
      procedimentoIds: procedureIds,
    }

    const success = editingId
      ? updateProfessional(editingId, payload)
      : createProfessional(payload)

    if (!success) {
      return
    }

    resetProfessionalForm(setEditingId, setNome, setProcedureIds, setIsFormOpen)
  }

  const handleEdit = (professionalId: number) => {
    const professional = professionals.find((item) => item.id === professionalId)

    if (!professional) {
      return
    }

    setEditingId(professional.id)
    setIsFormOpen(true)
    setNome(professional.nome)
    setProcedureIds(professional.procedimentoIds)
  }

  const toggleProcedure = (procedureId: number) => {
    setProcedureIds((current) =>
      current.includes(procedureId) ? current.filter((item) => item !== procedureId) : [...current, procedureId],
    )
  }

  const selectedProcedures = procedures.filter((procedure) => procedureIds.includes(procedure.id))

  return (
    <section className="profissionais-page">
      <header className="profissionais-page__header page-card">
        <div>
          <p className="page-card__eyebrow">Equipe</p>
          <h2>Profissionais</h2>
        </div>

        <div className="profissionais-page__header-actions">
          <p className="page-card__description">As profissionais sao vinculadas aos procedimentos cadastrados.</p>
          <button className="page-action-button" type="button" onClick={() => setIsFormOpen((current) => !current)}>
            {isFormOpen ? 'Fechar cadastro' : 'Cadastrar profissional'}
          </button>
        </div>
      </header>

      {isFormOpen ? (
        <div className="page-modal" role="dialog" aria-modal="true" aria-label="Cadastro de profissional">
          <div
            className="page-modal__backdrop"
            onClick={() => resetProfessionalForm(setEditingId, setNome, setProcedureIds, setIsFormOpen)}
          />
          <form className="page-card page-modal__content profissionais-form" onSubmit={handleSubmit}>
            <div className="profissionais-form__header">
              <div>
                <p className="page-card__eyebrow">{editingId ? 'Editar' : 'Novo'}</p>
                <h3>{editingId ? 'Editar profissional' : 'Cadastrar profissional'}</h3>
              </div>
              <button
                className="profissionais-form__cancel"
                type="button"
                onClick={() => resetProfessionalForm(setEditingId, setNome, setProcedureIds, setIsFormOpen)}
              >
                Fechar
              </button>
            </div>

            <label className="profissionais-form__field">
              <span>Nome da profissional</span>
              <input
                type="text"
                value={nome}
                maxLength={80}
                onChange={(event) => setNome(event.target.value)}
                placeholder="Ex: Juliana Mendes"
                required
              />
            </label>

            <div className="profissionais-form__field">
              <span>Procedimentos que atende</span>
              <div className="profissionais-form__checks">
                {procedures.map((procedure) => (
                  <label key={procedure.id} className="profissionais-form__check">
                    <input
                      type="checkbox"
                      checked={procedureIds.includes(procedure.id)}
                      onChange={() => toggleProcedure(procedure.id)}
                    />
                    <span>{procedure.nome}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="profissionais-form__summary">
              {selectedProcedures.length > 0 ? (
                selectedProcedures.map((procedure) => <span key={procedure.id}>{procedure.nome}</span>)
              ) : (
                <span>Nenhum procedimento selecionado</span>
              )}
            </div>

            <div className="profissionais-form__actions">
              <button className="profissionais-form__submit" type="submit">
                {editingId ? 'Salvar alteracoes' : 'Cadastrar profissional'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="page-card profissionais-table-shell">
        <div className="profissionais-table-shell__header">
          <div>
            <p className="page-card__eyebrow">Lista</p>
            <h3>Profissionais cadastradas</h3>
          </div>
          <p>As profissionais abaixo recebem os procedimentos definidos no cadastro.</p>
        </div>

        <div className="profissionais-list">
          {professionals.length > 0 ? (
            professionals.map((professional) => {
              const linkedProcedures = procedures.filter((procedure) =>
                professional.procedimentoIds.includes(procedure.id),
              )

              return (
                <article key={professional.id} className="profissional-card">
                  <div className="profissional-card__header">
                    <h4>{professional.nome}</h4>
                    <div className="profissional-card__actions">
                      <button type="button" onClick={() => handleEdit(professional.id)}>
                        Editar
                      </button>
                      <button type="button" onClick={() => deleteProfessional(professional.id)}>
                        Excluir
                      </button>
                    </div>
                  </div>

                  <div className="profissional-card__tags">
                    {linkedProcedures.length > 0 ? (
                      linkedProcedures.map((procedure) => <span key={procedure.id}>{procedure.nome}</span>)
                    ) : (
                      <span>Sem procedimentos vinculados</span>
                    )}
                  </div>
                </article>
              )
            })
          ) : (
            <article className="profissional-card profissional-card--empty">
              Nenhuma profissional cadastrada.
            </article>
          )}
        </div>
      </div>
    </section>
  )
}
