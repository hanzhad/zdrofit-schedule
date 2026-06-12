import type { CalendarFilters, Club, PersistedFilters, ViewMode, ZoneData } from './types'

const DB_NAME = 'zdrofit-schedule'
const DB_VERSION = 2
const META_STORE = 'meta'
const WEEKLY_CLASSES_STORE = 'weeklyClasses'
const CALENDAR_FILTERS_STORE = 'calendarFilters'

const SELECTED_CLUB_IDS_KEY = 'selectedClubIds'
const FAVORITE_CLUB_IDS_KEY = 'favoriteClubIds'
const CLUBS_KEY = 'clubs'
const VIEW_MODE_KEY = 'viewMode'
const FILTERS_KEY = 'filters'

interface WeeklyClassesRecord {
  clubId: number
  zones: ZoneData[]
  fetchedAt: number
}

interface CalendarFiltersRecord {
  clubId: number
  filters: CalendarFilters
  fetchedAt: number
}

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(META_STORE)) {
          db.createObjectStore(META_STORE)
        }
        if (!db.objectStoreNames.contains(WEEKLY_CLASSES_STORE)) {
          db.createObjectStore(WEEKLY_CLASSES_STORE, { keyPath: 'clubId' })
        }
        if (!db.objectStoreNames.contains(CALENDAR_FILTERS_STORE)) {
          db.createObjectStore(CALENDAR_FILTERS_STORE, { keyPath: 'clubId' })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
  return dbPromise
}

function runRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function getMeta<T>(key: string): Promise<T | undefined> {
  const db = await openDb()
  const tx = db.transaction(META_STORE, 'readonly')
  return runRequest(tx.objectStore(META_STORE).get(key))
}

async function setMeta(key: string, value: unknown): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(META_STORE, 'readwrite')
  await runRequest(tx.objectStore(META_STORE).put(value, key))
}

export async function getSelectedClubIds(): Promise<number[]> {
  return (await getMeta<number[]>(SELECTED_CLUB_IDS_KEY)) ?? []
}

export async function setSelectedClubIds(ids: number[]): Promise<void> {
  await setMeta(SELECTED_CLUB_IDS_KEY, ids)
}

export async function getFavoriteClubIds(): Promise<number[]> {
  return (await getMeta<number[]>(FAVORITE_CLUB_IDS_KEY)) ?? []
}

export async function setFavoriteClubIds(ids: number[]): Promise<void> {
  await setMeta(FAVORITE_CLUB_IDS_KEY, ids)
}

export async function getViewMode(): Promise<ViewMode | undefined> {
  return getMeta<ViewMode>(VIEW_MODE_KEY)
}

export async function setViewMode(mode: ViewMode): Promise<void> {
  await setMeta(VIEW_MODE_KEY, mode)
}

export async function getFilters(): Promise<PersistedFilters | undefined> {
  return getMeta<PersistedFilters>(FILTERS_KEY)
}

export async function setFilters(filters: PersistedFilters): Promise<void> {
  await setMeta(FILTERS_KEY, filters)
}

export async function getCachedClubs(): Promise<Club[] | undefined> {
  return getMeta<Club[]>(CLUBS_KEY)
}

export async function setCachedClubs(clubs: Club[]): Promise<void> {
  await setMeta(CLUBS_KEY, clubs)
}

export async function getCachedWeeklyClasses(clubId: number): Promise<ZoneData[] | undefined> {
  const db = await openDb()
  const tx = db.transaction(WEEKLY_CLASSES_STORE, 'readonly')
  const record = await runRequest<WeeklyClassesRecord | undefined>(
    tx.objectStore(WEEKLY_CLASSES_STORE).get(clubId)
  )
  return record?.zones
}

export async function setCachedWeeklyClasses(clubId: number, zones: ZoneData[]): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(WEEKLY_CLASSES_STORE, 'readwrite')
  const record: WeeklyClassesRecord = { clubId, zones, fetchedAt: Date.now() }
  await runRequest(tx.objectStore(WEEKLY_CLASSES_STORE).put(record))
}

export async function getCachedCalendarFilters(clubId: number): Promise<CalendarFilters | undefined> {
  const db = await openDb()
  const tx = db.transaction(CALENDAR_FILTERS_STORE, 'readonly')
  const record = await runRequest<CalendarFiltersRecord | undefined>(
    tx.objectStore(CALENDAR_FILTERS_STORE).get(clubId)
  )
  return record?.filters
}

export async function setCachedCalendarFilters(clubId: number, filters: CalendarFilters): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(CALENDAR_FILTERS_STORE, 'readwrite')
  const record: CalendarFiltersRecord = { clubId, filters, fetchedAt: Date.now() }
  await runRequest(tx.objectStore(CALENDAR_FILTERS_STORE).put(record))
}
