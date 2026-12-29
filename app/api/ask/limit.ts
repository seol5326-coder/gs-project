const PER_MINUTE = 5
const PER_DAY = 50
const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

const asked = new Map<string, number[]>()

/**
 * 한 사람이 AI 사용 한도를 다 쓰지 못하게, 접속한 곳(IP)마다 질문 수를 센다.
 * DB가 없어 서버 메모리에만 두므로 서버가 다시 켜지면 처음부터 센다. 최종 한도는 Google이 막는다.
 */
export function takeTurn(who: string, now = Date.now()) {
  for (const [key, times] of asked) {
    if (now - times[times.length - 1] >= DAY) asked.delete(key)
  }
  const recent = (asked.get(who) ?? []).filter((time) => now - time < DAY)
  const lastMinute = recent.filter((time) => now - time < MINUTE).length
  if (lastMinute >= PER_MINUTE || recent.length >= PER_DAY) return false
  asked.set(who, [...recent, now])
  return true
}
