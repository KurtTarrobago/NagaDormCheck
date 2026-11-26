import { createContext, useContext, useEffect, useState } from 'react'
import { LANDLORD_PROPERTIES } from '../data/landlordProperties'

const LandlordContext = createContext(null)
const APPS_KEY = 'ndc_applications'
const CHANGES_KEY = 'ndc_property_changes'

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

export function LandlordProvider({ children }) {
  const [applications, setApplications] = useState(() => load(APPS_KEY, []))
  const [changes, setChanges] = useState(() => load(CHANGES_KEY, {}))

  useEffect(() => save(APPS_KEY, applications), [applications])
  useEffect(() => save(CHANGES_KEY, changes), [changes])

  // TODO: replace with a Laravel API call once the backend is ready
  function addApplication(data) {
    const application = {
      ...data,
      id: Date.now(),
      status: 'Pending',
      stage: 0,
      submittedAt: new Date().toISOString(),
    }
    setApplications((list) => [application, ...list])
  }

  // TODO: replace with a Laravel API call once the backend is ready
  function replaceDocument(propertyId, doc, file) {
    setChanges((all) => {
      const current = all[propertyId] ?? { docs: {}, activity: [] }
      return {
        ...all,
        [propertyId]: {
          docs: { ...current.docs, [doc.id]: { name: file.name } },
          activity: [
            {
              id: `replace-${Date.now()}`,
              title: 'Document replaced',
              text: `${doc.title} was replaced and sent back to the LGU for verification.`,
              at: new Date().toISOString(),
            },
            ...current.activity,
          ],
        },
      }
    })
  }

  // New applications first, then the sample properties
  const properties = [...applications, ...LANDLORD_PROPERTIES]

  return (
    <LandlordContext.Provider value={{ properties, addApplication, changes, replaceDocument }}>
      {children}
    </LandlordContext.Provider>
  )
}

export function useLandlord() {
  return useContext(LandlordContext)
}