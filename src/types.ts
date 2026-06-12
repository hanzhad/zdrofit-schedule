export interface Club {
  Id: number
  Name: string
  FullName: string
  Address: string
  City: { Id: number; Name: string; Country: string }
}

export interface BookingIndicator {
  Indicator: number
  Limit: number
  Available: number
}

export interface RawClass {
  Id: number
  Status: string
  StatusReason: string | null
  Name: string
  StartTime: string
  Duration: string
  BookingIndicator: BookingIndicator
  Trainer: string
  Users: unknown[]
  HasRelatives: boolean
  AllowBookSeatNumber: boolean
  IsClassAvailableOnline: boolean
  ClassRatingSummaryInfo: {
    TimeTableId: number
    RatingsCount: number
    Rating: number
    Ranking: number
  } | null
  BookingPreReservationId: string | null
}

export interface ZoneData {
  ZoneName: string
  ClassesPerHour: Array<{
    Hour: string
    ClassesPerDay: RawClass[][]
  }>
}

export interface ClassEntry extends RawClass {
  zoneName: string
  clubId: number
  clubName: string
  clubAddress: string
  /** 0 = Sunday ... 6 = Saturday, taken from the ClassesPerDay array index */
  dayOfWeek: number
}

export interface FilterOption {
  Id: string
  Name: string
}

export interface TimeTableFilterOption extends FilterOption {
  CategoryId: number
}

export interface CalendarFilters {
  TrainerFilters: FilterOption[]
  CategoryFilters: FilterOption[]
  ZoneFilters: FilterOption[]
  TimeTableFilters: TimeTableFilterOption[]
  ActivityCategoryFilters: FilterOption[]
}

export type ViewMode = 'list' | 'calendar'

export interface PersistedFilters {
  search: string
  selectedDays: number[]
  selectedCategories: string[]
  selectedTrainers: string[]
  selectedZones: string[]
  selectedSections: string[]
}
