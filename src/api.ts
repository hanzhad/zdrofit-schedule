import type { CalendarFilters, Club, ClassEntry, RawClass, ZoneData } from './types'

const BASE_URL = 'https://zdrofit.perfectgym.pl'

export async function getAuthToken(): Promise<string | null> {
  const cookie = await chrome.cookies.get({
    url: BASE_URL,
    name: 'CpAuthToken',
  })
  return cookie?.value ?? null
}

export async function fetchClubs(): Promise<Club[]> {
  const response = await fetch(`${BASE_URL}/ClientPortal2/Clubs/GetAvailableClassesClubs`)
  if (!response.ok) {
    throw new Error(`Failed to fetch clubs: ${response.status}`)
  }
  return response.json()
}

export async function fetchWeeklyClasses(clubId: number): Promise<ZoneData[]> {
  const response = await fetch(`${BASE_URL}/ClientPortal2/Classes/ClassCalendar/WeeklyClasses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
      'x-requested-with': 'XMLHttpRequest',
    },
    body: JSON.stringify({
      clubId,
      categoryId: null,
      timeTableId: null,
      trainerId: null,
      zoneId: null,
      daysInWeek: 7,
    }),
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch weekly classes for club ${clubId}: ${response.status}`)
  }
  const data: { CalendarData: ZoneData[] } = await response.json()
  return data.CalendarData
}

export async function fetchCalendarFilters(clubId: number): Promise<CalendarFilters> {
  const response = await fetch(`${BASE_URL}/ClientPortal2/Classes/ClassCalendar/GetCalendarFilters`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
      'x-requested-with': 'XMLHttpRequest',
    },
    body: JSON.stringify({ clubId }),
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch calendar filters for club ${clubId}: ${response.status}`)
  }
  return response.json()
}

async function authorizedPost<T>(path: string, body: unknown): Promise<T> {
  const token = await getAuthToken()
  if (!token) {
    throw new Error('Not logged in — please sign in to the Zdrofit website first')
  }
  const response = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json;charset=UTF-8',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)
  const errors = (data as { Errors?: { Message?: string }[] } | null)?.Errors
  if (!response.ok || (errors && errors.length > 0)) {
    throw new Error(errors?.[0]?.Message ?? `Request failed: ${response.status}`)
  }
  return data as T
}

export async function bookClass(classId: number, clubId: number): Promise<void> {
  await authorizedPost('/ClientPortal2/Classes/ClassCalendar/BookClass', {
    classId,
    clubId: String(clubId),
  })
}

export async function cancelBooking(classId: number): Promise<void> {
  await authorizedPost('/ClientPortal2/Classes/ClassCalendar/CancelBooking', { classId })
}

export function flattenZones(
  zones: ZoneData[],
  clubId: number,
  clubName: string,
  clubAddress = ''
): ClassEntry[] {
  const entries: ClassEntry[] = []
  for (const zone of zones) {
    for (const hourSlot of zone.ClassesPerHour) {
      hourSlot.ClassesPerDay.forEach((dayClasses: RawClass[], dayOfWeek: number) => {
        for (const cls of dayClasses) {
          entries.push({ ...cls, zoneName: zone.ZoneName, clubId, clubName, clubAddress, dayOfWeek })
        }
      })
    }
  }
  return entries
}

export function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/)
  if (!match) return 0
  return parseInt(match[1] ?? '0') * 60 + parseInt(match[2] ?? '0')
}
