import { NavLink, Outlet } from 'react-router-dom'
import { APP_ROUTES } from '../config/routes'
import type { AuthUser } from '../services/auth'
import './AuthenticatedLayout.css'

interface AuthenticatedLayoutProps {
  user: AuthUser
  onLogout: () => Promise<void>
}

const NAV_ITEMS = [
  { to: APP_ROUTES.agenda, label: 'Agenda' },
  { to: APP_ROUTES.procedimentos, label: 'Procedimentos' },
  { to: APP_ROUTES.profissionais, label: 'Profissionais' },
]

export function AuthenticatedLayout({ user, onLogout }: AuthenticatedLayoutProps) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-sidebar__brand">
          <span className="app-sidebar__label">Agendae</span>
          <strong>Gestão</strong>
        </div>

        <nav className="app-sidebar__nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="app-sidebar__footer">
          <span className="app-sidebar__user">{user.username}</span>
          <button className="app-sidebar__logout" type="button" onClick={() => void onLogout()}>
            Sair
          </button>
        </div>
      </aside>

      <div className="app-content">
        <header className="app-topbar">
          <div>
            <p className="app-topbar__eyebrow">Painel administrativo</p>
            <h1>Agendae</h1>
          </div>

          <div className="app-topbar__meta">
            <span>{user.username}</span>
          </div>
        </header>

        <main className="app-content__main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
