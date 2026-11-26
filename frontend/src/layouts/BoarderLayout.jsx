import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { BoarderProfileProvider, useBoarderProfile } from '../context/BoarderProfileContext'
import { BoarderMessagesProvider, useBoarderMessages } from '../context/BoarderMessagesContext'
import {
  BoarderNotificationsProvider,
  useBoarderNotifications,
} from '../context/BoarderNotificationsContext'

const OTHER_LINKS = [
  { to: '/boarder/notifications', label: 'Notifications' },
  { to: '/boarder/settings', label: 'Settings' },
]

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 18) return 'Good Afternoon'
  return 'Good Evening'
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

function Avatar({ src, name, initials, sizeClass }) {
  const [failed, setFailed] = useState(false)

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-1 ring-slate-200`}
      />
    )
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-avatar text-xs font-semibold text-slate-900`}
    >
      {initials}
    </div>
  )
}

function NavItem({ to, label, end, alsoActiveOn, badge, onClick }) {
  const { pathname } = useLocation()
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) => {
        const active = isActive || (alsoActiveOn && pathname.startsWith(alsoActiveOn))
        return `flex items-center rounded-md px-3 py-2 text-sm ${
          active ? 'bg-brand font-medium text-white' : 'text-white/90 hover:bg-white/10'
        }`
      }}
    >
      <span className="flex-1">{label}</span>
      {badge > 0 && (
        <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{badge}</span>
      )}
    </NavLink>
  )
}

function BoarderShell() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const { profile } = useBoarderProfile()
  const { unreadTotal } = useBoarderMessages()
  const { unreadCount } = useBoarderNotifications()

  const mainLinks = [
    { to: '/boarder', label: 'Browse Rooms', end: true, alsoActiveOn: '/boarder/rooms' },
    { to: '/boarder/saved', label: 'Saved Rooms' },
    { to: '/boarder/bookings', label: 'My Bookings' },
    { to: '/boarder/messages', label: 'Messages', badge: unreadTotal },
    { to: '/boarder/payments', label: 'Payments' },
    { to: '/boarder/report', label: 'Report An Issue' },
  ]

  const initials = getInitials(profile.name)

  return (
    <div className="min-h-screen bg-page">
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={close} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-navy text-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between px-6 pt-8">
          <div>
            <p className="text-lg font-bold">NagaDormCheck</p>
            <p className="mt-1 text-xs text-white/80">Boarder Housing</p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mt-8 px-4">
          <div className="space-y-1">
            {mainLinks.map((link) => (
              <NavItem key={link.to} {...link} onClick={close} />
            ))}
          </div>
          <hr className="mx-2 my-4 border-white/40" />
          <div className="space-y-1">
            {OTHER_LINKS.map((link) => (
              <NavItem
                key={link.to}
                {...link}
                badge={link.to === '/boarder/notifications' ? unreadCount : 0}
                onClick={close}
              />
            ))}
          </div>
        </nav>

        <div className="mt-auto p-4">
          <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
            <Avatar
              src={profile.avatar}
              name={profile.name}
              initials={initials}
              sizeClass="h-8 w-8"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">{profile.name}</p>
              <p className="truncate text-[10px] text-white/60">Student account</p>
            </div>
            <Link to="/login" aria-label="Log out" className="text-white/70 hover:text-white">
              <LogOut size={15} />
            </Link>
          </div>
        </div>
      </aside>

      <div className="lg:pl-60">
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
              <p className="text-xs uppercase text-slate-500">{getGreeting()}</p>
              <p className="text-sm font-semibold uppercase text-slate-900">
                Find your next home
              </p>
            </div>
          </div>

          <Link
            to="/boarder/settings"
            className="flex items-center gap-3 rounded-full py-1 pl-2 pr-1 transition-colors hover:bg-slate-100"
          >
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-900">{profile.name}</p>
              <p className="text-xs text-slate-500">Boarder</p>
            </div>
            <Avatar
              src={profile.avatar}
              name={profile.name}
              initials={initials}
              sizeClass="h-9 w-9"
            />
          </Link>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function BoarderLayout() {
  return (
    <BoarderProfileProvider>
      <BoarderMessagesProvider>
        <BoarderNotificationsProvider>
          <BoarderShell />
        </BoarderNotificationsProvider>
      </BoarderMessagesProvider>
    </BoarderProfileProvider>
  )
}