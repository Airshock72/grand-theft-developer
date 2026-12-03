// Time until the next New Year in Tbilisi (UTC+4, no summer time)
const TBILISI = 4 * 3600 * 1000

export const timeLeft = () => {
  const now = Date.now()
  const year = new Date(now + TBILISI).getUTCFullYear() + 1
  const seconds = Math.max(0, Math.floor((Date.UTC(year, 0, 1) - TBILISI - now) / 1000))
  return { year, parts: [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60] }
}
