export default function StepBar({ steps, current }) {
  return (
    <ol className="flex gap-3">
      {steps.map((label, index) => (
        <li key={label} className="flex-1" aria-current={index === current ? 'step' : undefined}>
          <div className={`h-1 rounded-full ${index <= current ? 'bg-brand' : 'bg-slate-200'}`} />
          <p
            className={`mt-2 text-[10px] ${
              index === current ? 'font-semibold text-brand' : 'text-slate-500'
            }`}
          >
            {label}
          </p>
        </li>
      ))}
    </ol>
  )
}