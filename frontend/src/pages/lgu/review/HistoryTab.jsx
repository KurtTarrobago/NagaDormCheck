import { STAFF_NAME, formatDate } from '../../../data/lguData'

export default function HistoryTab({ review }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-bold text-slate-900">Activity log</h2>

      <ul className="mt-4 space-y-4">
        {review.history.map((entry) => (
          <li key={entry.id} className="flex gap-3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
            <div>
              <p className="text-xs font-bold text-slate-900">{entry.title}</p>
              <p className="text-[11px] text-slate-600">{entry.text}</p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                {entry.by === STAFF_NAME ? `LGU · ${entry.by}` : entry.by} ·{' '}
                {formatDate(entry.at)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}