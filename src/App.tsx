import { useEffect, useState } from 'react'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { getCurrentUser, logout, type AuthUser } from './service/login'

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

  if (currentUser) {
    return <DashboardPage user={currentUser} onLogout={handleLogout} />
  }

  return <LoginPage onAuthenticated={handleAuthenticated} />
}

export default App
