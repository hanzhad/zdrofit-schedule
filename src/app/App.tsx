import { useEffect, useMemo, useRef, useState } from 'react'
import type { CalendarFilters, Club, ClassEntry, FilterOption, ViewMode } from '@/types'
import { fetchCalendarFilters, fetchClubs, fetchWeeklyClasses, flattenZones } from '@/api'
import {
  getSelectedClubIds,
  setSelectedClubIds as saveSelectedClubIds,
  getFavoriteClubIds,
  setFavoriteClubIds as saveFavoriteClubIds,
  getCachedClubs,
  setCachedClubs,
  getCachedWeeklyClasses,
  setCachedWeeklyClasses,
  getCachedCalendarFilters,
  setCachedCalendarFilters,
  getViewMode,
  setViewMode as saveViewMode,
  getFilters,
  setFilters as saveFilters,
} from '@/db'
import { cn } from '@/shared/cn'
import Button from '@/shared/Button'
import ClubSelector from './components/ClubSelector'
import FilterBar from './components/FilterBar'
import ClassList from './components/ClassList'
import CalendarView from './components/CalendarView'
import ClassDetailModal from './components/ClassDetailModal'

type View = 'select' | 'schedule'

function App() {
  const [initializing, setInitializing] = useState(true)
  const [view, setView] = useState<View>('select')
  const [clubs, setClubs] = useState<Club[]>([])
  const [clubsLoading, setClubsLoading] = useState(true)
  const [selectedClubIds, setSelectedClubIds] = useState<number[]>([])
  const [favoriteClubIds, setFavoriteClubIds] = useState<number[]>([])
  const [classesByClub, setClassesByClub] = useState<Record<number, ClassEntry[]>>({})
  const [filtersByClub, setFiltersByClub] = useState<Record<number, CalendarFilters>>({})
  const [search, setSearch] = useState('')
  const [selectedDays, setSelectedDays] = useState<Set<number>>(new Set())
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set())
  const [selectedTrainers, setSelectedTrainers] = useState<Set<string>>(new Set())
  const [selectedZones, setSelectedZones] = useState<Set<string>>(new Set())
  const [selectedSections, setSelectedSections] = useState<Set<string>>(new Set())
  const [showAll, setShowAll] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [selectedEntry, setSelectedEntry] = useState<ClassEntry | null>(null)

  const loadedClubIdsRef = useRef<Set<number>>(new Set())
  const filtersLoadedRef = useRef(false)

  useEffect(() => {
    let cancelled = false

    void loadClubs()
    void (async () => {
      const [ids, mode, filters] = await Promise.all([getSelectedClubIds(), getViewMode(), getFilters()])
      if (cancelled) return
      setSelectedClubIds(ids)
      if (mode) setViewMode(mode)
      if (filters) {
        setSearch(filters.search)
        setSelectedDays(new Set(filters.selectedDays))
        setSelectedCategories(new Set(filters.selectedCategories))
        setSelectedTrainers(new Set(filters.selectedTrainers))
        setSelectedZones(new Set(filters.selectedZones))
        setSelectedSections(new Set(filters.selectedSections ?? []))
      }
      filtersLoadedRef.current = true
      setView(ids.length === 0 ? 'select' : 'schedule')
      setInitializing(false)
    })()
    void (async () => {
      const ids = await getFavoriteClubIds()
      if (cancelled) return
      setFavoriteClubIds(ids)
    })()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!filtersLoadedRef.current) return
    const timeout = setTimeout(() => {
      void saveFilters({
        search,
        selectedDays: [...selectedDays],
        selectedCategories: [...selectedCategories],
        selectedTrainers: [...selectedTrainers],
        selectedZones: [...selectedZones],
        selectedSections: [...selectedSections],
      })
    }, 300)
    return () => clearTimeout(timeout)
  }, [search, selectedDays, selectedCategories, selectedTrainers, selectedZones, selectedSections])

  useEffect(() => {
    if (view !== 'schedule') return
    for (const clubId of selectedClubIds) {
      if (loadedClubIdsRef.current.has(clubId)) continue
      loadedClubIdsRef.current.add(clubId)
      void loadClassesForClub(clubId)
      void loadFiltersForClub(clubId)
    }
  }, [view, selectedClubIds])

  async function loadClubs() {
    setClubsLoading(true)
    const cached = await getCachedClubs()
    if (cached) setClubs(cached)
    try {
      const fresh = await fetchClubs()
      await setCachedClubs(fresh)
      setClubs(fresh)
    } catch (error) {
      if (!cached) console.error('Failed to load clubs', error)
    } finally {
      setClubsLoading(false)
    }
  }

  async function loadClassesForClub(clubId: number) {
    const cached = await getCachedWeeklyClasses(clubId)
    if (cached) {
      setClassesByClub((prev) => ({ ...prev, [clubId]: flattenZones(cached, clubId, '') }))
    }
    try {
      const fresh = await fetchWeeklyClasses(clubId)
      await setCachedWeeklyClasses(clubId, fresh)
      setClassesByClub((prev) => ({ ...prev, [clubId]: flattenZones(fresh, clubId, '') }))
    } catch (error) {
      if (!cached) console.error(`Failed to load classes for club ${clubId}`, error)
    }
  }

  async function loadFiltersForClub(clubId: number) {
    const cached = await getCachedCalendarFilters(clubId)
    if (cached) {
      setFiltersByClub((prev) => ({ ...prev, [clubId]: cached }))
    }
    try {
      const fresh = await fetchCalendarFilters(clubId)
      await setCachedCalendarFilters(clubId, fresh)
      setFiltersByClub((prev) => ({ ...prev, [clubId]: fresh }))
    } catch (error) {
      if (!cached) console.error(`Failed to load filters for club ${clubId}`, error)
    }
  }

  function handleToggleClub(clubId: number) {
    setSelectedClubIds((prev) =>
      prev.includes(clubId) ? prev.filter((id) => id !== clubId) : [...prev, clubId]
    )
  }

  function handleToggleFavorite(clubId: number) {
    setFavoriteClubIds((prev) => {
      const next = prev.includes(clubId) ? prev.filter((id) => id !== clubId) : [...prev, clubId]
      void saveFavoriteClubIds(next)
      return next
    })
  }

  async function handleContinue() {
    await saveSelectedClubIds(selectedClubIds)
    setView('schedule')
  }

  function handleToggleDay(day: number) {
    setSelectedDays((prev) => {
      const next = new Set(prev)
      if (next.has(day)) next.delete(day)
      else next.add(day)
      return next
    })
  }

  function toggleInSet(setter: (update: (prev: Set<string>) => Set<string>) => void, name: string) {
    setter((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  function handleViewModeChange(mode: ViewMode) {
    setViewMode(mode)
    void saveViewMode(mode)
  }

  function handleBookingSuccess(entry: ClassEntry) {
    const decrement = (e: ClassEntry): ClassEntry =>
      e.Id === entry.Id
        ? { ...e, BookingIndicator: { ...e.BookingIndicator, Available: Math.max(0, e.BookingIndicator.Available - 1) } }
        : e

    setClassesByClub((prev) => {
      const clubEntries = prev[entry.clubId]
      if (!clubEntries) return prev
      return { ...prev, [entry.clubId]: clubEntries.map(decrement) }
    })
    setSelectedEntry((prev) => (prev ? decrement(prev) : prev))
  }

  const allClasses = useMemo(() => {
    return selectedClubIds.flatMap((clubId) => {
      const entries = classesByClub[clubId] ?? []
      const club = clubs.find((c) => c.Id === clubId)
      const clubName = club?.FullName ?? club?.Name ?? `Club ${clubId}`
      const clubAddress = club?.Address ?? ''
      return entries.map((entry) => ({ ...entry, clubName, clubAddress }))
    })
  }, [classesByClub, selectedClubIds, clubs])

  const filterOptions = useMemo(() => {
    const categories = new Map<string, FilterOption>()
    const trainers = new Map<string, FilterOption>()
    const zones = new Map<string, FilterOption>()
    const sections = new Map<string, FilterOption>()
    for (const clubId of selectedClubIds) {
      const filters = filtersByClub[clubId]
      if (!filters) continue
      for (const option of filters.CategoryFilters) categories.set(option.Name, option)
      for (const option of filters.TrainerFilters) trainers.set(option.Name, option)
      for (const option of filters.ZoneFilters) zones.set(option.Name, option)
      for (const option of filters.TimeTableFilters) sections.set(option.Name, option)
    }
    const byName = (a: FilterOption, b: FilterOption) => a.Name.localeCompare(b.Name)
    return {
      categories: [...categories.values()].sort(byName),
      trainers: [...trainers.values()].sort(byName),
      zones: [...zones.values()].sort(byName),
      sections: [...sections.values()].sort(byName),
    }
  }, [filtersByClub, selectedClubIds])

  // Maps each club's class-type name (RawClass.Name) to its broader category name
  const categoryLookupByClub = useMemo(() => {
    const result = new Map<number, Map<string, string>>()
    for (const [clubId, filters] of Object.entries(filtersByClub)) {
      const categoryNameById = new Map(filters.CategoryFilters.map((c) => [c.Id, c.Name]))
      const lookup = new Map<string, string>()
      for (const timeTable of filters.TimeTableFilters) {
        const categoryName = categoryNameById.get(String(timeTable.CategoryId))
        if (categoryName) lookup.set(timeTable.Name, categoryName)
      }
      result.set(Number(clubId), lookup)
    }
    return result
  }, [filtersByClub])

  const filteredClasses = useMemo(() => {
    if (showAll) return allClasses
    const query = search.trim().toLocaleLowerCase()
    return allClasses.filter((entry) => {
      if (selectedDays.size > 0 && !selectedDays.has(entry.dayOfWeek)) return false
      if (selectedZones.size > 0 && !selectedZones.has(entry.zoneName)) return false
      if (selectedTrainers.size > 0 && !selectedTrainers.has(entry.Trainer)) return false
      if (selectedCategories.size > 0) {
        const category = categoryLookupByClub.get(entry.clubId)?.get(entry.Name)
        if (!category || !selectedCategories.has(category)) return false
      }
      if (query) {
        const haystack = `${entry.Name} ${entry.Trainer} ${entry.clubName} ${entry.clubAddress}`.toLocaleLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })
  }, [
    allClasses,
    search,
    selectedDays,
    selectedZones,
    selectedTrainers,
    selectedCategories,
    categoryLookupByClub,
    showAll,
  ])

  if (initializing) {
    return <div className="min-h-screen flex items-center justify-center text-dim">Loading…</div>
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 bg-bg border-b border-border">
        <div
          className={cn(
            'h-14 px-6 flex items-center justify-between',
            view === 'schedule' && viewMode === 'calendar' ? 'w-full' : 'max-w-[1100px] mx-auto'
          )}
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-accent">fitness_center</span>
            <h1 className="text-[18px] font-semibold text-text tracking-tight">
              Zdrofit Schedule
            </h1>
          </div>
          {view === 'schedule' && (
            <Button variant="ghost" size="sm" onClick={() => setView('select')}>
              Edit gyms
            </Button>
          )}
        </div>
      </header>

      {view === 'select' ? (
        <ClubSelector
          clubs={clubs}
          loading={clubsLoading}
          selectedClubIds={selectedClubIds}
          favoriteClubIds={favoriteClubIds}
          onToggleClub={handleToggleClub}
          onToggleFavorite={handleToggleFavorite}
          onContinue={handleContinue}
        />
      ) : (
        <>
          <FilterBar
            search={search}
            onSearchChange={setSearch}
            selectedDays={selectedDays}
            onToggleDay={handleToggleDay}
            categoryOptions={filterOptions.categories}
            selectedCategories={selectedCategories}
            onToggleCategory={(name) => toggleInSet(setSelectedCategories, name)}
            onClearCategories={() => setSelectedCategories(new Set())}
            trainerOptions={filterOptions.trainers}
            selectedTrainers={selectedTrainers}
            onToggleTrainer={(name) => toggleInSet(setSelectedTrainers, name)}
            onClearTrainers={() => setSelectedTrainers(new Set())}
            zoneOptions={filterOptions.zones}
            selectedZones={selectedZones}
            onToggleZone={(name) => toggleInSet(setSelectedZones, name)}
            onClearZones={() => setSelectedZones(new Set())}
            sectionOptions={filterOptions.sections}
            selectedSections={selectedSections}
            onToggleSection={(name) => toggleInSet(setSelectedSections, name)}
            onClearSections={() => setSelectedSections(new Set())}
            showAll={showAll}
            onToggleShowAll={() => setShowAll((prev) => !prev)}
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
          />
          {viewMode === 'list' ? (
            <ClassList
              classes={filteredClasses}
              highlightedSections={selectedSections}
              onSelect={setSelectedEntry}
            />
          ) : (
            <CalendarView
              classes={filteredClasses}
              allClasses={allClasses}
              highlightedSections={selectedSections}
              onSelect={setSelectedEntry}
            />
          )}
        </>
      )}
      <ClassDetailModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
        onBooked={handleBookingSuccess}
      />
    </div>
  )
}

export default App
