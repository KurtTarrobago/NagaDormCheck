import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Building2, Camera, Check, ChevronLeft, FileText, MapPin, Trash2 } from 'lucide-react'
import { buildDetail } from '../../data/propertyDetails'
import { useLandlord } from '../../context/LandlordContext'

const MAX_SIZE = 10 * 1024 * 1024
const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
const PHOTOS_KEY = 'ndc_landlord_property_photos'

const STATUS_STYLES = {
  Verified: 'bg-green-200 border-green-600 text-green-900',
  Pending: 'bg-yellow-200 border-yellow-600 text-yellow-900',
}

function loadPropertyPhotos(property) {
  try {
    const raw = localStorage.getItem(PHOTOS_KEY)
    if (raw) {
      const map = JSON.parse(raw)
      if (Array.isArray(map[property.id])) return map[property.id]
    }
  } catch {
    // ignore storage read issues
  }
  return property.images || (property.image ? [property.image] : [])
}

function savePropertyPhotos(propertyId, list) {
  try {
    const raw = localStorage.getItem(PHOTOS_KEY)
    const map = raw ? JSON.parse(raw) : {}
    map[propertyId] = list
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(map))
  } catch {
    // ignore storage write issues
  }
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function Stat({ label, value }) {
  return (
    <div>
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  )
}

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="text-[10px] text-slate-500">{subtitle}</p>}
      {children}
    </section>
  )
}

