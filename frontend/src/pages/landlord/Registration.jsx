import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronRight, FileCheck, FileText, Upload, X } from 'lucide-react'
import Field from '../../components/Field'
import StepBar from '../../components/StepBar'
import { BARANGAYS, REQUIRED_DOCUMENTS } from '../../data/registrationData'
import { useLandlord } from '../../context/LandlordContext'

const STEPS = ['Property', 'Capacity', 'Documents', 'Review']
const MAX_SIZE = 10 * 1024 * 1024
const DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
const PHOTO_TYPES = ['image/jpeg', 'image/png']

const EMPTY = {
  name: '',
  barangay: '',
  street: '',
  phone: '',
  amenities: '',
  description: '',
  rooms: '',
  totalBeds: '',
  availableBeds: '',
  rate: '',
  comments: '',
  certified: false,
}

const isWhole = (value) => /^\d+$/.test(String(value).trim())
const peso = (n) => `₱${Number(n).toLocaleString()}`

function fileProblem(file, allowedTypes, typeMessage) {
  if (!allowedTypes.includes(file.type)) return typeMessage
  if (file.size > MAX_SIZE) return `${file.name} is larger than 10 MB`
  return ''
}

function validate(step, form, docs) {
  const e = {}

  if (step === 0) {
    if (!form.name.trim()) e.name = 'Enter the property name'
    if (!form.barangay) e.barangay = 'Select a barangay'
    if (!form.street.trim()) e.street = 'Enter the house number and street'
    const phone = form.phone.replace(/[\s-]/g, '')
    if (!/^(09|\+639)\d{9}$/.test(phone)) {
      e.phone = 'Enter a valid mobile number, like 0917 555 0148'
    }
  }

  if (step === 1) {
    if (!isWhole(form.rooms) || Number(form.rooms) < 1) e.rooms = 'Enter at least 1 room'
    if (!isWhole(form.totalBeds) || Number(form.totalBeds) < 1) {
      e.totalBeds = 'Enter at least 1 bed'
    }
    if (!isWhole(form.availableBeds)) {
      e.availableBeds = 'Enter 0 or more'
    } else if (!e.totalBeds && Number(form.availableBeds) > Number(form.totalBeds)) {
      e.availableBeds = 'Cannot be more than the total beds'
    }
    if (!(Number(form.rate) > 0)) e.rate = 'Enter the monthly rate'
  }

  if (step === 2) {
    const missing = REQUIRED_DOCUMENTS.filter((d) => !docs[d.id]).length
    if (missing > 0) {
      e.docs = `Upload all ${REQUIRED_DOCUMENTS.length} documents to continue (${missing} missing).`
    }
  }

  if (step === 3 && !form.certified) {
    e.certified = 'Please certify before submitting.'
  }

  return e
}

