import { neon } from '@neondatabase/serverless'
import { GUESTBOOK_MAX_LENGTH } from '@/lib/guestbook'
import { createLimiter, visitorOf } from '@/lib/limit'

const LIST_SIZE = 50
const takeTurn = createLimiter(3, 20)

let tableReady: Promise<unknown> | null = null

/** DB에 연결하고, 서버가 켜진 뒤 처음 한 번만 표가 있는지 확인해 없으면 만든다. */
async function connect() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL이 없습니다')
  const sql = neon(url)
  tableReady ??= sql`
    CREATE TABLE IF NOT EXISTS guestbook (
      id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      message text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`.catch((error) => {
    tableReady = null
    throw error
  })
  await tableReady
  return sql
}

/** 안내문을 어기고 전화번호를 쓴 경우 가린다. 모두에게 보이는 글이다. */
function maskPhone(text: string) {
  return text.replace(/(?<!\d)0\d{1,2}[\s.-]*\d{3,4}[\s.-]*\d{4}(?!\d)/g, '(번호)')
}

function failed(error: unknown) {
  // 오류 내용에 접속 주소가 섞일 수 있어 종류만 남긴다.
  console.error('방명록 DB 오류:', error instanceof Error ? error.name : 'unknown')
  return Response.json({ error: 'unavailable' }, { status: 503 })
}

export async function GET() {
  try {
    const sql = await connect()
    const entries = await sql`
      SELECT id, message, created_at AS "createdAt"
      FROM guestbook ORDER BY id DESC LIMIT ${LIST_SIZE}`
    return Response.json({ entries })
  } catch (error) {
    return failed(error)
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { message?: unknown } | null
  const message = typeof body?.message === 'string' ? body.message.trim() : ''
  if (!message || message.length > GUESTBOOK_MAX_LENGTH) {
    return Response.json({ error: 'invalid message' }, { status: 400 })
  }
  if (!takeTurn(visitorOf(request))) return Response.json({ error: 'too many' }, { status: 429 })

  try {
    const sql = await connect()
    const [entry] = await sql`
      INSERT INTO guestbook (message) VALUES (${maskPhone(message)})
      RETURNING id, message, created_at AS "createdAt"`
    return Response.json({ entry }, { status: 201 })
  } catch (error) {
    return failed(error)
  }
}
