import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Building2,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'
import LguNotificationBell from '../components/LguNotificationBell'
import { LguNotificationsProvider } from '../context/LguNotificationsContext'
import { useLgu } from '../context/LguContext'
import { STAFF_AVATAR, STAFF_NAME } from '../data/lguData'

function getTitle(pathname) {
  if (pathname.startsWith('/lgu/applications')) return 'Applications'
  if (pathname.startsWith('/lgu/compliance')) return 'Compliance records'
  if (pathname.startsWith('/lgu/activity')) return 'Activity log'
  if (pathname.startsWith('/lgu/notifications')) return 'Notifications'
  return 'Overview'
}

function NavItem({ to, label, icon: Icon, end, badge, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold ${
          isActive ? 'bg-brand text-white' : 'text-white/90 hover:bg-white/10'
        }`
      }
    >
      <Icon size={15} />
      <span className="flex-1">{label}</span>
      {badge > 0 && (
        <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{badge}</span>
      )}
    </NavLink>
  )
}

function LguShell() {
  const [open, setOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const close = () => setOpen(false)
  const { pathname } = useLocation()
  const { awaitingCount, unreadCount } = useLgu()

  const links = [
    { to: '/lgu', label: 'Overview', icon: LayoutDashboard, end: true },
    {
      to: '/lgu/applications',
      label: 'Applications',
      icon: ClipboardCheck,
      badge: awaitingCount,
    },
    { to: '/lgu/compliance', label: 'Compliance records', icon: ShieldCheck },
    { to: '/lgu/activity', label: 'Activity log', icon: FileText, badge: unreadCount },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={close} />}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-navy text-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand">
              <Building2 size={18} />
            </div>
            <div>
              <p className="text-sm font-bold">NagaDormCheck</p>
              <p className="text-[10px] text-white/70">LGU staff</p>
            </div>
          </div>
          <button type="button" onClick={close} aria-label="Close menu" className="lg:hidden">
            <X size={20} />
          </button>
        </div>

        <nav className="mt-8 space-y-1 px-3">
          {links.map((link) => (
            <NavItem key={link.to} {...link} onClick={close} />
          ))}
        </nav>

        <div className="mt-auto p-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-3">
              {STAFF_AVATAR && !avatarFailed ? (
                <img
                  src={STAFF_AVATAR}
                  alt={STAFF_NAME}
                  onError={() => setAvatarFailed(true)}
                  className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-white/20"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-navy">
                  RD
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{STAFF_NAME}</p>
                <p className="text-[10px] text-white/70">LGU staff</p>
              </div>
            </div>
            <Link
              to="/login"
              className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-white/90 hover:text-white"
            >
              <LogOut size={14} />
              Log out
            </Link>
          </div>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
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
              <p className="text-[10px] font-bold uppercase tracking-wide text-brand">
                LGU compliance module
              </p>
              <p className="text-base font-bold text-slate-900">{getTitle(pathname)}</p>
            </div>
          </div>

          <LguNotificationBell />
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function LguLayout() {
  return (
    <LguNotificationsProvider>
      <LguShell />
    </LguNotificationsProvider>
  )
}