import { NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import sharp from 'sharp'
import { db, readProfile, transaction, overview, content, writeEntry, fileAllowed } from '@/lib/db'
import { hall, person, item, enquiry, event } from '@/lib/schema'
import { cv } from '@/lib/cv'
import { ZodError } from 'zod'
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const noCache = { 'Cache-Control': 'private, no-store' }
function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: noCache })
}
const fail = (error = 'Invalid request', status = 400) => json({ error }, status)
const digest = (s: string) => createHash('sha256').update(s).digest('hex')
const token = (req: NextRequest) => digest(req.cookies.get('lv_session')?.value || '')
function owner(req: NextRequest) {
  return !!db()
    .prepare(
      "SELECT 1 FROM sessions JOIN owners ON sessions.owner=owners.id WHERE token=? AND expires>? AND owners.role='owner'"
    )
    .get(token(req), Date.now())
}
function limited(req: NextRequest, key: string, max: number, seconds = 600) {
  const now = Date.now(),
    conn = db()
  const ip =
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ||
    'local'
  conn.prepare('DELETE FROM limits WHERE expiry<?').run(now)
  const result = conn
    .prepare(
      'INSERT INTO limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits'
    )
    .get(digest(key + ip), now + seconds * 1000)
  return Number(result?.hits) > max
}
async function bytes(req: NextRequest, limit: number) {
  const reader = req.body?.getReader()
  if (!reader || Number(req.headers.get('content-length')) > limit) throw Error('size')
  const buffers: Uint8Array[] = []
  let count = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    count += value.length
    if (count > limit) {
      await reader.cancel()
      throw Error('size')
    }
    buffers.push(value)
  }
  return Buffer.concat(buffers)
}
function file(id: string) {
  const row = db().prepare('SELECT contents,mime FROM media WHERE id=?').get(id)
  return row
    ? new Response(new Uint8Array(row.contents as Uint8Array), {
        headers: {
          ...noCache,
          'Content-Type': String(row.mime),
          'Content-Disposition':
            row.mime === 'application/pdf' ? 'attachment; filename="document.pdf"' : 'inline',
          'Content-Security-Policy': "default-src 'none'; sandbox",
        },
      })
    : fail('Missing file', 404)
}
function action(req: NextRequest) {
  return req.nextUrl.pathname.slice(5)
}
export async function GET(req: NextRequest) {
  const path = action(req)
  if (path === 'cv') {
    const data = content()
    if (data.profile.cv) return file(data.profile.cv)
    if (limited(req, 'pdf', 50, 60)) return fail('Try again later', 429)
    return new Response(await cv(data), {
      headers: {
        ...noCache,
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="CV.pdf"',
      },
    })
  }
  if (path.startsWith('media/')) {
    const id = path.slice(6)
    if (id && (fileAllowed(id) || owner(req))) return file(id)
    return fail('Missing file', 404)
  }
  if (path === 'admin') return owner(req) ? json(overview()) : fail('Sign in required', 401)
  return fail('Not found', 404)
}
async function notify(topic: string) {
  const { RESEND_API_KEY, ENQUIRY_FROM, ENQUIRY_TO } = process.env
  if (!RESEND_API_KEY || !ENQUIRY_FROM || !ENQUIRY_TO) return
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: [ENQUIRY_TO],
        subject: 'New portfolio enquiry',
        text: 'A visitor submitted a new enquiry (' + topic + '). Sign in to the dashboard to read it.',
      }),
      signal: AbortSignal.timeout(4500),
    })
    if (!r.ok) console.warn('Notification provider returned', r.status)
  } catch {
    console.warn('Enquiry saved. Notification delivery failed.')
  }
}
export async function POST(req: NextRequest) {
  const path = action(req),
    conn = db()
  const origin = req.headers.get('origin')
  const approved = process.env.PUBLIC_ORIGIN
    ? origin === process.env.PUBLIC_ORIGIN
    : !!origin &&
      URL.canParse(origin) &&
      (new URL(origin).host === req.headers.get('host') ||
        origin === 'https://' + process.env.CODEX_PREVIEW_HOST)
  if (
    !approved ||
    !origin ||
    req.headers.get('sec-fetch-site') === 'cross-site' ||
    req.headers.get('x-lv') !== '1'
  )
    return fail('Request origin denied', 403)
  const slow = () => fail('Too many requests. Please try again later.', 429)
  try {
    if (path === 'upload') {
      if (!owner(req)) return fail('Sign in required', 401)
      const source = await bytes(req, 8 * 1024 * 1024)
      const name = decodeURIComponent(req.headers.get('x-name') || '')
        .trim()
        .slice(0, 120)
      let payload: Buffer, mime: string
      const pdf = source.subarray(0, 5).toString() === '%PDF-'
      if (pdf) {
        const { PDFDocument } = await import('pdf-lib')
        await PDFDocument.load(source, { throwOnInvalidObject: true })
        payload = source
        mime = 'application/pdf'
      } else {
        const img = sharp(source, { limitInputPixels: 24000000 })
        if (!['jpeg', 'png', 'webp'].includes((await img.metadata()).format))
          return fail('Upload a JPEG, PNG, WebP or PDF.')
        payload = await img
          .rotate()
          .resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 88 })
          .toBuffer()
        mime = 'image/webp'
      }
      const id = randomUUID() + (pdf ? '.pdf' : '.webp')
      conn
        .prepare('INSERT INTO media(id,name,mime,contents) VALUES(?,?,?,?)')
        .run(id, name, mime, payload)
      return json({ id })
    }
    const b = JSON.parse((await bytes(req, 180000)).toString('utf8'))
    if (path === 'login') {
      if (limited(req, 'auth', 10)) return slow()
      const secret = conn.prepare('SELECT secret FROM owners WHERE id=1').get()?.secret
      if (!secret || typeof b.password !== 'string' || b.password.length > 200)
        return fail('Sign in failed', 401)
      const [salt, hash] = String(secret).split('.')
      if (!timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(b.password, salt, 64)))
        return fail('Incorrect password', 401)
      const id = randomBytes(32).toString('hex'),
        response = json({ ok: true })
      conn.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now())
      conn.prepare('INSERT INTO sessions VALUES(?,1,?)').run(digest(id), Date.now() + 8 * 3600000)
      response.cookies.set('lv_session', id, {
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 28800,
        path: '/',
        secure: origin.startsWith('https:'),
      })
      return response
    }
    if (path === 'logout') {
      conn.prepare('DELETE FROM sessions WHERE token=?').run(token(req))
      const response = json({ ok: true })
      response.cookies.delete('lv_session')
      return response
    }
    if (path === 'contact') {
      if (limited(req, 'form', 6)) return slow()
      const m = enquiry.parse(b)
      if (!content().rooms.some((r) => r.slug === 'contact'))
        return fail('Contact form unavailable', 404)
      conn
        .prepare('INSERT INTO enquiries(id,name,email,topic,message) VALUES(?,?,?,?,?)')
        .run(randomUUID(), m.name, m.email, m.topic, m.message)
      await notify(m.topic)
      return json({ ok: true })
    }
    if (path === 'event') {
      if (limited(req, 'event', 200, 60)) return slow()
      const e = event.parse(b)
      if (
        readProfile().analytics &&
        (e.subject === '' ||
          conn
            .prepare(
              'SELECT 1 FROM rooms WHERE visible=1 AND slug=? UNION SELECT 1 FROM public_entries WHERE slug=?'
            )
            .get(e.subject, e.subject))
      )
        conn
          .prepare('INSERT INTO events(event,subject,device,value) VALUES(?,?,?,?)')
          .run(e.event, e.subject, e.device, e.value)
      return json({ ok: true })
    }
    if (!owner(req)) return fail('Sign in required', 401)
    switch (path) {
      case 'save': {
        const e = item.parse(b)
        e.id = e.id || randomUUID()
        transaction(() => writeEntry(e))
        return json({ id: e.id })
      }
      case 'room': {
        const r = hall.parse(b)
        conn
          .prepare('UPDATE rooms SET fields=?,visible=?,updated=CURRENT_TIMESTAMP WHERE slug=?')
          .run(JSON.stringify(r), +r.visible, r.slug)
        break
      }
      case 'profile': {
        const p = person.parse(b)
        for (const [id, mime] of [
          [p.cv, 'application/pdf'],
          [p.photo, 'image/webp'],
          [p.aboutPhoto, 'image/webp'],
        ])
          if (id && !conn.prepare('SELECT 1 FROM media WHERE id=? AND mime=?').get(id, mime))
            return fail('Select an existing file with the correct format.')
        conn.prepare('UPDATE profile SET fields=?,updated=CURRENT_TIMESTAMP').run(JSON.stringify(p))
        break
      }
      case 'delete': {
        if (b.type === 'entry') conn.prepare('DELETE FROM entries WHERE id=?').run(b.id)
        else if (b.type === 'message') conn.prepare('DELETE FROM enquiries WHERE id=?').run(b.id)
        else if (b.type === 'file') {
          const p = readProfile()
          if ([p.cv, p.photo, p.aboutPhoto].includes(b.id))
            return fail('Detach this file from your profile first.')
          conn.prepare('DELETE FROM media WHERE id=?').run(b.id)
        } else return fail()
        break
      }
      default:
        return fail('Not found', 404)
    }
    return json({ ok: true })
  } catch (err) {
    if (err instanceof ZodError) return fail(err.issues[0].path.join(' ') + ' ' + err.issues[0].message)
    const s = String(err)
    if (s.includes('UNIQUE')) return fail('That URL is already in use. Choose another slug.')
    if (s.includes('FOREIGN KEY')) return fail('File in use or missing. Check entry attachments.')
    return fail(
      path === 'upload'
        ? 'Invalid media. Use a JPEG, PNG, WebP or PDF under 8 MB.'
        : 'Check your information and try again.'
    )
  }
}
