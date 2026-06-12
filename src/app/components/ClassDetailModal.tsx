import type { FC } from 'react'
import { useEffect, useState } from 'react'
import type { ClassEntry } from '@/types'
import { bookClass, cancelBooking, parseDuration } from '@/api'
import { cn } from '@/shared/cn'
import { getStatusInfo } from '@/shared/status'
import Button from '@/shared/Button'

type ClassDetailModalProps = {
  entry: ClassEntry | null
  onClose: () => void
  onBooked: (entry: ClassEntry) => void
  onCancelled: (entry: ClassEntry) => void
}

type BookingStatus = 'idle' | 'loading' | 'success' | 'error'

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
})

type DetailRowProps = { icon: string; label: string }

const DetailRow: FC<DetailRowProps> = ({ icon, label }) => (
  <div className="flex items-center gap-3 text-muted">
    <span className="material-symbols-outlined text-[18px] text-dim shrink-0">{icon}</span>
    <span className="truncate">{label}</span>
  </div>
)

const ClassDetailModal: FC<ClassDetailModalProps> = ({ entry, onClose, onBooked }) => {
  const [status, setStatus] = useState<BookingStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStatus('idle')
    setError(null)
  }, [entry])

  useEffect(() => {
    if (!entry) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [entry, onClose])

  if (!entry) return null

  const current = entry
  const statusInfo = getStatusInfo(current)
  const date = new Date(`${current.StartTime.slice(0, 10)}T00:00:00`)
  const time = current.StartTime.slice(11, 16)
  const duration = parseDuration(current.Duration)
  const rating = current.ClassRatingSummaryInfo?.Rating

  async function handleBook() {
    setStatus('loading')
    setError(null)
    try {
      await bookClass(current.Id, current.clubId)
      setStatus('success')
      onBooked(current)
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Failed to book class')
    }
  }

  return (
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div>
            <h2 className="text-[18px] font-semibold text-text">{entry.Name}</h2>
            <span
              className={cn(
                'inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase',
                statusInfo.pillClass
              )}
            >
              {statusInfo.label}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-dim hover:text-text transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="px-5 py-4 space-y-3 text-[13px]">
          <DetailRow icon="event" label={`${DATE_FORMAT.format(date)} · ${time}`} />
          <DetailRow icon="schedule" label={`${duration} min`} />
          <DetailRow icon="person" label={entry.Trainer} />
          <DetailRow icon="location_on" label={entry.zoneName} />
          <DetailRow
            icon="fitness_center"
            label={entry.clubAddress ? `${entry.clubName} · ${entry.clubAddress}` : entry.clubName}
          />
          <DetailRow
            icon="groups"
            label={`${entry.BookingIndicator.Available}/${entry.BookingIndicator.Limit} spots available`}
          />
          {rating != null && entry.ClassRatingSummaryInfo && (
            <DetailRow
              icon="star"
              label={`${rating.toFixed(1)} rating · ${entry.ClassRatingSummaryInfo.RatingsCount} ratings`}
            />
          )}
        </div>

        <div className="px-5 pb-5">
          {status === 'success' ? (
            <div className="flex items-center justify-center gap-2 w-full px-6 py-2.5 rounded-lg bg-green/10 text-green text-[15px] font-semibold">
              <span className="material-symbols-outlined">check_circle</span>
              Booked
            </div>
          ) : statusInfo.bookable ? (
            <Button
              variant="primary"
              className="w-full"
              onClick={handleBook}
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Booking…' : 'Book'}
            </Button>
          ) : (
            <Button variant="subtle" className="w-full" disabled>
              {statusInfo.label}
            </Button>
          )}
          {status === 'error' && error && <p className="mt-2 text-[12px] text-red text-center">{error}</p>}
        </div>
      </div>
    </div>
  )
}

export default ClassDetailModal
