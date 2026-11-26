import { Building2 } from 'lucide-react'

export default function ApplicationThumb({ className = 'h-10 w-10' }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg bg-blue-50 text-brand ${className}`}
    >
      <Building2 size={18} />
    </div>
  )
}