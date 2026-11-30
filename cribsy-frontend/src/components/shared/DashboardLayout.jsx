import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ExternalLink, Home, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

function DashboardLayout({ title, links }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const name = user?.full_name || user?.name || 'there'
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('')

  function closeMenu() {
    setMobileOpen(false)
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  function renderLinks(onNavigate) {
    return links.map(({ to, label, icon: Icon, end }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            isActive
              ? 'bg-white/15 text-white'
              : 'text-emerald-100 hover:bg-white/10 hover:text-white'
          }`
        }
      >
        <Icon size={18} />
        {label}
      </NavLink>
    ))
  }

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-[#07513f] px-4 py-5 text-white lg:flex">
        <Link to="/" className="mb-9 flex items-center gap-2 px-2 text-xl font-bold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
            <Home size={21} />
          </span>
          Cribsy
        </Link>

        <nav className="flex flex-col gap-1">{renderLinks()}</nav>

        <div className="mt-auto flex flex-col gap-1 border-t border-white/15 pt-4">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-emerald-100 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={18} />
            View website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-emerald-100 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} />
            Log out
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-[#e8eeeb] bg-white/95 backdrop-blur lg:ml-[248px]">
        <div className="flex min-h-[76px] items-center justify-between gap-4 px-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-ink lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-ink sm:text-lg">
                Welcome back, {name}
              </h1>
              <p className="hidden text-xs text-muted sm:block">
                Here&apos;s what&apos;s happening in your {title.toLowerCase()} workspace
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden rounded-full border border-border px-3 py-2 text-xs text-slate-600 sm:inline-flex">
              {new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date())}
            </span>
            <span
              aria-label={`${name} profile`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-brand-900"
            >
              {initials || 'U'}
            </span>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 lg:hidden" onClick={closeMenu}>
          <aside
            className="flex h-full w-[280px] max-w-[85vw] flex-col bg-[#07513f] p-5 text-white shadow-xl"
            onClick={event => event.stopPropagation()}
          >
            <div className="mb-8 flex items-center justify-between">
              <Link to="/" onClick={closeMenu} className="flex items-center gap-2 text-lg font-bold">
                <Home size={20} />
                Cribsy
              </Link>
              <button
                type="button"
                onClick={closeMenu}
                aria-label="Close navigation"
                className="rounded-md p-2 text-white hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex flex-col gap-1">{renderLinks(closeMenu)}</nav>

            <div className="mt-auto flex flex-col gap-1 border-t border-white/15 pt-4">
              <Link
                to="/"
                onClick={closeMenu}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-emerald-100"
              >
                <ExternalLink size={18} />
                View website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-emerald-100"
              >
                <LogOut size={18} />
                Log out
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="px-4 py-6 sm:px-7 sm:py-8 lg:ml-[248px] lg:px-9">
        <div className="mx-auto w-full max-w-[1450px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout
