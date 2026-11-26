import { createContext, useContext, useEffect, useState } from 'react'

const BoarderContext = createContext(null)

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable, keep working in memory
  }
}

export function BoarderProvider({ children }) {
  const [savedIds, setSavedIds] = useState(() => load('ndc_saved', []))
  const [bookings, setBookings] = useState(() => load('ndc_bookings', []))
  const [reports, setReports] = useState(() => load('ndc_reports', []))
  const [payments, setPayments] = useState(() => load('ndc_payments', {}))

  useEffect(() => save('ndc_saved', savedIds), [savedIds])
  useEffect(() => save('ndc_bookings', bookings), [bookings])
  useEffect(() => save('ndc_reports', reports), [reports])
  useEffect(() => save('ndc_payments', payments), [payments])

  function toggleSaved(roomId) {
    setSavedIds((ids) =>
      ids.includes(roomId) ? ids.filter((id) => id !== roomId) : [...ids, roomId]
    )
  }

  function addBooking(roomId, moveIn) {
    const booking = {
      id: Date.now(),
      roomId,
      moveIn,
      status: 'Awaiting confirmation',
      requestNo: `NDC-${String(Date.now()).slice(-4)}`,
    }
    setBookings((list) => [booking, ...list])
  }

  // TODO: replace with a Laravel API call once the backend is ready
  function addReport(data) {
    const id = Date.now()
    const report = {
      ...data,
      id,
      reference: `RPT-${String(id).slice(-4)}`,
      status: 'Submitted',
      at: new Date().toISOString(),
    }
    setReports((list) => [report, ...list])
    return report
  }

  // TODO: replace with a Laravel API call once the backend is ready
  function reportPayment(bookingId, data) {
    setPayments((all) => ({
      ...all,
      [bookingId]: { ...data, at: new Date().toISOString() },
    }))
  }

  return (
    <BoarderContext.Provider
      value={{
        savedIds,
        toggleSaved,
        bookings,
        addBooking,
        reports,
        addReport,
        payments,
        reportPayment,
      }}
    >
      {children}
    </BoarderContext.Provider>
  )
}

export function useBoarder() {
  return useContext(BoarderContext)
}