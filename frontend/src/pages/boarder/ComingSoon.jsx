export default function ComingSoon({ title }) {
  return (
    <div className="mx-auto max-w-5xl rounded-2xl bg-white p-10 text-center shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-500">This page is coming soon.</p>
    </div>
  )
}