import type { ClassEntry } from '@/types'

export type StatusInfo = {
  label: string
  pillClass: string
  dimmed: boolean
  bookable: boolean
  booked: boolean
}

export function getStatusInfo(entry: ClassEntry): StatusInfo {
  const { Status, BookingIndicator } = entry

  if (Status === 'Booked') {
    return { label: 'Booked', pillClass: 'bg-accent/10 text-accent', dimmed: false, bookable: false, booked: true }
  }
  if (Status !== 'Bookable') {
    return { label: Status, pillClass: 'bg-sh text-dim', dimmed: true, bookable: false, booked: false }
  }
  if (BookingIndicator.Available <= 0) {
    return { label: 'Full', pillClass: 'bg-red/10 text-red', dimmed: true, bookable: false, booked: false }
  }
  if (BookingIndicator.Available <= 3) {
    return { label: 'Limited', pillClass: 'bg-amber/10 text-amber', dimmed: false, bookable: true, booked: false }
  }
  return { label: 'Bookable', pillClass: 'bg-green/10 text-green', dimmed: false, bookable: true, booked: false }
}
