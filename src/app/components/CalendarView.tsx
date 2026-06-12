import type { FC } from 'react'
import { useMemo } from 'react'
import type { ClassEntry } from '@/types'
import { parseDuration } from '@/api'
import { cn } from '@/shared/cn'
import { DAY_LABELS } from '@/shared/days'
import CalendarClassBlock from './CalendarClassBlock'

type CalendarViewProps = {
  classes: ClassEntry[]
  allClasses: ClassEntry[]
  highlightedSections: Set<string>
  onSelect: (entry: ClassEntry) => void
}

const HOUR_HEIGHT = 88 // px per hour
const PX_PER_MINUTE = HOUR_HEIGHT / 60
const DEFAULT_START_HOUR = 6
const DEFAULT_END_HOUR = 22
const MIN_BLOCK_HEIGHT = 28 // px
const TIME_COL_WIDTH = 80 // px (5rem)
const DAY_COL_MIN_WIDTH = 180 // px
const GRID_MIN_WIDTH = TIME_COL_WIDTH + DAY_COL_MIN_WIDTH * 7

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const HOUR_FORMAT = (hour: number) => `${hour.toString().padStart(2, '0')}:00`

function getMinutesOfDay(isoStartTime: string): number {
  return Number(isoStartTime.slice(11, 13)) * 60 + Number(isoStartTime.slice(14, 16))
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function getWeekDates(classes: ClassEntry[]): (Date | null)[] {
  const dates: (Date | null)[] = [null, null, null, null, null, null, null]
  for (const entry of classes) {
    if (dates[entry.dayOfWeek]) continue
    dates[entry.dayOfWeek] = new Date(`${entry.StartTime.slice(0, 10)}T00:00:00`)
  }
  const knownIndex = dates.findIndex((d) => d !== null)
  if (knownIndex === -1) return dates
  const known = dates[knownIndex] as Date
  for (let day = 0; day < 7; day++) {
    if (dates[day]) continue
    const date = new Date(known)
    date.setDate(date.getDate() + (day - knownIndex))
    dates[day] = date
  }
  return dates
}

type PositionedEntry = {
  entry: ClassEntry
  top: number
  height: number
  leftPct: number
  widthPct: number
}

function layoutColumn(entries: ClassEntry[], rangeStartMinutes: number): PositionedEntry[] {
  type Interval = { entry: ClassEntry; start: number; end: number }

  const sorted: Interval[] = entries
    .map((entry) => {
      const start = getMinutesOfDay(entry.StartTime)
      return { entry, start, end: start + parseDuration(entry.Duration) }
    })
    .sort((a, b) => (a.start !== b.start ? a.start - b.start : b.end - a.end))

  const positioned: PositionedEntry[] = []
  let cluster: Interval[] = []
  let clusterEnd = -Infinity

  const flushCluster = () => {
    if (cluster.length === 0) return
    const columns: Interval[][] = []
    for (const item of cluster) {
      const column = columns.find((col) => item.start >= col[col.length - 1].end)
      if (column) column.push(item)
      else columns.push([item])
    }
    const totalCols = columns.length
    columns.forEach((column, colIndex) => {
      for (const item of column) {
        positioned.push({
          entry: item.entry,
          top: (item.start - rangeStartMinutes) * PX_PER_MINUTE,
          height: Math.max((item.end - item.start) * PX_PER_MINUTE, MIN_BLOCK_HEIGHT),
          leftPct: (colIndex / totalCols) * 100,
          widthPct: (1 / totalCols) * 100,
        })
      }
    })
    cluster = []
    clusterEnd = -Infinity
  }

  for (const item of sorted) {
    if (cluster.length > 0 && item.start >= clusterEnd) flushCluster()
    cluster.push(item)
    clusterEnd = Math.max(clusterEnd, item.end)
  }
  flushCluster()

  return positioned
}

const CalendarView: FC<CalendarViewProps> = ({ classes, allClasses, highlightedSections, onSelect }) => {
  const weekDates = useMemo(() => getWeekDates(allClasses), [allClasses])
  const today = useMemo(() => new Date(), [])

  const { startHour, endHour } = useMemo(() => {
    let minMinutes = DEFAULT_START_HOUR * 60
    let maxMinutes = DEFAULT_END_HOUR * 60
    for (const entry of classes) {
      const start = getMinutesOfDay(entry.StartTime)
      const end = start + parseDuration(entry.Duration)
      minMinutes = Math.min(minMinutes, start)
      maxMinutes = Math.max(maxMinutes, end)
    }
    return { startHour: Math.floor(minMinutes / 60), endHour: Math.ceil(maxMinutes / 60) }
  }, [classes])

  const totalHeight = (endHour - startHour) * HOUR_HEIGHT
  const hourMarks = useMemo(() => {
    const marks: number[] = []
    for (let h = startHour; h <= endHour; h++) marks.push(h)
    return marks
  }, [startHour, endHour])

  const columnsByDay = useMemo(() => {
    const byDay: ClassEntry[][] = [[], [], [], [], [], [], []]
    for (const entry of classes) byDay[entry.dayOfWeek].push(entry)
    return byDay.map((entries) => layoutColumn(entries, startHour * 60))
  }, [classes, startHour])

  const nowMinutes = today.getHours() * 60 + today.getMinutes()
  const showNowLine = nowMinutes >= startHour * 60 && nowMinutes <= endHour * 60
  const nowTop = (nowMinutes - startHour * 60) * PX_PER_MINUTE

  return (
    <div className="w-full px-4 sm:px-6 pb-6">
      <div
        className="overflow-auto rounded-xl border border-border"
        style={{ minHeight: '600px', maxHeight: 'calc(100vh - 11rem)' }}
      >
        <div
          className="grid w-full"
          style={{
            gridTemplateColumns: `${TIME_COL_WIDTH}px repeat(7, minmax(${DAY_COL_MIN_WIDTH}px, 1fr))`,
            minWidth: GRID_MIN_WIDTH,
          }}
        >
          {/* Corner cell */}
          <div className="sticky top-0 left-0 z-40 bg-bg border-b border-r border-border" />

          {/* Day headers */}
          {DAY_LABELS.map((label, day) => {
            const date = weekDates[day]
            const isToday = date != null && isSameDay(date, today)
            return (
              <div
                key={label}
                className={cn(
                  'sticky top-0 z-30 bg-bg border-b border-l border-border px-2 py-3 text-center',
                  isToday && 'bg-accent-dim'
                )}
              >
                <p className="text-[13px] font-bold tracking-[0.06em] text-dim uppercase">{label}</p>
                <p className={cn('text-[16px] font-semibold', isToday ? 'text-accent-lt' : 'text-text')}>
                  {date ? DATE_FORMAT.format(date) : ''}
                </p>
              </div>
            )
          })}

          {/* Time labels column */}
          <div className="sticky left-0 z-20 bg-bg border-r border-border relative" style={{ height: totalHeight }}>
            {hourMarks.map((hour) => (
              <div
                key={hour}
                className="absolute right-2 font-mono text-[13px] font-medium text-dim"
                style={{ top: (hour - startHour) * HOUR_HEIGHT - 8 }}
              >
                {HOUR_FORMAT(hour)}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {DAY_LABELS.map((label, day) => {
            const date = weekDates[day]
            const isToday = date != null && isSameDay(date, today)
            return (
              <div
                key={label}
                className={cn('relative border-l border-border', isToday && 'bg-accent-dim/30')}
                style={{ height: totalHeight }}
              >
                {hourMarks.map((hour) => (
                  <div
                    key={hour}
                    className="absolute left-0 right-0 border-t border-border"
                    style={{ top: (hour - startHour) * HOUR_HEIGHT }}
                  />
                ))}
                {isToday && showNowLine && (
                  <div className="absolute left-0 right-0 z-20 h-px bg-red" style={{ top: nowTop }}>
                    <div className="absolute -left-1 -top-1 size-2.5 rounded-full bg-red" />
                  </div>
                )}
                {columnsByDay[day].map(({ entry, top, height, leftPct, widthPct }) => (
                  <CalendarClassBlock
                    key={`${entry.clubId}-${entry.Id}`}
                    entry={entry}
                    highlighted={highlightedSections.has(entry.Name)}
                    style={{ top, height, left: `${leftPct}%`, width: `${widthPct}%` }}
                    onSelect={onSelect}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default CalendarView
