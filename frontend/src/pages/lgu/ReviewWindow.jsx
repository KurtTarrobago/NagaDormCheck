import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  ClipboardCheck,
  FileCheck,
  FileText,
} from 'lucide-react'
import ApplicationThumb from '../../components/ApplicationThumb'
import { REVIEW_DOCUMENTS, STATUS_STYLES } from '../../data/lguData'
import { useLgu } from '../../context/LguContext'
import SummaryTab from './review/SummaryTab'
import DocumentsTab from './review/DocumentsTab'
import InspectionsTab from './review/InspectionsTab'
import ViolationsTab from './review/ViolationsTab'
import HistoryTab from './review/HistoryTab'
import DecisionPanel from './review/DecisionPanel'

const TABS = [
  { id: 'summary', label: 'Summary', icon: FileText },
  { id: 'documents', label: 'Documents', icon: FileCheck },
  { id: 'inspections', label: 'Inspections', icon: ClipboardCheck },
  { id: 'violations', label: 'Violations', icon: AlertTriangle },
  { id: 'history', label: 'History', icon: CalendarDays },
]

export default function ReviewWindow() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { applications, reviewOf } = useLgu()
  const [tab, setTab] = useState('summary')

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') navigate('/lgu/applications')
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [navigate])

  const appId = Number(id)
  const app = applications.find((a) => a.id === appId)
  if (!app) return <Navigate to="/lgu/applications" replace />

  const review = reviewOf(appId)
  const verified = REVIEW_DOCUMENTS.filter((d) => review.docs[d.id]).length
  const badges = {
    documents: `${verified}/${REVIEW_DOCUMENTS.length}`,
    inspections: review.inspections.length,
    violations: review.violations.filter((v) => v.status === 'Open').length,
  }

  const close = () => navigate('/lgu/applications')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Review of ${app.name}`}
        className="flex h-full max-h-[780px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <button
            type="button"
            onClick={close}
            aria-label="Back to applications"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
          </button>
          <ApplicationThumb src={app.image} alt={app.name} className="h-10 w-10" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold text-brand">
              Focused review · {app.ref}
            </p>
            <h1 className="truncate text-base font-bold text-slate-900">{app.name}</h1>
          </div>
          <span
            className={`hidden shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold sm:inline-block ${STATUS_STYLES[app.status]}`}
          >
            {app.status}
          </span>
          <button
            type="button"
            onClick={close}
            className="flex shrink-0 items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900"
          >
            Close
            <kbd className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">Esc</kbd>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto lg:grid lg:grid-cols-[13rem_1fr_19rem] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden">
          <nav
            aria-label="Review sections"
            className="flex gap-1 overflow-x-auto border-b border-slate-100 p-3 lg:block lg:space-y-1 lg:overflow-y-auto lg:border-b-0 lg:border-r"
          >
            {TABS.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setTab(tabId)}
                aria-current={tab === tabId ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold lg:w-full ${
                  tab === tabId
                    ? 'bg-blue-50 text-brand'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon size={15} />
                <span className="flex-1 text-left">{label}</span>
                {badges[tabId] !== undefined && (
                  <span className="rounded-full bg-white px-1.5 text-[10px] text-slate-600 ring-1 ring-slate-200">
                    {badges[tabId]}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="bg-slate-50 p-5 lg:overflow-y-auto">
            {tab === 'summary' && <SummaryTab app={app} review={review} />}
            {tab === 'documents' && <DocumentsTab app={app} review={review} />}
            {tab === 'inspections' && <InspectionsTab app={app} review={review} />}
            {tab === 'violations' && <ViolationsTab app={app} review={review} />}
            {tab === 'history' && <HistoryTab review={review} />}
          </div>

          <aside className="border-t border-slate-100 p-5 lg:overflow-y-auto lg:border-l lg:border-t-0">
            <DecisionPanel key={app.id} app={app} review={review} />
          </aside>
        </div>
      </div>
    </div>
  )
}