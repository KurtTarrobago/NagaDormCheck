import { createContext, useContext, useEffect, useState } from 'react'

const ProfileContext = createContext(null)
const KEY = 'ndc_landlord_profile'

// TODO: replace with the signed-in landlord's data from the Laravel API
const DEFAULTS = {
  name: 'Rosa Marmot',
  email: 'rosa.marmot@example.com',
  phone: '0917 555 0148',
  avatar: '/landlord/avatar.jpg',
  cover: '/landlord/cover.jpg',
  prefs: { email: true, sms: false, leadDays: 30 },
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULTS
    const saved = JSON.parse(raw)
    return {
      ...DEFAULTS,
      ...saved,
      avatar: saved.avatar !== undefined ? saved.avatar : DEFAULTS.avatar,
      cover: saved.cover !== undefined ? saved.cover : DEFAULTS.cover,
      prefs: { ...DEFAULTS.prefs, ...saved.prefs },
    }
  } catch {
    return DEFAULTS
  }
}

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(profile))
    } catch {
      // storage unavailable, keep working in memory
    }
  }, [profile])

  function updateProfile(patch) {
    setProfile((p) => ({ ...p, ...patch }))
  }

  function updatePrefs(patch) {
    setProfile((p) => ({ ...p, prefs: { ...p.prefs, ...patch } }))
  }

  return (
    <ProfileContext.Provider value={{ profile, updateProfile, updatePrefs }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  return useContext(ProfileContext)
}