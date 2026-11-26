import { useState } from 'react'
import { MapPin, Search, SlidersHorizontal } from 'lucide-react'

const EMPTY = {
  query: '',
  area: '',
  type: '',
  maxPrice: '',
  availableOnly: false,
  verifiedOnly: false,
}

const fieldBase =
  'rounded-lg border border-slate-200 bg-white text-sm text-slate-800 outline-none focus:border-brand'

export default function SearchBar({ areas, types, onSearch }) {
  const [draft, setDraft] = useState(EMPTY)
  const [showFilters, setShowFilters] = useState(false)

  function set(field, value) {
    setDraft((d) => ({ ...d, [field]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    onSearch(draft)
  }

  function handleClear() {
    setDraft(EMPTY)
    onSearch(EMPTY)
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-3 shadow-md">
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={draft.query}
            onChange={(e) => set('query', e.target.value)}
            placeholder="Name, address, area..."
            className={`${fieldBase} w-full py-2.5 pl-9 pr-3`}
          />
        </div>

        <div className="relative lg:w-48">
          <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            value={draft.area}
            onChange={(e) => set('area', e.target.value)}
            className={`${fieldBase} w-full py-2.5 pl-9 pr-3`}
          >
            <option value="">All areas</option>
            {areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <select
          value={draft.type}
          onChange={(e) => set('type', e.target.value)}
          className={`${fieldBase} px-3 py-2.5 lg:w-44`}
        >
          <option value="">All room types</option>
          {types.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
          className={`${fieldBase} flex items-center justify-center gap-2 px-4 py-2.5 hover:bg-slate-50`}
        >
          <SlidersHorizontal size={15} />
          Filters
        </button>

        <button
          type="submit"
          className="rounded-lg bg-navy px-6 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          Search
        </button>
      </div>

      {showFilters && (
        <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3 border-t border-slate-100 pt-3">
          <div>
            <label htmlFor="max-price" className="block text-[11px] font-medium text-slate-700">
              Max monthly rate (₱)
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              step="100"
              value={draft.maxPrice}
              onChange={(e) => set('maxPrice', e.target.value)}
              placeholder="e.g. 3000"
              className={`${fieldBase} mt-1 w-36 px-3 py-2`}
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={draft.availableOnly}
              onChange={(e) => set('availableOnly', e.target.checked)}
            />
            Has available beds
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={draft.verifiedOnly}
              onChange={(e) => set('verifiedOnly', e.target.checked)}
            />
            Verified only
          </label>

          <button
            type="button"
            onClick={handleClear}
            className="text-xs font-medium text-brand hover:underline"
          >
            Clear all
          </button>
        </div>
      )}
    </form>
  )
}