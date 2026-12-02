import { useState } from 'react'
import { Building2 } from 'lucide-react'

export default function ApplicationThumb({ src, alt = '', className = 'h-10 w-10' }) {
  const [failed, setFailed] = useState(false)

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className={`shrink-0 rounded-lg border border-slate-200 object-cover ${className}`}
      />
    )
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg bg-blue-50 text-brand ${className}`}
    >
      <Building2 size={18} />
    </div>
  )
}