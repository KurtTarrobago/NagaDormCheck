import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Bell,
  Building2,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Settings,
  X,
} from 'lucide-react'
import NotificationBell from '../components/NotificationBell'
import { useMessages } from '../context/MessagesContext'
import { useNotifications } from '../context/NotificationsContext'
import { useProfile } from '../context/ProfileContext'

const MAIN_LINKS = [
  { to: '/landlord', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/landlord/registration', label: 'Registration', icon: FileText },
  { to: '/landlord/properties', label: 'My Units', icon: Building2 },
  { to: '/landlord/messages', label: 'Messages', icon: MessageSquare },
]

const ACCOUNT_LINKS = [
  { to: '/landlord/notifications', label: 'Notifications', icon: Bell },
  { to: '/landlord/settings', label: 'Settings', icon: Settings },
]

const TITLES = {
  '/landlord': 'Dashboard',
  '/landlord/properties': 'My Properties',
  '/landlord/registration': 'Register a boarding house',
  '/landlord/messages': 'Messages',
  '/landlord/notifications': 'Notifications',
  '/landlord/settings': 'Settings',
}

function getTitle(pathname) {
  if (pathname.startsWith('/landlord/properties/')) return 'My Properties'
  return TITLES[pathname] ?? 'Dashboard'
}

function getInitials(name) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?'
  )
}

function NavItem({ to, label, icon: Icon, end, badge, dot, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs ${
          isActive ? 'bg-brand font-medium text-white' : 'text-white/90 hover:bg-white/10'
        }`
      }
    >
      <Icon size={14} />
      <span className="flex-1">{label}</span>
      {badge > 0 && (
        <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{badge}</span>
      )}
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />}
    </NavLink>
  )
}

export default function LandlordLayout() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const { pathname } = useLocation()
  const { unreadTotal } = useMessages()
  const { unreadCount } = useNotifications()
  const { profile } = useProfile()

  return (
    <div className="min-h-screen bg-page">
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={close} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-56 flex-col bg-navy text-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between px-5 pt-7">
          <div>
            <p className="text-base font-bold">NagaDormCheck</p>
            <p className="mt-1 text-[10px] text-white/70">Home Owner Portal</p>
          </div>
          <button type="button" onClick={close} aria-label="Close menu" className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="mt-6 px-3">
          <p className="px-3 text-[10px] font-semibold uppercase text-white/70">Owner</p>
          <p className="mb-2 mt-1 px-3 text-[9px] uppercase tracking-wider text-white/40">
            Workspace
          </p>
          <div className="space-y-1">
            {MAIN_LINKS.map((link) => (
              <NavItem
                key={link.to}
                {...link}
                badge={link.to === '/landlord/messages' ? unreadTotal : 0}
                onClick={close}
              />
            ))}
          </div>
        </nav>

        <nav className="mt-auto border-t border-white/10 px-3 pt-4">
          <p className="mb-2 px-3 text-[9px] uppercase tracking-wider text-white/40">Account</p>
          <div className="space-y-1">
            {ACCOUNT_LINKS.map((link) => (
              <NavItem
                key={link.to}
                {...link}
                dot={link.to === '/landlord/notifications' && unreadCount > 0}
                onClick={close}
              />
            ))}
            <Link
              to="/login"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs text-rose-300 hover:bg-white/10"
            >
              <LogOut size={14} />
              Log Out
            </Link>
          </div>
        </nav>

        <div className="p-3">
          <Link
            to="/landlord/settings"
            onClick={close}
            className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2.5 hover:bg-white/10"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-avatar text-xs font-medium text-slate-900">
              {getInitials(profile.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{profile.name}</p>
              <p className="truncate text-[10px] text-white/60">Home Owner</p>
            </div>
            <ChevronRight size={14} className="text-white/60" />
          </Link>
        </div>
      </aside>

      <div className="lg:pl-56">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-300 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div>
              <p className="text-base font-bold uppercase text-brand">Landlord Portal</p>
              <p className="text-xs font-semibold uppercase text-slate-900">
                {getTitle(pathname)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            {pathname !== '/landlord/registration' && (
              <Link
                to="/landlord/registration"
                className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-xs font-medium text-white hover:bg-brand-dark"
              >
                <Plus size={14} />
                Register dorm
              </Link>
            )}
          </div>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}