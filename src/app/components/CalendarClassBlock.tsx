import type { CSSProperties, FC } from 'react'
import type { ClassEntry } from '@/types'
import { parseDuration } from '@/api'
import { cn } from '@/shared/cn'
import { getStatusInfo } from '@/shared/status'

type CalendarClassBlockProps = {
  entry: ClassEntry
  highlighted: boolean
  style: CSSProperties
  onSelect: (entry: ClassEntry) => void
}

function blockClasses(status: ReturnType<typeof getStatusInfo>): string {
  if (status.label === 'Bookable') return 'border-green/40 bg-green/10 hover:bg-green/20 text-text'
  if (status.label === 'Limited') return 'border-amber/40 bg-amber/10 hover:bg-amber/20 text-text'
  if (status.label === 'Full') return 'border-red/30 bg-red/5 text-dim'
  return 'border-border2 bg-sh text-dim'
}

const CalendarClassBlock: FC<CalendarClassBlockProps> = ({ entry, highlighted, style, onSelect }) => {
  const status = getStatusInfo(entry)
  const time = entry.StartTime.slice(11, 16)
  const duration = parseDuration(entry.Duration)
  const { Available, Limit } = entry.BookingIndicator

  const title = [
    entry.Name,
    `${time} · ${duration}min`,
    entry.Trainer,
    entry.zoneName,
    entry.clubName,
    `${Available}/${Limit} spots`,
  ].join('\n')

  return (
    <div
      style={style}
      title={title}
      onClick={() => onSelect(entry)}
      className={cn(
        'absolute inset-x-px overflow-hidden rounded-md border-l-2 px-2 py-1.5 transition-colors cursor-pointer',
        status.dimmed && 'opacity-60',
        blockClasses(status),
        highlighted && 'border-l-4 border-accent'
      )}
    >
      <p className="font-mono text-[12px] leading-tight">{time}</p>
      <p className="text-[14px] font-semibold leading-tight truncate">{entry.Name}</p>
      <p className="text-[12px] text-dim leading-tight truncate">{entry.clubName}</p>
    </div>
  )
}

export default CalendarClassBlock
