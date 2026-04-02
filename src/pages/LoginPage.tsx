import { useState } from 'react'
import { LoginShowcase } from '../components/LoginShowcase'
import { signin, type AuthUser } from '../services/auth'
import './LoginPage.css'

interface LoginPageProps {
  isCheckingSession?: boolean
  onAuthenticated: (user: AuthUser) => void
}

export function LoginPage({
  isCheckingSession = false,
  onAuthenticated,
}: LoginPageProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setErrorMessage(null)
    setIsSubmitting(true)

    try {
      const response = await signin({ username, password })
      onAuthenticated(response.user)
      setPassword('')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Falha ao autenticar com o backend Django.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-page__layout">
        <LoginShowcase />

        <section className="login-panel" aria-labelledby="login-title">
          <div className="login-panel__header">
            <img src="/logo.png" alt="Logo da Agendae" className="login-panel__logo" style={{ width: '400px' }} />
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-form__fields">
              <label className="login-form__field">
                <span>E-mail</span>
                <input
                  type="email"
                  name="username"
                  placeholder="Digite seu e-mail"
                  autoComplete="username"
                  inputMode="email"
                  maxLength={120}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  disabled={isCheckingSession || isSubmitting}
                  required
                />
              </label>

              <label className="login-form__field">
                <span>Senha</span>
                <input
                  type="password"
                  name="password"
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  maxLength={120}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isCheckingSession || isSubmitting}
                  required
                />
              </label>
            </div>

            {errorMessage ? (
              <p className="login-form__feedback login-form__feedback--error">
                {errorMessage}
              </p>
            ) : null}

            {isCheckingSession ? (
              <div className="login-form__feedback login-form__feedback--neutral">
                <strong>Verificando sessao.</strong>
                <span>Conferindo se ja existe autenticacao ativa no navegador.</span>
              </div>
            ) : null}

            <button
              className="login-form__submit"
              type="submit"
              disabled={isCheckingSession || isSubmitting}
            >
              {isCheckingSession
                ? 'Verificando...'
                : isSubmitting
                  ? 'Entrando...'
                  : 'Entrar'}
            </button>
          </form>
        </section>
      </section>
    </main>
  )
}
