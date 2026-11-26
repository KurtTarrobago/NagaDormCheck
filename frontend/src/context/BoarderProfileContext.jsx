import { createContext, useContext, useEffect, useState } from 'react'

const BoarderProfileContext = createContext(null)
const KEY = 'ndc_boarder_profile'

// Automatically picks up public/boarder-avatar.jpg (or .jpeg, .png, .webp)
const DEFAULT_AVATARS = Object.keys(
  import.meta.glob('/public/boarder-avatar.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}')
).map((path) => path.replace('/public', ''))

// TODO: replace with the signed-in boarder's data from the Laravel API
const DEFAULTS = {
  name: 'Jane Doe',
  email: 'jane.doe@example.com',
  phone: '0917 555 0123',
  avatar: DEFAULT_AVATARS[0] || '',
  cover: '/auth-photo.jpg',
  prefs: { email: true, sms: false },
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

export function BoarderProfileProvider({ children }) {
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
    <BoarderProfileContext.Provider value={{ profile, updateProfile, updatePrefs }}>
      {children}
    </BoarderProfileContext.Provider>
  )
}

export function useBoarderProfile() {
  return useContext(BoarderProfileContext)
}