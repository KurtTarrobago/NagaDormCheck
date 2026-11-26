import { createContext, useContext, useEffect, useState } from 'react'
import { LGU_APPLICATIONS, STAFF_NAME, seedReview } from '../data/lguData'

const LguContext = createContext(null)
const KEY = 'ndc_lgu_reviews'
const READ_KEY = 'ndc_lgu_activity'

// Owner activity from this date on starts unread
const UNREAD_FROM = '2026-11-01'

function load(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable, keep working in memory
  }
}

function daysUntil(dateString) {
  if (!dateString) return Infinity
  const [y, m, d] = dateString.split('-').map(Number)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((new Date(y, m - 1, d) - today) / 86400000)
}

function oneYearFromToday() {
  const d = new Date()
  d.setFullYear(d.getFullYear() + 1)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

function withLog(review, title, text) {
  const entry = {
    id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    text,
    by: STAFF_NAME,
    at: new Date().toISOString(),
  }
  return { ...review, history: [entry, ...review.history] }
}

export function LguProvider({ children }) {
  const [saved, setSaved] = useState(() => load(KEY))
  const [overrides, setOverrides] = useState(() => load(READ_KEY))

  useEffect(() => save(KEY, saved), [saved])
  useEffect(() => save(READ_KEY, overrides), [overrides])

  function reviewOf(id) {
    const app = LGU_APPLICATIONS.find((a) => a.id === id)
    return saved[id] ?? seedReview(app)
  }

  function update(id, change) {
    setSaved((all) => {
      const app = LGU_APPLICATIONS.find((a) => a.id === id)
      if (!app) return all
      return { ...all, [id]: change(all[id] ?? seedReview(app)) }
    })
  }

  // TODO: replace each action below with a Laravel API call once the backend is ready
  function verifyDoc(id, doc) {
    update(id, (r) =>
      withLog(
        { ...r, docs: { ...r.docs, [doc.id]: { at: new Date().toISOString(), by: STAFF_NAME } } },
        'Verified document',
        doc.title
      )
    )
  }

  function undoDoc(id, doc) {
    update(id, (r) => {
      const docs = { ...r.docs }
      delete docs[doc.id]
      return withLog({ ...r, docs }, 'Verification removed', doc.title)
    })
  }

  function addInspection(id, data) {
    update(id, (r) =>
      withLog(
        {
          ...r,
          inspections: [{ id: `i-${Date.now()}`, ...data, by: STAFF_NAME }, ...r.inspections],
        },
        'Inspection recorded',
        `${data.area}: ${data.result}`
      )
    )
  }

  function addViolation(id, data) {
    update(id, (r) =>
      withLog(
        {
          ...r,
          violations: [
            { id: `v-${Date.now()}`, ...data, status: 'Open', at: new Date().toISOString() },
            ...r.violations,
          ],
        },
        'Violation recorded',
        `${data.area}: ${data.text}`
      )
    )
  }

  function resolveViolation(id, violation) {
    update(id, (r) =>
      withLog(
        {
          ...r,
          violations: r.violations.map((v) =>
            v.id === violation.id ? { ...v, status: 'Resolved' } : v
          ),
        },
        'Violation resolved',
        `${violation.area}: ${violation.text}`
      )
    )
  }

  function decide(id, kind, remarks) {
    update(id, (r) => {
      if (kind === 'approve') {
        const expiry = oneYearFromToday()
        return withLog(
          { ...r, status: 'Approved', remarks: '', expiry: { building: expiry, fire: expiry } },
          'Approved and published',
          'Added to the public directory.'
        )
      }
      if (kind === 'correction') {
        return withLog({ ...r, status: 'Needs correction', remarks }, 'Correction requested', remarks)
      }
      return withLog({ ...r, status: 'Rejected', remarks }, 'Application rejected', remarks)
    })
  }

  const applications = LGU_APPLICATIONS.map((a) => {
    const r = reviewOf(a.id)
    const soonest = Math.min(daysUntil(r.expiry.building), daysUntil(r.expiry.fire))
    return {
      ...a,
      status: r.status,
      openViolations: r.violations.filter((v) => v.status === 'Open').length,
      expiring: r.status === 'Approved' && soonest <= 60,
    }
  })

  const awaitingCount = applications.filter((a) => a.status === 'Under review').length

  // Every history entry of every application, newest first.
  // Unread unless you did it yourself, it is old, or you marked it read.
  const activity = LGU_APPLICATIONS.flatMap((a) =>
    reviewOf(a.id).history.map((h) => {
      const startsUnread = h.by !== STAFF_NAME && h.at.slice(0, 10) >= UNREAD_FROM
      const choice = overrides[h.id]
      return {
        ...h,
        appId: a.id,
        appName: a.name,
        unread: choice ? choice === 'unread' : startsUnread,
      }
    })
  ).sort((x, y) => new Date(y.at) - new Date(x.at))

  const unreadCount = activity.filter((e) => e.unread).length

  function markRead(id) {
    setOverrides((o) => (o[id] === 'read' ? o : { ...o, [id]: 'read' }))
  }

  function markUnread(id) {
    setOverrides((o) => ({ ...o, [id]: 'unread' }))
  }

  function markAllRead() {
    setOverrides((o) => {
      const next = { ...o }
      activity.forEach((e) => {
        next[e.id] = 'read'
      })
      return next
    })
  }

  return (
    <LguContext.Provider
      value={{
        applications,
        awaitingCount,
        reviewOf,
        verifyDoc,
        undoDoc,
        addInspection,
        addViolation,
        resolveViolation,
        decide,
        activity,
        unreadCount,
        markRead,
        markUnread,
        markAllRead,
      }}
    >
      {children}
    </LguContext.Provider>
  )
}

export function useLgu() {
  return useContext(LguContext)
}