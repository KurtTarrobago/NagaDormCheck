import { Check, Eye, FileText } from 'lucide-react'
import { REVIEW_DOCUMENTS, formatDate } from '../../../data/lguData'
import { useLgu } from '../../../context/LguContext'

export default function DocumentsTab({ app, review }) {
  const { verifyDoc, undoDoc } = useLgu()
  const locked = app.status !== 'Under review'

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-bold text-slate-900">Document verification</h2>
      <p className="mt-1 text-xs text-slate-500">
        Open each file, compare it with the application, then mark it verified.
      </p>

      <ul className="mt-4 space-y-3">
        {REVIEW_DOCUMENTS.map((doc) => {
          const done = Boolean(review.docs[doc.id])
          return (
            <li
              key={doc.id}
              className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${
                done ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-white'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  done ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-brand'
                }`}
              >
                {done ? <Check size={16} /> : <FileText size={16} />}
              </div>

              <div className="min-w-0 flex-1 basis-48">
                <p className="truncate text-xs font-bold text-slate-900">{doc.title}</p>
                <p className="truncate text-[10px] text-slate-500">
                  {doc.file} · {doc.category} · uploaded {formatDate(app.submittedAt)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  disabled
                  title="Preview is available once the backend stores files"
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-400"
                >
                  <Eye size={13} />
                  Preview
                </button>
                {done ? (
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => undoDoc(app.id, doc)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
                  >
                    Undo
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => verifyDoc(app.id, doc)}
                    className="rounded-lg bg-brand px-3 py-2 text-[11px] font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Mark verified
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {locked && (
        <p className="mt-4 text-[11px] text-slate-500">
          A decision was already made, so documents can no longer be changed.
        </p>
      )}
    </section>
  )
}