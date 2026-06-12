import type { FC } from 'react'
import type { FilterOption, ViewMode } from '@/types'
import { cn } from '@/shared/cn'
import { DAY_LABELS } from '@/shared/days'
import MultiSelectFilter from './MultiSelectFilter'

type FilterBarProps = {
  search: string
  onSearchChange: (value: string) => void
  selectedDays: Set<number>
  onToggleDay: (day: number) => void
  categoryOptions: FilterOption[]
  selectedCategories: Set<string>
  onToggleCategory: (name: string) => void
  onClearCategories: () => void
  trainerOptions: FilterOption[]
  selectedTrainers: Set<string>
  onToggleTrainer: (name: string) => void
  onClearTrainers: () => void
  zoneOptions: FilterOption[]
  selectedZones: Set<string>
  onToggleZone: (name: string) => void
  onClearZones: () => void
  sectionOptions: FilterOption[]
  selectedSections: Set<string>
  onToggleSection: (name: string) => void
  onClearSections: () => void
  showAll: boolean
  onToggleShowAll: () => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}

const FilterBar: FC<FilterBarProps> = (props) => {
  const {
    search,
    onSearchChange,
    selectedDays,
    onToggleDay,
    categoryOptions,
    selectedCategories,
    onToggleCategory,
    onClearCategories,
    trainerOptions,
    selectedTrainers,
    onToggleTrainer,
    onClearTrainers,
    zoneOptions,
    selectedZones,
    onToggleZone,
    onClearZones,
    sectionOptions,
    selectedSections,
    onToggleSection,
    onClearSections,
    showAll,
    onToggleShowAll,
    viewMode,
    onViewModeChange,
  } = props

  return (
    <nav className="sticky top-14 z-40 bg-bg border-b border-border">
      <div
        className={cn(
          'px-6 py-3 flex flex-col md:flex-row items-center gap-3',
          viewMode === 'calendar' ? 'w-full' : 'max-w-[1100px] mx-auto'
        )}
      >
        <div className="relative w-full md:w-72">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-dim text-[18px]">
            search
          </span>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            type="text"
            placeholder="Search class, trainer, gym, or address..."
            className="w-full bg-surface border border-border rounded-lg py-2 pl-10 pr-4 text-[13px] text-text placeholder:text-dim focus-accent transition-all"
          />
        </div>
        <div className="flex items-center bg-sc p-1 rounded-xl w-full md:w-auto overflow-x-auto no-scrollbar">
          {DAY_LABELS.map((label, day) => (
            <button
              key={label}
              onClick={() => onToggleDay(day)}
              className={cn(
                'flex-1 md:w-16 py-1.5 px-3 rounded-lg text-[12px] font-semibold transition-all cursor-pointer',
                selectedDays.has(day)
                  ? 'bg-accent text-white'
                  : 'text-dim hover:bg-sh hover:text-text'
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <MultiSelectFilter
            label="Category"
            options={categoryOptions}
            selected={selectedCategories}
            onToggle={onToggleCategory}
            onClear={onClearCategories}
          />
          <MultiSelectFilter
            label="Trainer"
            options={trainerOptions}
            selected={selectedTrainers}
            onToggle={onToggleTrainer}
            onClear={onClearTrainers}
          />
          <MultiSelectFilter
            label="Zone"
            options={zoneOptions}
            selected={selectedZones}
            onToggle={onToggleZone}
            onClear={onClearZones}
          />
          <MultiSelectFilter
            label="Section"
            options={sectionOptions}
            selected={selectedSections}
            onToggle={onToggleSection}
            onClear={onClearSections}
            searchable
          />
          <button
            type="button"
            onClick={onToggleShowAll}
            title="Temporarily ignore all filters without clearing them"
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0',
              showAll
                ? 'bg-accent border-accent text-white'
                : 'bg-sc border-border text-dim hover:text-text hover:bg-sh'
            )}
          >
            <span className="material-symbols-outlined text-[16px]">filter_alt_off</span>
            Show all
          </button>
        </div>
        <div className="flex items-center bg-sc p-1 rounded-xl shrink-0 ml-auto">
          <button
            type="button"
            title="List view"
            aria-label="List view"
            onClick={() => onViewModeChange('list')}
            className={cn(
              'flex items-center px-2.5 py-1.5 rounded-lg transition-all cursor-pointer',
              viewMode === 'list' ? 'bg-accent text-white' : 'text-dim hover:bg-sh hover:text-text'
            )}
          >
            <span className="material-symbols-outlined text-[18px]">view_agenda</span>
          </button>
          <button
            type="button"
            title="Calendar view"
            aria-label="Calendar view"
            onClick={() => onViewModeChange('calendar')}
            className={cn(
              'flex items-center px-2.5 py-1.5 rounded-lg transition-all cursor-pointer',
              viewMode === 'calendar' ? 'bg-accent text-white' : 'text-dim hover:bg-sh hover:text-text'
            )}
          >
            <span className="material-symbols-outlined text-[18px]">calendar_view_week</span>
          </button>
        </div>
      </div>
    </nav>
  )
}

export default FilterBar
