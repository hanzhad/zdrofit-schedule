import type { FC } from 'react'
import { useEffect, useRef, useState } from 'react'
import type { FilterOption } from '@/types'
import { cn } from '@/shared/cn'

type MultiSelectFilterProps = {
  label: string
  options: FilterOption[]
  selected: Set<string>
  onToggle: (name: string) => void
  onClear: () => void
  searchable?: boolean
}

const MultiSelectFilter: FC<MultiSelectFilterProps> = ({
  label,
  options,
  selected,
  onToggle,
  onClear,
  searchable,
}) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  const count = selected.size
  const visibleOptions = searchable
    ? options.filter((option) => option.Name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
    : options

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold border transition-all cursor-pointer whitespace-nowrap',
          count > 0
            ? 'bg-accent-dim border-accent text-accent-lt'
            : 'bg-sc border-border text-dim hover:text-text hover:bg-sh'
        )}
      >
        {label}
        {count > 0 && (
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-[10px]">
            {count}
          </span>
        )}
        <span className="material-symbols-outlined text-[16px]">expand_more</span>
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-2 w-60 max-h-80 flex flex-col bg-surface border border-border rounded-xl shadow-xl z-50">
          {searchable && (
            <div className="p-2 border-b border-border shrink-0">
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${label.toLowerCase()}...`}
                autoFocus
                className="w-full bg-sc border border-border rounded-lg py-1.5 px-2.5 text-[12px] text-text placeholder:text-dim focus-accent transition-all"
              />
            </div>
          )}
          <div className="overflow-y-auto p-2">
            {options.length === 0 ? (
              <p className="text-dim text-[12px] px-2 py-3 text-center">No options available</p>
            ) : (
              <>
                {count > 0 && (
                  <button
                    type="button"
                    onClick={onClear}
                    className="w-full text-left px-2 py-1.5 mb-1 text-[12px] font-semibold text-accent-lt hover:bg-sc rounded-lg transition-colors cursor-pointer"
                  >
                    Clear ({count})
                  </button>
                )}
                {visibleOptions.length === 0 ? (
                  <p className="text-dim text-[12px] px-2 py-3 text-center">No matches</p>
                ) : (
                  visibleOptions.map((option) => (
                    <label
                      key={option.Id}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-sc cursor-pointer text-[13px] text-text"
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(option.Name)}
                        onChange={() => onToggle(option.Name)}
                        className="accent-accent cursor-pointer"
                      />
                      <span className="truncate">{option.Name}</span>
                    </label>
                  ))
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default MultiSelectFilter
