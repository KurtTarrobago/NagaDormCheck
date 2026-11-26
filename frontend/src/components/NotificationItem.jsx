import { AlertTriangle, CheckCircle2, Clock, FileText, MessageSquare } from 'lucide-react'

const TYPES = {
  approved: { icon: CheckCircle2, style: 'bg-green-50 text-green-700' },
  document: { icon: FileText, style: 'bg-blue-50 text-brand' },
  message: { icon: MessageSquare, style: 'bg-blue-50 text-brand' },
  reminder: { icon: Clock, style: 'bg-amber-50 text-amber-700' },
  violation: { icon: AlertTriangle, style: 'bg-red-50 text-red-600' },
}

export function timeAgo(iso) {
  const minutes = (Date.now() - new Date(iso).getTime()) / 60000
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${Math.floor(minutes)}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  if (minutes < 2880) return 'Yesterday'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function NotificationItem({ notification, onSelect }) {
  const { icon: Icon, style } = TYPES[notification.type] ?? TYPES.document

  return (
    <button
      type="button"
      onClick={() => onSelect(notification)}
      className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 ${
        notification.read ? '' : 'bg-brand-light'
      }`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${style}`}
      >
        <Icon size={15} />
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`text-xs text-slate-900 ${notification.read ? 'font-medium' : 'font-bold'}`}
        >
          {notification.title}
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-slate-500">{notification.text}</p>
        <p className="mt-1 text-[10px] text-slate-400">{timeAgo(notification.at)}</p>
      </div>

      {!notification.read && (
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"
          aria-label="Unread"
        />
      )}
    </button>
  )
}