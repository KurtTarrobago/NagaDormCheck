import { useId } from 'react'

export default function Field({
  label,
  hint,
  error,
  as: Tag = 'input',
  className = '',
  children,
  ...props
}) {
  const id = useId()

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[11px] font-semibold text-slate-800">
        {label}
      </label>
      <Tag
        id={id}
        {...props}
        className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand ${
          error ? 'border-red-500' : 'border-slate-200'
        }`}
      >
        {children}
      </Tag>
      {error ? (
        <p className="mt-1 text-[11px] text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-[10px] text-slate-500">{hint}</p>
      )}
    </div>
  )
}