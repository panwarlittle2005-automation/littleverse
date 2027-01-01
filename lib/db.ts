import { DatabaseSync } from 'node:sqlite'
import { readFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import seed, { rooms, profile } from './seed'
import { roomKeys, type Content, type Entry, type Profile } from './model'
let instance: DatabaseSync
export function db() {
  if (instance) return instance
  const root = resolve(process.env.LITTLEVERSE_DATA || 'data')
  mkdirSync(root, { recursive: true, mode: 0o700 })
  instance = new DatabaseSync(resolve(root, 'littleverse.db'))
  instance.exec('PRAGMA busy_timeout=4000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;')
  instance.exec(readFileSync(resolve('migrations/001.sql'), 'utf8'))
  transaction(() => {
    const stored = instance.prepare('SELECT fields FROM profile').get()
    const previous = stored ? JSON.parse(String(stored.fields)) : null
    // A one-time content transition. Leave custom profile data, visibility, and uploads intact.
    if (!previous || !('aboutPhoto' in previous)) {
      for (const [filename, title] of [
        ['outdoors.webp', 'Outdoor portrait'],
        ['selfie.webp', 'Mirror selfie'],
      ]) {
        instance
          .prepare("INSERT OR IGNORE INTO media(id,name,mime,contents) VALUES(?,?,'image/webp',?)")
          .run(filename, title, readFileSync(resolve('assets', filename)))
      }
      if (previous) {
        previous.photo ||= profile.photo
        previous.aboutPhoto = profile.aboutPhoto
        if (
          previous.welcome ===
          'Welcome to LittleVerse. Explore the intersection of business, technology, risk and intelligence.'
        )
          previous.welcome = profile.welcome
        instance.prepare('UPDATE profile SET fields=? WHERE id=1').run(JSON.stringify(previous))
        const defaults = [
          'Project Laboratory',
          'AI & Automation Lab',
          'Skills Universe',
          'Executive Lounge',
          'Career Gallery',
          'Credential Vault',
          'GRC Intelligence Centre',
          'Identity Gallery',
        ]
        for (const r of rooms) {
          const row = instance.prepare('SELECT fields FROM rooms WHERE slug=?').get(r.slug)
          if (!row) continue
          const old = JSON.parse(String(row.fields))
          if (defaults.includes(old.name)) old.name = r.name
          if (old.intro === 'The person behind LittleVerse.') old.intro = r.intro
          instance.prepare('UPDATE rooms SET fields=? WHERE slug=?').run(JSON.stringify(old), r.slug)
        }
      }
    }
    if (!previous) {
      instance.prepare('INSERT INTO profile(id,fields) VALUES(1,?)').run(JSON.stringify(profile))
      for (const r of rooms)
        instance
          .prepare('INSERT INTO rooms(slug,fields,visible) VALUES(?,?,1)')
          .run(r.slug, JSON.stringify(r))
      for (const e of seed) writeEntry(e)
    }
  })
  return instance
}
export function transaction(action: () => void) {
  const conn = db()
  conn.exec('BEGIN IMMEDIATE')
  try {
    action()
    conn.exec('COMMIT')
  } catch (err) {
    conn.exec('ROLLBACK')
    throw err
  }
}
export function writeEntry(e: Entry) {
  const conn = db()
  conn
    .prepare(
      'INSERT INTO entries(id,room,slug,position,published,fields) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET room=excluded.room,slug=excluded.slug,position=excluded.position,published=excluded.published,fields=excluded.fields,updated=CURRENT_TIMESTAMP'
    )
    .run(e.id, e.room, e.slug, e.position, +e.published, JSON.stringify(e))
  conn.prepare('DELETE FROM attachments WHERE entry=?').run(e.id)
  for (const id of e.media) conn.prepare('INSERT INTO attachments VALUES(?,?)').run(e.id, id)
}
export function readProfile(): Profile {
  const p: Profile = JSON.parse(String(db().prepare('SELECT fields FROM profile').get()!.fields))   ;return {     ...p,     email: 'panwarlittle2005@gmail.com',     linkedin: 'https://www.linkedin.com/in/little-panwar',     welcome: (p.welcome || '').replace(/techrisk/gi, 'tech risk'),   }
}
export function content(owner = false): Content {
  const conn = db()
  return {
    profile: readProfile(),
    rooms: conn
      .prepare('SELECT fields FROM rooms' + (owner ? '' : ' WHERE visible=1'))
      .all()
      .map((r) => JSON.parse(String(r.fields)))
      .sort((a, b) => roomKeys.indexOf(a.slug) - roomKeys.indexOf(b.slug)),
    entries: conn
      .prepare(
        'SELECT fields,updated FROM ' +
          (owner ? 'entries' : 'public_entries') +
          ' ORDER BY position,updated,id'
      )
      .all()
      .map((r) => ({ ...JSON.parse(String(r.fields)), updated: r.updated })),
  }
}
export function fileAllowed(id: string) {
  const p = readProfile()
  return (
    p.photo === id ||
    p.aboutPhoto === id ||
    p.cv === id ||
    !!db()
      .prepare('SELECT 1 FROM attachments a JOIN public_entries e ON e.id=a.entry WHERE a.media=?')
      .get(id)
  )
}
export function overview() {
  const conn = db()
  return {
    ...content(true),
    media: conn.prepare('SELECT id,name,mime,created FROM media ORDER BY created DESC').all(),
    messages: conn.prepare('SELECT * FROM enquiries ORDER BY created DESC').all(),
    stats: conn
      .prepare(
        'SELECT event,subject,device,count(*) as total,round(avg(value)) as mean FROM events GROUP BY event,subject,device ORDER BY total DESC'
      )
      .all(),
  }
}
