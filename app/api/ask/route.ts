import { ASK_MAX_LENGTH } from '@/lib/senior-data'
import { GUIDE, UNKNOWN_MARK } from './guide'
import { takeTurn } from './limit'

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MODEL = 'gemini-3.5-flash-lite'
const TIMEOUT_MS = 10_000

type Interaction = {
  status?: string
  steps?: { type?: string; content?: { type?: string; text?: string }[] }[]
}

/** 안내문을 어기고 전화번호를 쓴 경우에도 Google로 보내지 않는다. */
function maskNumbers(text: string) {
  return text.replace(/\d[\d\s-]{6,}\d/g, '(번호)')
}

function unavailable() {
  return Response.json({ kind: 'unavailable' })
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { question?: unknown } | null
  const question = typeof body?.question === 'string' ? body.question.trim() : ''
  if (!question || question.length > ASK_MAX_LENGTH) {
    return Response.json({ error: 'invalid question' }, { status: 400 })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.warn('GEMINI_API_KEY가 없어 AI 답을 만들지 않습니다.')
    return unavailable()
  }

  const who = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (!takeTurn(who)) return unavailable()

  try {
    const signal = AbortSignal.timeout(TIMEOUT_MS)
    const send = () =>
      fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
          'Api-Revision': '2026-05-20',
        },
        body: JSON.stringify({
          model: MODEL,
          system_instruction: GUIDE,
          input: maskNumbers(question),
          store: false,
          generation_config: { thinking_level: 'minimal', max_output_tokens: 400 },
        }),
        signal,
      })
    // 503은 Google이 잠깐 붐빌 때 온다. 한 번만 다시 보낸다.
    let res = await send()
    if (res.status === 503) res = await send()
    if (!res.ok) {
      console.error(`Gemini 응답 오류: ${res.status}`)
      return unavailable()
    }

    const data = (await res.json()) as Interaction
    const answer = (data.steps ?? [])
      .filter((step) => step.type === 'model_output')
      .flatMap((step) => step.content ?? [])
      .filter((part) => part.type === 'text')
      .map((part) => part.text ?? '')
      .join('')
      .trim()

    if (data.status !== 'completed' || !answer) return unavailable()
    if (answer.includes(UNKNOWN_MARK)) return Response.json({ kind: 'unknown' })
    return Response.json({ kind: 'answer', answer })
  } catch (error) {
    console.error('Gemini 연결 실패:', error instanceof Error ? error.name : 'unknown')
    return unavailable()
  }
}
