import type { FC } from 'react'
import { useMemo } from 'react'
import type { ClassEntry } from '@/types'
import ClassCard from './ClassCard'

type ClassListProps = {
  classes: ClassEntry[]
  highlightedSections: Set<string>
  onSelect: (entry: ClassEntry) => void
}

const DAY_HEADER_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
})

function compareEntries(a: ClassEntry, b: ClassEntry): number {
  if (a.StartTime !== b.StartTime) return a.StartTime < b.StartTime ? -1 : 1
  return a.clubName.localeCompare(b.clubName)
}

const ClassList: FC<ClassListProps> = ({ classes, highlightedSections, onSelect }) => {
  const groups = useMemo(() => {
    const byDate = new Map<string, ClassEntry[]>()
    for (const entry of classes) {
      const date = entry.StartTime.slice(0, 10)
      const dateEntries = byDate.get(date) ?? []
      dateEntries.push(entry)
      byDate.set(date, dateEntries)
    }

    return [...byDate.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, entries]) => ({
        date,
        label: DAY_HEADER_FORMAT.format(new Date(`${date}T00:00:00`)),
        entries: [...entries].sort(compareEntries),
      }))
  }, [classes])

  if (groups.length === 0) {
    return (
      <div className="max-w-[1100px] mx-auto px-6 py-16 text-center text-dim text-[15px]">
        No classes match your filters.
      </div>
    )
  }

  return (
    <main className="max-w-[1100px] mx-auto min-h-screen pb-20">
      {groups.map(({ date, label, entries }) => (
        <section key={date}>
          <div className="sticky top-[7.25rem] z-30 bg-sc px-6 py-2 border-b border-border">
            <h2 className="text-[11px] font-bold tracking-[0.06em] text-dim uppercase">{label}</h2>
          </div>
          <div className="divide-y divide-border">
            {entries.map((entry) => (
              <ClassCard
                key={`${entry.clubId}-${entry.Id}`}
                entry={entry}
                highlighted={highlightedSections.has(entry.Name)}
                onSelect={onSelect}
              />
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}

export default ClassList
