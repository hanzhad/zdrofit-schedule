import type { FC } from 'react'
import type { ClassEntry } from '@/types'
import { parseDuration } from '@/api'
import { cn } from '@/shared/cn'
import { getStatusInfo } from '@/shared/status'
import Button from '@/shared/Button'

type ClassCardProps = {
  entry: ClassEntry
  highlighted: boolean
  onSelect: (entry: ClassEntry) => void
}

const ClassCard: FC<ClassCardProps> = ({ entry, highlighted, onSelect }) => {
  const status = getStatusInfo(entry)
  const time = entry.StartTime.slice(11, 16)
  const duration = parseDuration(entry.Duration)
  const rating = entry.ClassRatingSummaryInfo?.Rating

  return (
    <div
      onClick={() => onSelect(entry)}
      className={cn(
        'flex items-center px-4 sm:px-6 py-4 border-l-4 border-transparent hover:bg-sc transition-colors cursor-pointer',
        status.dimmed && 'opacity-50',
        highlighted && 'border-accent'
      )}
    >
      <div className="w-16 sm:w-20 shrink-0">
        <span className="font-mono text-[14px] font-medium text-text">{time}</span>
      </div>
      <div className="grow min-w-0 px-2 sm:px-4">
        <div className="flex items-center gap-3 mb-0.5">
          <h3 className="text-[15px] font-semibold text-text truncate">{entry.Name}</h3>
          <span
            className={cn(
              'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase shrink-0',
              status.pillClass
            )}
          >
            {status.label}
          </span>
        </div>
        <p className="text-[12px] text-dim truncate">
          {entry.Trainer}
          <span className="mx-1.5 text-border2">•</span>
          {entry.zoneName}
          <span className="mx-1.5 text-border2">•</span>
          <span className="font-mono text-dim">{duration}min</span>
        </p>
      </div>
      <div className="text-right shrink-0 px-2 sm:px-6 hidden sm:block">
        <p className="text-[12px] text-dim mb-0.5 max-w-[180px] truncate">{entry.clubName}</p>
        <p className="font-mono text-[12px] text-dim">
          {entry.BookingIndicator.Available}/{entry.BookingIndicator.Limit}
          {rating != null && <span className="text-amber ml-1.5">★{rating.toFixed(1)}</span>}
        </p>
      </div>
      <div className="shrink-0">
        {status.bookable ? (
          <Button
            variant="primary"
            size="sm"
            disabled
            title="Booking from the extension is coming soon"
          >
            Book
          </Button>
        ) : (
          <Button variant="subtle" size="sm" disabled>
            {status.label}
          </Button>
        )}
      </div>
    </div>
  )
}

export default ClassCard
