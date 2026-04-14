import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useClinicData } from '../features/clinic/useClinicData'
import './ProfissionaisPage.css'

function resetProfessionalForm(
  setEditingId: (value: number | null) => void,
  setNome: (value: string) => void,
  setProcedureIds: (value: number[]) => void,
  setIsFormOpen: (value: boolean) => void,
  setIsProcedureSelectOpen: (value: boolean) => void,
) {
  setEditingId(null)
  setNome('')
  setProcedureIds([])
  setIsFormOpen(false)
  setIsProcedureSelectOpen(false)
}

export function ProfissionaisPage() {
  const {
    procedures,
    professionals,
    createProfessional,
    updateProfessional,
    deleteProfessional,
    isLoading,
    errorMessage,
    clearError,
  } = useClinicData()
  const procedureSelectRef = useRef<HTMLDivElement | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isProcedureSelectOpen, setIsProcedureSelectOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [nome, setNome] = useState('')
  const [especialidade, setEspecialidade] = useState('')
  const [procedureIds, setProcedureIds] = useState<number[]>([])

  const handleReset = () => {
    resetProfessionalForm(setEditingId, setNome, setProcedureIds, setIsFormOpen, setIsProcedureSelectOpen)
    setEspecialidade('')
    clearError()
  }

  const handleOpenCreate = () => {
    handleReset()
    setIsFormOpen(true)
  }

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (procedureSelectRef.current && !procedureSelectRef.current.contains(event.target as Node)) {
        setIsProcedureSelectOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProcedureSelectOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!nome.trim() || procedureIds.length === 0) {
      return
    }

    const payload = {
      nome: nome.trim(),
      especialidade: especialidade.trim(),
      procedimentoIds: procedureIds,
    }

    setIsSubmitting(true)
    const success = editingId
      ? await updateProfessional(editingId, payload)
      : await createProfessional(payload)
    setIsSubmitting(false)

    if (!success) {
      return
    }

    handleReset()
  }

  const handleEdit = (professionalId: number) => {
    const professional = professionals.find((item) => item.id === professionalId)

    if (!professional) {
      return
    }

    setEditingId(professional.id)
    setIsFormOpen(true)
    setIsProcedureSelectOpen(false)
    setNome(professional.nome)
    setEspecialidade(professional.especialidade)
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
          <button className="page-action-button" type="button" onClick={handleOpenCreate}>
            Cadastrar profissional
          </button>
        </div>
      </header>

      {errorMessage ? <p className="page-feedback page-feedback--error">{errorMessage}</p> : null}
      {isLoading ? <p className="page-feedback">Carregando profissionais do backend...</p> : null}

      {isFormOpen ? (
        <div className="page-modal" role="dialog" aria-modal="true" aria-label="Cadastro de profissional">
          <div className="page-modal__backdrop" onClick={handleReset} />

          <form className="page-card page-modal__content profissionais-form" onSubmit={handleSubmit}>
            <div className="profissionais-form__header">
              <div>
                <p className="page-card__eyebrow">{editingId ? 'Editar' : 'Novo'}</p>
                <h3>{editingId ? 'Editar profissional' : 'Cadastrar profissional'}</h3>
              </div>

              <button className="profissionais-form__cancel" type="button" onClick={handleReset}>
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
                disabled={isSubmitting}
                required
              />
            </label>

            <label className="profissionais-form__field">
              <span>Especialidade</span>
              <input
                type="text"
                value={especialidade}
                maxLength={120}
                onChange={(event) => setEspecialidade(event.target.value)}
                placeholder="Ex: Coloracao e finalizacao"
                disabled={isSubmitting}
              />
            </label>

            <div className="profissionais-form__field" ref={procedureSelectRef}>
              <span>Procedimentos que atende</span>

              <div className="profissionais-form__select">
                <button
                  className="profissionais-form__select-trigger"
                  type="button"
                  onClick={() => setIsProcedureSelectOpen((current) => !current)}
                  aria-expanded={isProcedureSelectOpen}
                  disabled={procedures.length === 0 || isSubmitting}
                >
                  <span className="profissionais-form__select-trigger-value">
                    {procedures.length === 0
                      ? 'Cadastre procedimentos primeiro'
                      : selectedProcedures.length > 0
                        ? selectedProcedures.length === 1
                          ? selectedProcedures[0].nome
                          : `${selectedProcedures[0].nome} +${selectedProcedures.length - 1}`
                        : 'Selecione um ou mais procedimentos'}
                  </span>
                  <span className="profissionais-form__select-trigger-icon">v</span>
                </button>

                {isProcedureSelectOpen ? (
                  <div className="profissionais-form__select-panel" role="group" aria-label="Lista de procedimentos">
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
                ) : null}
              </div>
            </div>

            <div className="profissionais-form__actions">
              <button className="profissionais-form__submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Salvando...' : editingId ? 'Salvar alteracoes' : 'Cadastrar profissional'}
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
                    <div className="profissional-card__title">
                      <h4>{professional.nome}</h4>
                      {professional.especialidade ? <p>{professional.especialidade}</p> : null}
                    </div>

                    <div className="profissional-card__actions">
                      <button type="button" onClick={() => handleEdit(professional.id)}>
                        Editar
                      </button>
                      <button type="button" onClick={() => void deleteProfessional(professional.id)}>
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
