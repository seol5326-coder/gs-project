const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

export const visitorOf = (request: Request) =>
  request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'

/**
 * 한 사람이 한도를 다 쓰지 못하게, 접속한 곳(IP)마다 횟수를 센다.
 * 서버 메모리에만 두므로 서버가 다시 켜지면 처음부터 센다. IP는 DB에 남기지 않는다.
 */
export function createLimiter(perMinute: number, perDay: number) {
  const used = new Map<string, number[]>()

  return function takeTurn(who: string, now = Date.now()) {
    for (const [key, times] of used) {
      if (now - times[times.length - 1] >= DAY) used.delete(key)
    }
    const recent = (used.get(who) ?? []).filter((time) => now - time < DAY)
    const lastMinute = recent.filter((time) => now - time < MINUTE).length
    if (lastMinute >= perMinute || recent.length >= perDay) return false
    used.set(who, [...recent, now])
    return true
  }
}
