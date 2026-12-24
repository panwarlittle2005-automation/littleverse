import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { type Content, getEntries } from './model'
export async function cv(data: Content) {
  const doc = await PDFDocument.create(),
    p = data.profile
  doc.setTitle(p.name + ' | CV')
  const regular = await doc.embedFont(StandardFonts.Helvetica),
    bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const navy = rgb(0.06, 0.13, 0.2),
    blue = rgb(0.02, 0.32, 0.53)
  let page = doc.addPage([595, 842]),
    y = 792
  function write(t: string, sz = 10.5, b = false, color = navy, space = 5) {
    const font = b ? bold : regular
    const safe = Array.from(t)
      .map((ch) => (font.getCharacterSet().includes(ch.codePointAt(0)!) ? ch : ' '))
      .join('')
    let line = ''
    function draw() {
      if (y < 48) {
        page = doc.addPage([595, 842])
        y = 785
      }
      page.drawText(line, { x: 48, y, size: sz, font, color })
      y -= sz * 1.33
      line = ''
    }
    for (const part of safe.split(/\s+/)) {
      if (font.widthOfTextAtSize(line + part, sz) > 495) draw()
      line += part + ' '
    }
    if (line) draw()
    y -= space
  }
  write(p.name, 28, true)
  write([p.headline, p.location, p.email].filter(Boolean).join('   |   '), 11, true, blue, 9)
  if (p.linkedin || p.github) write([p.linkedin, p.github].join(' '))
  write(p.summary)
  write(p.availability, 10.5, false, navy, 9)
  function section(title: string) {
    y -= 7
    write(title.toUpperCase(), 11, true, blue, 5)
  }
  const all = [
    ...getEntries(data, 'about').filter((e) => e.kind === 'Education'),
    ...getEntries(data, 'journey').filter((e) =>
      ['Leadership', 'Experience', 'Research'].includes(e.kind)
    ),
  ]
  for (const [i, e] of all.entries()) {
    if (
      !i ||
      (e.kind === 'Leadership' && all[i - 1]?.kind !== 'Leadership') ||
      (e.kind === 'Experience' && all[i - 1]?.kind === 'Leadership')
    )
      section(e.kind)
    write([e.title, e.organisation, e.date].filter(Boolean).join('  /  '), 10.5, true, navy, 1)
    write(e.summary, 10, false, navy, 8)
  }
  const projs = getEntries(data, 'projects')
  if (projs.length) {
    section('Projects')
    for (const e of projs) write(e.title + (e.status ? ' (' + e.status + ')' : '') + ' — ' + e.summary)
  }
  const skills = getEntries(data, 'skills')
  if (skills.length) {
    section('Skills & learning')
    write(
      skills.map((e) => e.title + (e.status ? ' (' + e.status.toLowerCase() + ')' : '')).join('   ·   '),
      10
    )
  }
  const certs = getEntries(data, 'certifications').filter((e) => e.status === 'Completed')
  if (certs.length) {
    section('Certifications')
    write(certs.map((e) => e.title).join(', '))
  }
  return new Uint8Array(await doc.save())
}
