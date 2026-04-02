import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { APP_ROUTES } from './config/routes'
import { AuthenticatedLayout } from './components/AuthenticatedLayout'
import { ClinicDataProvider } from './features/clinic/ClinicDataProvider'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { ProcedimentosPage } from './pages/ProcedimentosPage'
import { ProfissionaisPage } from './pages/ProfissionaisPage'
import { getCurrentUser, logout, type AuthUser } from './services/auth'

function App() {
  const [isLoadingSession, setIsLoadingSession] = useState(true)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    let isMounted = true

    const loadSession = async () => {
      try {
        const user = await getCurrentUser()

        if (isMounted) {
          setCurrentUser(user)
        }
      } catch {
        if (isMounted) {
          setCurrentUser(null)
        }
      } finally {
        if (isMounted) {
          setIsLoadingSession(false)
        }
      }
    }

    void loadSession()

    return () => {
      isMounted = false
    }
  }, [])

  const handleAuthenticated = (user: AuthUser) => {
    setCurrentUser(user)
  }

  const handleLogout = async () => {
    await logout()
    setCurrentUser(null)
  }

  if (isLoadingSession) {
    return <LoginPage isCheckingSession onAuthenticated={handleAuthenticated} />
  }

  if (!currentUser) {
    return <LoginPage onAuthenticated={handleAuthenticated} />
  }

  return (
    <BrowserRouter>
      <ClinicDataProvider>
        <Routes>
          <Route path={APP_ROUTES.root} element={<AuthenticatedLayout user={currentUser} onLogout={handleLogout} />}>
            <Route index element={<Navigate to={APP_ROUTES.agenda} replace />} />
            <Route path={APP_ROUTES.agenda.slice(1)} element={<DashboardPage />} />
            <Route path={APP_ROUTES.procedimentos.slice(1)} element={<ProcedimentosPage />} />
            <Route path={APP_ROUTES.profissionais.slice(1)} element={<ProfissionaisPage />} />
            <Route path="*" element={<Navigate to={APP_ROUTES.agenda} replace />} />
          </Route>
        </Routes>
      </ClinicDataProvider>
    </BrowserRouter>
  )
}

export default App
