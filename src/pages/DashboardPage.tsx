import type { AuthUser } from '../service/login'
import './DashboardPage.css'

interface DashboardPageProps {
  user: AuthUser
  onLogout: () => Promise<void>
}

export function DashboardPage({ user, onLogout }: DashboardPageProps) {
  return (
    <main className="dashboard-page">
      <section className="dashboard-shell">
        <header className="dashboard-hero">
          <div>
            <p className="dashboard-hero__eyebrow">Painel Agendae</p>
            <h1>Bem-vindo, {user.username}.</h1>
            <p className="dashboard-hero__text">
              Sua autenticacao foi concluida com sucesso. Esta e a tela exibida
              apos o login.
            </p>
          </div>

          <button className="dashboard-hero__action" type="button" onClick={() => void onLogout()}>
            Sair
          </button>
        </header>

        <section className="dashboard-grid">
          <article className="dashboard-card">
            <span className="dashboard-card__label">Usuario</span>
            <strong>{user.username}</strong>
            <p>Identificador principal da sessao atual.</p>
          </article>

          <article className="dashboard-card">
            <span className="dashboard-card__label">E-mail</span>
            <strong>{user.email || 'Nao informado'}</strong>
            <p>Dado carregado a partir de `/auth/me/`.</p>
          </article>

          <article className="dashboard-card dashboard-card--wide">
            <span className="dashboard-card__label">Proximo passo</span>
            <strong>Substituir esta tela pelo modulo principal do sistema</strong>
            <p>
              O redirecionamento apos login ja esta resolvido. Agora voce pode
              encaixar aqui a agenda, listagens e rotas protegidas do app.
            </p>
          </article>
        </section>
      </section>
    </main>
  )
}
