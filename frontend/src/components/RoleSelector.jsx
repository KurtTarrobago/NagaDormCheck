export default function RoleSelector({ roles, value, onChange }) {
  return (
    <div className={`grid gap-3 ${roles.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {roles.map(({ id, label, description, icon: Icon }) => {
        const active = value === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`text-left rounded-md border p-3 transition-colors ${
              active
                ? 'border-brand bg-brand-light'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <Icon size={16} className="text-slate-700 mb-2" />
            <span className="block text-xs font-medium text-slate-900">{label}</span>
            <span className="block text-[11px] leading-snug text-slate-500 mt-0.5">
              {description}
            </span>
          </button>
        )
      })}
    </div>
  )
}