export default function PropertyView() {
  const { id } = useParams()
  const { properties, changes, replaceDocument } = useLandlord()
  const photoInputRef = useRef(null)
  const [previews, setPreviews] = useState({})
  const [errors, setErrors] = useState({})

  const property = properties.find((p) => String(p.id) === id)
  const [photos, setPhotos] = useState(() => (property ? loadPropertyPhotos(property) : []))
  const [activeIdx, setActiveIdx] = useState(0)
  const [imgFailed, setImgFailed] = useState(false)
  const [photoError, setPhotoError] = useState('')

  useEffect(() => {
    if (!property) return
    setPhotos(loadPropertyPhotos(property))
    setActiveIdx(0)
    setImgFailed(false)
    setPhotoError('')
  }, [property?.id])

  if (!property) return <Navigate to="/landlord/properties" replace />

  const { documents, activity } = buildDetail(property, changes[property.id])
  const listed = property.status === 'Verified'
  const address = property.street
    ? `${property.street}, ${property.area}`
    : `${property.area}, Naga City`

  const currentPhoto = photos[activeIdx] || photos[0] || ''

  function handleAddPhotos(e) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length === 0) return

    const invalid = files.find((f) => !f.type.startsWith('image/') || f.size > 4 * 1024 * 1024)
    if (invalid) {
      setPhotoError('Each photo must be a JPG, PNG, or WebP image under 4 MB')
      return
    }
    setPhotoError('')

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader()
            reader.onload = () => resolve(String(reader.result || ''))
            reader.readAsDataURL(file)
          })
      )
    ).then((dataUrls) => {
      const next = [...photos, ...dataUrls.filter(Boolean)]
      setPhotos(next)
      setActiveIdx(next.length - dataUrls.length)
      setImgFailed(false)
      savePropertyPhotos(property.id, next)
    })
  }

  function handleRemovePhoto(index) {
    const next = photos.filter((_, i) => i !== index)
    setPhotos(next)
    setActiveIdx((prev) => Math.max(0, Math.min(prev, next.length - 1)))
    setImgFailed(false)
    savePropertyPhotos(property.id, next)
  }

  function handleReplace(doc) {
    return (e) => {
      const file = e.target.files[0]
      e.target.value = ''
      if (!file) return

      if (!DOC_TYPES.includes(file.type)) {
        setErrors((er) => ({ ...er, [doc.id]: 'Use a PDF, JPG, or PNG file' }))
        return
      }
      if (file.size > MAX_SIZE) {
        setErrors((er) => ({ ...er, [doc.id]: `${file.name} is larger than 10 MB` }))
        return
      }

      setErrors((er) => ({ ...er, [doc.id]: '' }))
      setPreviews((p) => ({ ...p, [doc.id]: URL.createObjectURL(file) }))
      // TODO: upload the real file to the Laravel API once the backend is ready
      replaceDocument(property.id, doc, file)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        to="/landlord/properties"
        className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft size={14} />
        Back to Properties
      </Link>

      <section className="flex flex-col gap-5 rounded-xl bg-white p-4 shadow-sm sm:flex-row">
        <div className="sm:w-72 sm:shrink-0">
          <div className="relative h-44 overflow-hidden rounded-lg bg-slate-200">
            {currentPhoto && !imgFailed ? (
              <img
                src={currentPhoto}
                alt={property.name}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-400">
                <Building2 size={40} />
              </div>
            )}

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleAddPhotos}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-sm hover:bg-white"
            >
              <Camera size={12} />
              Add photos
            </button>
          </div>

          {photos.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
              {photos.map((src, idx) => (
                <div key={`${src.slice(0, 24)}-${idx}`} className="group relative shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx)
                      setImgFailed(false)
                    }}
                    className={`block h-11 w-14 overflow-hidden rounded-md border-2 ${
                      idx === activeIdx
                        ? 'border-brand'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(idx)}
                    aria-label="Remove photo"
                    className="absolute -right-1 -top-1 hidden h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-white group-hover:flex"
                  >
                    <Trash2 size={9} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {photoError && <p className="mt-1 text-[11px] text-red-600">{photoError}</p>}
        </div>

        <div className="flex-1 py-1">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-bold text-slate-900">{property.name}</h1>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${STATUS_STYLES[property.status]}`}
            >
              {property.status}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={13} />
            {address}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat
              label="Available"
              value={`${property.bedsAvailable} ${property.bedsAvailable === 1 ? 'Bed' : 'Beds'}`}
            />
            <Stat label="Rate" value={`₱${property.price.toLocaleString()}`} />
            <Stat label="Rating" value="—" />
            <Stat label="Public Listing" value={listed ? 'Visible' : 'Hidden'} />
          </div>
        </div>
      </section>

      <div>
        <h2 className="mb-2 px-1 text-sm font-bold text-slate-900">LGU Review Status</h2>
        <section className="flex items-center justify-between rounded-xl bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-semibold text-slate-900">Naga City LGU</p>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {listed ? 'Approved for public listing' : 'No Remarks Yet'}
            </p>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${STATUS_STYLES[property.status]}`}
          >
            {property.status}
          </span>
        </section>
      </div>

      <Card
        title="Uploaded documents"
        subtitle="Replacing a file sends it back to the LGU for verification."
      >
        <ul className="mt-3 divide-y divide-slate-100">
          {documents.map((doc) => (
            <li key={doc.id} className="py-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                    doc.verified ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-brand'
                  }`}
                >
                  {doc.verified ? <Check size={15} /> : <FileText size={15} />}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-900">{doc.title}</p>
                  <p className="truncate text-[10px] text-slate-500">
                    {doc.name} · {doc.verified ? 'Verified by LGU' : 'Awaiting verification'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4 text-[11px] font-semibold">
                  {previews[doc.id] ? (
                    <a
                      href={previews[doc.id]}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand hover:underline"
                    >
                      View
                    </a>
                  ) : (
                    <span
                      className="cursor-not-allowed text-slate-300"
                      title="Preview is available once the backend stores files"
                    >
                      View
                    </span>
                  )}

                  <label className="cursor-pointer text-brand hover:underline focus-within:underline">
                    Replace
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="sr-only"
                      onChange={handleReplace(doc)}
                    />
                  </label>
                </div>
              </div>
              {errors[doc.id] && (
                <p className="mt-1.5 ml-11 text-[11px] text-red-600">{errors[doc.id]}</p>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Activity Log">
        <ul className="mt-4 space-y-4">
          {activity.map((entry) => (
            <li key={entry.id} className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
              <div>
                <p className="text-xs font-semibold text-slate-900">{entry.title}</p>
                <p className="text-[10px] text-slate-500">
                  {entry.text}
                  {entry.at ? ` · ${formatDate(entry.at)}` : ''}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Compliance dates">
        <ul className="mt-3 space-y-2">
          {['Building registration', 'Fire safety clearance'].map((label) => (
            <li
              key={label}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900">{label}</p>
                <p className="text-[10px] text-slate-500">Not set</p>
              </div>
              <span className="text-[10px] text-slate-500">Pending</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Violations">
        <p className="mt-2 text-xs text-slate-500">No violations recorded.</p>
      </Card>
    </div>
  )
}