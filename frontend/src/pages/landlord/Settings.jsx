import { useRef, useState } from 'react'
import { Camera, Check, Minus, Plus, Trash2, Upload, X } from 'lucide-react'
import Field from '../../components/Field'
import { useProfile } from '../../context/ProfileContext'

const LEAD_OPTIONS = [7, 14, 30, 60]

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

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="text-[10px] text-slate-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-xs font-semibold text-slate-900">{label}</p>
        <p className="text-[10px] text-slate-500">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-brand' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-4' : ''
          }`}
        />
      </button>
    </div>
  )
}

function SaveRow({ label, note }) {
  return (
    <div className="mt-5 flex items-center gap-3">
      <button
        type="submit"
        className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
      >
        {label}
      </button>
      {note && (
        <p className="flex items-center gap-1 text-[11px] text-green-700" role="status">
          <Check size={13} />
          {note}
        </p>
      )}
    </div>
  )
}

function renderCroppedAvatar(dataUrl, zoom = 1) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const size = 320
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')

      const minSide = Math.min(img.width, img.height)
      const cropSize = minSide / zoom
      const sx = (img.width - cropSize) / 2
      const sy = (img.height - cropSize) / 2

      ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size)
      resolve(canvas.toDataURL('image/jpeg', 0.9))
    }
    img.src = dataUrl
  })
}

export default function Settings() {
  const { profile, updateProfile, updatePrefs } = useProfile()
  const avatarInputRef = useRef(null)
  const coverInputRef = useRef(null)

  const [info, setInfo] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
  })
  const [avatar, setAvatar] = useState(profile.avatar || '')
  const [cover, setCover] = useState(profile.cover || '')
  const [coverFailed, setCoverFailed] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)

  const [cropDraft, setCropDraft] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [photoError, setPhotoError] = useState('')

  const [infoErrors, setInfoErrors] = useState({})
  const [prefs, setPrefs] = useState(profile.prefs)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErrors, setPwErrors] = useState({})
  const [notes, setNotes] = useState({})

  const setNote = (key, value = '') => setNotes((n) => ({ ...n, [key]: value }))

  function readImageFile(file, onLoaded) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose a JPG, PNG, or WebP image')
      return
    }
    if (file.size > 4 * 1024 * 1024) {
      setPhotoError('Image must be smaller than 4 MB')
      return
    }
    setPhotoError('')
    const reader = new FileReader()
    reader.onload = () => onLoaded(String(reader.result || ''))
    reader.readAsDataURL(file)
  }

  function handleAvatarFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    readImageFile(file, (dataUrl) => {
      setZoom(1)
      setCropDraft(dataUrl)
    })
  }

  async function saveCroppedAvatar() {
    if (!cropDraft) return
    const cropped = await renderCroppedAvatar(cropDraft, zoom)
    setAvatar(cropped)
    setAvatarFailed(false)
    updateProfile({ avatar: cropped })
    setCropDraft(null)
    setNote('info', 'Profile picture updated')
  }

  function handleRemoveAvatar() {
    setAvatar('')
    setAvatarFailed(false)
    setCropDraft(null)
    updateProfile({ avatar: '' })
    setNote('info', 'Profile picture removed')
  }

  function handleCoverFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    readImageFile(file, (dataUrl) => {
      setCover(dataUrl)
      setCoverFailed(false)
      updateProfile({ cover: dataUrl })
      setNote('info', 'Cover photo updated')
    })
  }

  function editInfo(field) {
    return (e) => {
      setInfo((i) => ({ ...i, [field]: e.target.value }))
      setInfoErrors((er) => ({ ...er, [field]: undefined }))
      setNote('info')
    }
  }

  function editPw(field) {
    return (e) => {
      setPw((p) => ({ ...p, [field]: e.target.value }))
      setPwErrors((er) => ({ ...er, [field]: undefined }))
      setNote('pw')
    }
  }

  function saveInfo(e) {
    e.preventDefault()
    const found = {}
    if (!info.name.trim()) found.name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(info.email.trim())) found.email = 'Enter a valid email'
    const phone = info.phone.replace(/[\s-]/g, '')
    if (!/^(09|\+639)\d{9}$/.test(phone)) {
      found.phone = 'Enter a valid mobile number, like 0917 555 0148'
    }
    setInfoErrors(found)
    if (Object.keys(found).length > 0) return

    // TODO: send this to the Laravel API once the backend is ready
    updateProfile({
      name: info.name.trim(),
      email: info.email.trim(),
      phone: info.phone.trim(),
      avatar,
      cover,
    })
    setNote('info', 'Profile saved')
  }

  function savePrefs(e) {
    e.preventDefault()
    // TODO: send this to the Laravel API once the backend is ready
    updatePrefs(prefs)
    setNote('prefs', 'Preferences saved')
  }

  function savePassword(e) {
    e.preventDefault()
    const found = {}
    if (!pw.current) found.current = 'Enter your current password'
    if (pw.next.length < 8) found.next = 'Use at least 8 characters'
    if (pw.confirm !== pw.next) found.confirm = 'Passwords do not match'
    setPwErrors(found)
    if (Object.keys(found).length > 0) return

    // TODO: send this to the Laravel API once the backend is ready
    setPw({ current: '', next: '', confirm: '' })
    setNote('pw', 'Checked. It will be applied once accounts are connected.')
  }

  const displayName = info.name.trim() || profile.name

  return (
    <>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          {/* Landlord Profile Card (Separate Cover Banner + Circular Avatar) */}
          <section className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="relative h-32 bg-gradient-to-r from-navy via-brand to-blue-400">
              {cover && !coverFailed && (
                <img
                  src={cover}
                  alt="Cover"
                  onError={() => setCoverFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                onChange={handleCoverFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 shadow-sm hover:bg-white"
              >
                <Camera size={13} />
                Edit cover photo
              </button>
            </div>

            <div className="px-5 pb-5">
              <div className="-mt-11 flex items-end justify-between gap-3">
                <div className="relative inline-block">
                  {avatar && !avatarFailed ? (
                    <img
                      src={avatar}
                      alt={displayName}
                      onError={() => setAvatarFailed(true)}
                      className="h-24 w-24 rounded-full border-4 border-white bg-white object-cover shadow-md"
                    />
                  ) : (
                    <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-avatar text-xl font-bold text-slate-900 shadow-md">
                      {getInitials(displayName)}
                    </div>
                  )}

                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    aria-label="Update profile picture"
                    title="Update profile picture"
                    className="absolute bottom-0.5 right-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-slate-800 shadow-sm hover:bg-slate-300"
                  >
                    <Camera size={14} />
                  </button>
                </div>

                {avatar && !avatarFailed && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 hover:text-rose-600"
                  >
                    <Trash2 size={12} />
                    Remove photo
                  </button>
                )}
              </div>

              <div className="mt-2.5">
                <h2 className="text-base font-bold text-slate-900">{displayName}</h2>
                <p className="text-xs text-slate-500">Home Owner • Naga City</p>
                {photoError && <p className="mt-1 text-[11px] text-red-600">{photoError}</p>}
              </div>

              <hr className="my-4 border-slate-100" />

              <form onSubmit={saveInfo} noValidate className="space-y-4">
                <Field
                  label="Full name"
                  value={info.name}
                  onChange={editInfo('name')}
                  error={infoErrors.name}
                />
                <Field
                  label="Email"
                  type="email"
                  value={info.email}
                  onChange={editInfo('email')}
                  error={infoErrors.email}
                />
                <Field
                  label="Mobile number"
                  inputMode="tel"
                  value={info.phone}
                  onChange={editInfo('phone')}
                  error={infoErrors.phone}
                />
                <SaveRow label="Save changes" note={notes.info} />
              </form>
            </div>
          </section>

          <Card title="Change password" subtitle="Use at least 8 characters.">
            <form onSubmit={savePassword} noValidate className="space-y-4">
              <Field
                label="Current password"
                type="password"
                autoComplete="current-password"
                value={pw.current}
                onChange={editPw('current')}
                error={pwErrors.current}
              />
              <Field
                label="New password"
                type="password"
                autoComplete="new-password"
                value={pw.next}
                onChange={editPw('next')}
                error={pwErrors.next}
              />
              <Field
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                value={pw.confirm}
                onChange={editPw('confirm')}
                error={pwErrors.confirm}
              />
              <SaveRow label="Update password" note={notes.pw} />
            </form>
          </Card>
        </div>

        <Card
          title="Notification preferences"
          subtitle="In-app alerts are always on. Choose how else you want to be reminded."
        >
          <form onSubmit={savePrefs}>
            <div className="divide-y divide-slate-100">
              <Toggle
                label="Email reminders"
                hint="Permit expiry and LGU updates sent to your email."
                checked={prefs.email}
                onChange={(value) => {
                  setPrefs((p) => ({ ...p, email: value }))
                  setNote('prefs')
                }}
              />
              <Toggle
                label="SMS reminders"
                hint="Text messages to your mobile number. SMS isn’t connected yet."
                checked={prefs.sms}
                onChange={(value) => {
                  setPrefs((p) => ({ ...p, sms: value }))
                  setNote('prefs')
                }}
              />
            </div>

            <div className="mt-4">
              <label
                htmlFor="lead-days"
                className="block text-[11px] font-semibold text-slate-800"
              >
                Remind me before a permit expires
              </label>
              <select
                id="lead-days"
                value={prefs.leadDays}
                onChange={(e) => {
                  setPrefs((p) => ({ ...p, leadDays: Number(e.target.value) }))
                  setNote('prefs')
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none focus:border-brand"
              >
                {LEAD_OPTIONS.map((days) => (
                  <option key={days} value={days}>
                    {days} days before
                  </option>
                ))}
              </select>
            </div>

            <SaveRow label="Save preferences" note={notes.prefs} />
          </form>
        </Card>
      </div>

      {/* Update Profile Picture Crop/Zoom Modal */}
      {cropDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Update profile picture"
          onClick={() => setCropDraft(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">Update profile picture</h3>
              <button
                type="button"
                onClick={() => setCropDraft(null)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5">
              <div className="mx-auto flex h-60 w-60 items-center justify-center overflow-hidden rounded-full border-4 border-slate-100 bg-slate-900 shadow-inner">
                <img
                  src={cropDraft}
                  alt="Preview"
                  style={{ transform: `scale(${zoom})` }}
                  className="h-full w-full object-cover transition-transform duration-150"
                />
              </div>

              <div className="mt-5 flex items-center gap-3 px-4">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out"
                  className="rounded-full p-1 text-slate-600 hover:bg-slate-100"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  aria-label="Zoom"
                  className="h-1.5 flex-1 cursor-pointer accent-brand"
                />
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in"
                  className="rounded-full p-1 text-slate-600 hover:bg-slate-100"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-light"
              >
                <Upload size={13} />
                Choose another
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCropDraft(null)}
                  className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveCroppedAvatar}
                  className="rounded-lg bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}