import { BUSINESS } from '../config/business'

export function getISTHoursStatus(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  })
  const parts = formatter.formatToParts(now)
  const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const hour = rawHour === 24 ? 0 : rawHour
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  const currentMinutes = hour * 60 + minute
  const openMinutes = BUSINESS.openHourIST * 60
  const closeMinutes = BUSINESS.closeHourIST * 60
  const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes

  return {
    isOpen,
    label: isOpen ? 'Open Now' : 'Opens at 5 PM',
    detail: isOpen
      ? `Open until 11:00 PM IST`
      : `Hours: ${BUSINESS.hoursLabel}`,
  }
}