function Summary({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3.5">
      <p className="text-[10px] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  )
}

export default function Registration() {
  const { addApplication } = useLandlord()

  const [step, setStep] = useState(0)
  const [form, setForm] = useState(EMPTY)
  const [photos, setPhotos] = useState([])
  const [docs, setDocs] = useState({})
  const [errors, setErrors] = useState({})
  const [fileErrors, setFileErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function set(field) {
    return (e) => {
      const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
      setForm((f) => ({ ...f, [field]: value }))
      setErrors((er) => ({ ...er, [field]: undefined }))
    }
  }

  function goTo(next) {
    setStep(next)
    window.scrollTo({ top: 0 })
  }

  function handleContinue() {
    const found = validate(step, form, docs)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    goTo(step + 1)
  }

  function handlePhotos(e) {
    const files = Array.from(e.target.files)
    e.target.value = ''
    const good = []
    let problem = ''
    files.forEach((file) => {
      const issue = fileProblem(file, PHOTO_TYPES, `${file.name} is not a JPG or PNG`)
      if (issue) problem = issue
      else good.push(file)
    })
    setPhotos((list) => [...list, ...good])
    setFileErrors((fe) => ({ ...fe, photos: problem }))
  }

  function handleDoc(id) {
    return (e) => {
      const file = e.target.files[0]
      e.target.value = ''
      if (!file) return
      const issue = fileProblem(file, DOC_TYPES, 'Use a PDF, JPG, or PNG file')
      if (issue) {
        setFileErrors((fe) => ({ ...fe, [id]: issue }))
        return
      }
      setDocs((d) => ({ ...d, [id]: file }))
      setFileErrors((fe) => ({ ...fe, [id]: '' }))
      setErrors((er) => ({ ...er, docs: undefined }))
    }
  }

  function removeDoc(id) {
    setDocs((d) => {
      const next = { ...d }
      delete next[id]
      return next
    })
  }

  function handleSubmit() {
    const found = validate(3, form, docs)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // TODO: send this (and the real files) to the Laravel API once the backend is ready
    addApplication({
      name: form.name.trim(),
      area: form.barangay,
      street: form.street.trim(),
      phone: form.phone.trim(),
      amenities: form.amenities.split(',').map((a) => a.trim()).filter(Boolean),
      description: form.description.trim(),
      rooms: Number(form.rooms),
      bedsTotal: Number(form.totalBeds),
      bedsAvailable: Number(form.availableBeds),
      price: Number(form.rate),
      comments: form.comments.trim(),
      photoNames: photos.map((p) => p.name),
      documentNames: Object.fromEntries(
        Object.entries(docs).map(([id, file]) => [id, file.name])
      ),
    })
    setSubmitted(true)
    window.scrollTo({ top: 0 })
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700">
          <Check size={20} />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900">Application submitted</h1>
        <p className="mt-2 text-xs text-slate-500">
          {form.name} was sent to the LGU for review. You can follow its progress on your
          dashboard.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/landlord"
            className="rounded-md bg-brand px-4 py-2 text-xs font-medium text-white hover:bg-brand-dark"
          >
            Go to dashboard
          </Link>
          <Link
            to="/landlord/properties"
            className="rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            View my units
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full rounded-2xl bg-white shadow-sm">
      <div className="px-8 pt-7">
        <p className="text-[11px] font-semibold text-brand">
          Step {step + 1} of {STEPS.length}
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">Register a new property</h1>
        <p className="text-[11px] italic text-slate-500">
          Your application will be sent to the LGU for review.
        </p>
        <div className="mt-5 pb-6">
          <StepBar steps={STEPS} current={step} />
        </div>
      </div>

      <div className="border-t border-slate-100 px-8 py-7">
        {step === 0 && (
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
            <Field
              label="Property name"
              placeholder="e.g. Casa Grande Residences"
              value={form.name}
              onChange={set('name')}
              error={errors.name}
            />
            <Field
              as="select"
              label="Barangay"
              value={form.barangay}
              onChange={set('barangay')}
              error={errors.barangay}
            >
              <option value="">Select barangay</option>
              {BARANGAYS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </Field>
            <Field
              className="md:col-span-2"
              label="Street address"
              placeholder="House number and street"
              value={form.street}
              onChange={set('street')}
              error={errors.street}
            />
            <Field
              label="Public contact number"
              placeholder="0917 555 0148"
              inputMode="tel"
              value={form.phone}
              onChange={set('phone')}
              error={errors.phone}
            />
            <Field
              label="Amenities"
              placeholder="Wi-Fi, Study area, CCTV"
              hint="Separate with commas."
              value={form.amenities}
              onChange={set('amenities')}
            />
            <Field
              className="md:col-span-2"
              as="textarea"
              rows={4}
              label="Short description"
              placeholder="Describe rules, nearby schools, and facilities."
              value={form.description}
              onChange={set('description')}
            />

            <div className="rounded-xl border border-slate-200 p-4 md:col-span-2">
              <div className="flex items-center gap-3">
                <Upload size={16} className="shrink-0 text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900">Property photos</p>
                  <p className="text-[10px] text-slate-500">
                    A clear exterior photo helps boarders recognize your place. JPG or PNG up to
                    10 MB.
                  </p>
                </div>
                <label className="cursor-pointer text-xs font-semibold text-brand hover:underline focus-within:underline">
                  Choose
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    multiple
                    className="sr-only"
                    onChange={handlePhotos}
                  />
                </label>
              </div>

              {photos.length > 0 && (
                <ul className="mt-3 grid gap-1.5 md:grid-cols-2">
                  {photos.map((photo, index) => (
                    <li
                      key={`${photo.name}-${index}`}
                      className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-1.5 text-[11px] text-slate-700"
                    >
                      <span className="truncate">{photo.name}</span>
                      <button
                        type="button"
                        onClick={() => setPhotos((list) => list.filter((_, i) => i !== index))}
                        aria-label={`Remove ${photo.name}`}
                        className="ml-2 text-slate-400 hover:text-slate-700"
                      >
                        <X size={13} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {fileErrors.photos && (
                <p className="mt-2 text-[11px] text-red-600">{fileErrors.photos}</p>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            <Field
              label="Number of rooms"
              type="number"
              min="1"
              value={form.rooms}
              onChange={set('rooms')}
              error={errors.rooms}
            />
            <Field
              label="Total bed capacity"
              type="number"
              min="1"
              value={form.totalBeds}
              onChange={set('totalBeds')}
              error={errors.totalBeds}
            />
            <Field
              label="Currently available beds"
              type="number"
              min="0"
              value={form.availableBeds}
              onChange={set('availableBeds')}
              error={errors.availableBeds}
            />
            <Field
              label="Monthly rate per bed"
              type="number"
              min="0"
              step="100"
              value={form.rate}
              onChange={set('rate')}
              error={errors.rate}
            />
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="grid gap-4 xl:grid-cols-2">
              {REQUIRED_DOCUMENTS.map((doc) => {
                const file = docs[doc.id]
                return (
                  <div key={doc.id} className="rounded-xl border border-slate-200 p-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          file ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {file ? <FileCheck size={16} /> : <FileText size={16} />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-900">{doc.title}</p>
                        <p className="text-[10px] text-slate-500">
                          From the <span className="font-semibold">{doc.office}</span> · PDF or
                          image up to 10 MB
                        </p>
                      </div>

                      <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-brand hover:bg-slate-50 focus-within:ring-2 focus-within:ring-brand">
                        <Upload size={13} />
                        {file ? 'Replace' : 'Upload'}
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="sr-only"
                          onChange={handleDoc(doc.id)}
                        />
                      </label>
                    </div>

                    {file && (
                      <div className="mt-2 ml-12 flex items-center justify-between rounded-md bg-slate-50 px-3 py-1.5 text-[11px] text-slate-700">
                        <span className="truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => removeDoc(doc.id)}
                          aria-label={`Remove ${file.name}`}
                          className="ml-2 text-slate-400 hover:text-slate-700"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    )}
                    {fileErrors[doc.id] && (
                      <p className="mt-2 ml-12 text-[11px] text-red-600">{fileErrors[doc.id]}</p>
                    )}
                  </div>
                )
              })}
            </div>
            {errors.docs && <p className="mt-3 text-[11px] text-red-600">{errors.docs}</p>}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Summary label="Property" value={form.name} />
              <Summary label="Location" value={`${form.street}, ${form.barangay}`} />
              <Summary
                label="Capacity"
                value={`${form.rooms} ${Number(form.rooms) === 1 ? 'room' : 'rooms'} · ${form.totalBeds} ${Number(form.totalBeds) === 1 ? 'bed' : 'beds'}`}
              />
              <Summary label="Monthly rate" value={peso(form.rate)} />
            </div>

            <Field
              as="textarea"
              rows={4}
              label="Additional Comments (Optional)"
              value={form.comments}
              onChange={set('comments')}
            />

            <div>
              <label className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3.5 py-3 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={form.certified}
                  onChange={set('certified')}
                />
                I certify that the information and uploaded documents are accurate and current.
              </label>
              {errors.certified && (
                <p className="mt-1 text-[11px] text-red-600">{errors.certified}</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-8 py-4">
        {step === 0 ? (
          <Link
            to="/landlord"
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Cancel
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            Back
          </button>
        )}

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={handleContinue}
            className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Continue
            <ChevronRight size={14} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            <Check size={14} />
            Submit to LGU
          </button>
        )}
      </div>
    </div>
  )
}