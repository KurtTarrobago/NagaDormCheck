import { Link } from 'react-router-dom'
import PropertyRow from '../../components/PropertyRow'
import { useLandlord } from '../../context/LandlordContext'

export default function Properties() {
  const { properties } = useLandlord()

  return (
    <div className="mx-auto max-w-5xl">
      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold text-slate-900">My Properties</h2>
        <p className="text-[10px] text-slate-500">Track approval status and public visibility.</p>

        {properties.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-xs text-slate-500">You haven’t registered a property yet.</p>
            <Link
              to="/landlord/registration"
              className="mt-3 inline-block rounded-md bg-brand px-4 py-2 text-xs font-medium text-white hover:bg-brand-dark"
            >
              Register dorm
            </Link>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {properties.map((property) => (
              <PropertyRow key={property.id} property={property} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}