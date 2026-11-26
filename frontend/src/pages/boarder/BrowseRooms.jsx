import { useState } from 'react'
import AccommodationCard from '../../components/AccommodationCard'
import SearchBar from '../../components/SearchBar'
import { ACCOMMODATIONS } from '../../data/accommodations'

const EMPTY = {
  query: '',
  area: '',
  type: '',
  maxPrice: '',
  availableOnly: false,
  verifiedOnly: false,
}

const AREAS = [...new Set(ACCOMMODATIONS.map((a) => a.location))].sort()
const TYPES = [...new Set(ACCOMMODATIONS.map((a) => a.type))].sort()

export default function BrowseRooms() {
  const [filters, setFilters] = useState(EMPTY)

  const results = ACCOMMODATIONS.filter((item) => {
    const text = `${item.name} ${item.location} ${item.address}`.toLowerCase()
    if (!text.includes(filters.query.trim().toLowerCase())) return false
    if (filters.area && item.location !== filters.area) return false
    if (filters.type && item.type !== filters.type) return false
    if (filters.maxPrice && item.price > Number(filters.maxPrice)) return false
    if (filters.availableOnly && item.bedsLeft === 0) return false
    if (filters.verifiedOnly && item.status !== 'Verified') return false
    return true
  })

  return (
    <div className="mx-auto max-w-5xl">
      <section className="relative overflow-hidden rounded-2xl bg-navy px-8 py-8 text-white shadow-lg">
        <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full border-[30px] border-white/5" />
        <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] uppercase text-white/90">
          Verified boarder housing in Naga City
        </span>
        <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight">
          A Better Place To Stay Wherever Life Takes You
        </h2>
        <p className="mt-4 max-w-md text-xs text-white/90">
          Browse trusted dormitories and apartments, compare monthly rates, and secure your
          space with confidence.
        </p>
      </section>

      <div className="mt-6">
        <SearchBar areas={AREAS} types={TYPES} onSearch={setFilters} />
      </div>

      <div className="mt-6">
        <h2 className="text-lg font-bold text-slate-900">Available Accommodations</h2>
        <p className="text-[11px] text-slate-500">
          {results.length} {results.length === 1 ? 'place' : 'places'} found
        </p>
      </div>

      {results.length === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500">
          No accommodations match your search.
        </p>
      ) : (
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {results.map((item) => (
            <AccommodationCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}