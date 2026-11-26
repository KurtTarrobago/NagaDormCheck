import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react'

const GRID_COLS = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
}

export default function PhotoGallery({ images = [], name = 'Accommodation', intervalMs = 3500 }) {
  const [active, setActive] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [autoPlay, setAutoPlay] = useState(true)

  const total = images.length
  const visibleThumbs = images.slice(0, 4)
  const extraCount = Math.max(0, total - 4)
  const gridClass = GRID_COLS[visibleThumbs.length] || 'grid-cols-4'

  function prev(e) {
    e?.stopPropagation()
    setActive((i) => (i - 1 + total) % total)
  }

  function next(e) {
    e?.stopPropagation()
    setActive((i) => (i + 1) % total)
  }

  // Auto-advance every 3.5s (resets timer whenever `active` changes)
  useEffect(() => {
    if (total <= 1 || !autoPlay || lightboxOpen) return

    const timer = setTimeout(() => {
      setActive((i) => (i + 1) % total)
    }, intervalMs)

    return () => clearTimeout(timer)
  }, [active, total, autoPlay, lightboxOpen, intervalMs])

  // Keyboard navigation when the fullscreen lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setLightboxOpen(false)
      if (e.key === 'ArrowLeft' && total > 1) prev()
      if (e.key === 'ArrowRight' && total > 1) next()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, total])

  return (
    <>
      <div className="rounded-2xl bg-white p-3 shadow-md">
        {/* Main photo frame with stacked crossfade */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => total > 0 && setLightboxOpen(true)}
          onKeyDown={(e) => e.key === 'Enter' && total > 0 && setLightboxOpen(true)}
          aria-label={`View ${name} photos fullscreen`}
          className="group relative h-64 cursor-zoom-in overflow-hidden rounded-xl bg-slate-200 sm:h-80"
        >
          {images.map((src, index) => (
            <img
              key={`${src}-${index}`}
              src={src}
              alt={`${name} — photo ${index + 1} of ${total}`}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                index === active ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
          ))}

          {/* Top-right expand button */}
          {total > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setLightboxOpen(true)
              }}
              aria-label="Open fullscreen gallery"
              className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-800 shadow-sm hover:bg-white"
            >
              <Expand size={13} />
              <span className="hidden sm:inline">View photos</span>
            </button>
          )}

          {/* Prev / Next arrows */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md transition-opacity hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Bottom-right Play/Pause + Counter */}
          {total > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
                title={autoPlay ? 'Pause slideshow' : 'Auto-play slideshow'}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-navy/85 text-white hover:bg-navy"
              >
                {autoPlay ? <Pause size={11} /> : <Play size={11} className="ml-0.5" />}
              </button>
              <span className="rounded-full bg-navy/85 px-2.5 py-0.5 text-[11px] font-medium text-white">
                {active + 1} / {total}
              </span>
            </div>
          )}
        </div>

        {/* Dynamic Thumbnail Strip (2, 3, or 4 equal columns with "+X" overflow on 4th slot) */}
        {total > 1 && (
          <div className={`mt-3 grid gap-2.5 ${gridClass}`}>
            {visibleThumbs.map((src, index) => {
              const isOverflowTile = index === 3 && extraCount > 0
              const selected = isOverflowTile ? active >= 3 : index === active

              return (
                <button
                  key={`thumb-${src}-${index}`}
                  type="button"
                  onClick={() => {
                    setActive(index)
                    if (isOverflowTile) setLightboxOpen(true)
                  }}
                  aria-label={
                    isOverflowTile
                      ? `View ${extraCount} more photos`
                      : `Show photo ${index + 1}`
                  }
                  aria-pressed={selected}
                  className={`relative h-20 overflow-hidden rounded-xl bg-slate-200 transition-all ${
                    selected
                      ? 'ring-2 ring-brand ring-offset-2'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />

                  {isOverflowTile && (
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-950/65 text-base font-bold text-white backdrop-blur-[1px]">
                      +{extraCount}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photo viewer`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950/90 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-5xl items-center justify-between text-white"
          >
            <div>
              <p className="text-sm font-semibold">{name}</p>
              <p className="text-xs text-white/70">
                Photo {active + 1} of {total}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo viewer"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X size={18} />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative mx-auto flex max-h-[72vh] w-full max-w-5xl items-center justify-center"
          >
            <img
              src={images[active]}
              alt={`${name} — photo ${active + 1}`}
              className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
            />

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous photo"
                  className="absolute left-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg hover:bg-slate-100 sm:left-4"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next photo"
                  className="absolute right-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg hover:bg-slate-100 sm:right-4"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {total > 1 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex justify-center gap-2 overflow-x-auto py-1"
            >
              {images.map((src, index) => (
                <button
                  key={`lb-${src}-${index}`}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`Select photo ${index + 1}`}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg transition-all ${
                    index === active ? 'ring-2 ring-white' : 'opacity-50 hover:opacity-90'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <div />
          )}
        </div>
      )}
    </>
  )
}