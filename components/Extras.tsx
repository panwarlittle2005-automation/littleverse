import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowRight, X, Globe, Search } from 'lucide-react'
import { roomKeys, type Content, type Entry, type Room, type Place, plain } from '@/lib/model'
import { type Settings } from '@/lib/world'
import { CV, Detail } from './Identity'
export const num = (i: number) => String(i + 1).padStart(2, '0')
export function Clock({ location }: { location: string }) {
  const [time, set] = useState('')
  useEffect(() => {
    const f = Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    const update = () => set(f.format(new Date()))
    update()
    const i = setInterval(update, 1000)
    return () => clearInterval(i)
  }, [])
  return (
    <div className="clock">
      <Globe size={17} strokeWidth={1.45} />
      {location}
      <span>{time}</span>
    </div>
  )
}
export function Modal({
  children,
  close,
  title,
  wide,
}: {
  children: React.ReactNode
  close: () => void
  title: string
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  useEffect(() => {
    ref.current?.scrollTo(0, 0)
  }, [title])
  return (
    <dialog
      ref={ref}
      className={wide ? 'wide' : ''}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialogContent">
        <div className="dialogTop">
          <div className="micro">{title}</div>
          <button onClick={close} className="circle" aria-label="Close">
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Preferences({
  s,
  set,
  prefs,
}: {
  s: Settings
  set: (o: Partial<Settings>) => void
  prefs: boolean
}) {
  return (
    <>
      <h2>Settings</h2>
      <div className="prefs">
        <label>
          Graphics
          <select
            value={s.quality}
            onChange={(e) => set({ quality: e.target.value as Settings['quality'] })}
          >
            {['Low', 'Medium', 'High'].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <label>
          Camera sensitivity{' '}
          <input
            type="range"
            min=".3"
            max="2.5"
            step=".1"
            value={s.sensitivity}
            onChange={(e) => set({ sensitivity: +e.target.value })}
          />
        </label>
        {(
          [
            ['reduced', 'Reduce motion'],
            ['intro', 'Play intro on next visit'],
            ['audio', 'Ambient sound'],
            ...(prefs ? [['analytics', 'Share anonymous statistics']] : []),
          ] as [keyof Settings, string][]
        ).map(([k, l]) => (
          <label key={k}>
            {l}
            <input type="checkbox" checked={!!s[k]} onChange={(e) => set({ [k]: e.target.checked })} />
          </label>
        ))}
      </div>
      <p>
        <a href="/privacy">Privacy notice ↗</a>
      </p>
      <h3>Exploration controls</h3>
      <p>
        Drag to look around. Walk with WASD, arrow keys or the touch joystick. Select a point on the
        floor to move. Tap an exhibit or press E nearby to inspect it. Press M for the map and Escape to
        release the camera or dismiss a panel.
      </p>
    </>
  )
}
export function MapPanel({
  data,
  place,
  go,
  visited,
  tour,
}: {
  data: Content
  place?: Place
  go: (r: Place) => void
  visited: string[]
  tour: () => void
}) {
  const halls = data.rooms
  return (
    <>
      <h2>World map</h2>
      <div className="mapgrid">
        <div>
          <div className="diagram">
            <div className="orbit" />
            <div className="orbit small" />
            {halls.map((r) => {
              const i = roomKeys.indexOf(r.slug)
              return (
                <div className="spoke" style={{ transform: 'rotate(' + i * 45 + 'deg)' }} key={r.slug}>
                  <button
                    aria-label={r.name}
                    onClick={() => go(r.slug)}
                    title={r.name}
                    className={r.slug === place ? 'chosen' : visited.includes(r.slug) ? 'visited' : ''}
                    style={{ transform: 'rotate(' + -i * 45 + 'deg)' }}
                  >
                    {num(i)}
                  </button>
                </div>
              )
            })}
            <button
              aria-label="Central Atrium"
              className={'hub ' + (place === 'universe' ? 'chosen' : '')}
              onClick={() => go('universe')}
            >
              00
            </button>
          </div>
          <div className="micro center">
            {halls.filter((r) => visited.includes(r.slug)).length} / {halls.length} rooms visited
          </div>
        </div>
        <div>
          {[{ slug: 'universe' as const, name: 'Central Atrium' }, ...halls].map((r) => (
            <button
              key={r.slug}
              className={'linkRow ' + (place === r.slug ? 'selected' : '')}
              onClick={() => go(r.slug)}
            >
              <span>{num(roomKeys.indexOf(r.slug as Room))}</span>
              {r.name}
              <ArrowUpRight size={16} />
            </button>
          ))}
        </div>
      </div>
      <button className="pill primary" onClick={tour}>
        Start guided tour <ArrowRight size={17} />
      </button>
    </>
  )
}
export function Guide({ data }: { data: Content }) {
  const [q, set] = useState(''),
    [entry, select] = useState<Entry>()
  const p = data.profile
  const prompts = [
    'Who is ' + p.name + '?',
    'Which certifications are planned?',
    'Show me Workspace CRM',
    'What leadership experience does Little have?',
    'How can I get in touch?',
  ]
  const words =
    q
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter(
        (a) =>
          ![
            'little',
            'panwar',
            'with',
            'what',
            'how',
            'does',
            'are',
            'which',
            'the',
            'has',
            'you',
            'can',
            'show',
            'about',
            'have',
            'his',
            'for',
          ].includes(a) && a.length > 2
      )
      .map((w) => w.replace(/s$/, '')) ?? []
  const hits = data.entries
    .map((e) => ({
      e,
      score: words.reduce(
        (sum, w) =>
          sum +
          [e.title, e.room, e.kind, e.status, e.tags, e.summary, e.body].reduce(
            (v, t, i) => v + (t.toLowerCase().includes(w) ? (i === 0 ? 5 : i < 4 ? 3 : 1) : 0),
            0
          ),
        0
      ),
    }))
    .filter((o) => o.score)
    .sort((a, b) => b.score - a.score)
  const identity = /who|about|career|role|interest|profile|little panwar/i.test(q)
  return (
    <>
      <h2>LittleVerse guide</h2>
      <p>Search the public profile and exhibits.</p>
      <label className="query">
        <Search size={18} />
        <input
          aria-label="Ask the guide"
          value={q}
          placeholder="Ask about Little’s work…"
          onChange={(e) => {
            set(e.target.value)
            select(undefined)
          }}
        />
      </label>
      {!q ? (
        prompts.map((t) => (
          <button className="linkRow" key={t} onClick={() => set(t)}>
            {t}
            <ArrowRight size={16} />
          </button>
        ))
      ) : entry ? (
        <>
          <button className="textlink" onClick={() => select(undefined)}>
            ← Results
          </button>
          <Detail entry={entry} />
        </>
      ) : (
        <>
          {identity && (
            <p>
              {p.summary} {p.availability}
            </p>
          )}
          {/certif|qualification|credential/i.test(q) && (
            <p>
              Completed credentials published here:{' '}
              {data.entries.filter((e) => e.kind === 'Certification' && e.status === 'Completed').length}
              . Check each entry for its current status.
            </p>
          )}
          {/cv|resume/i.test(q) && <CV />}
          {/contact|email|touch|meeting/i.test(q) && data.rooms.some((r) => r.slug === 'contact') && (
            <a className="pill glass" href="/profile#contact">
              Send an enquiry <ArrowRight size={16} />
            </a>
          )}
          {hits.slice(0, 15).map(({ e }) => (
            <button key={e.id} className="result" onClick={() => select(e)}>
              <b>
                {e.title} {e.status ? '· ' + e.status : ''}
              </b>
              <p>{plain(e.summary)}</p>
            </button>
          ))}
          {!hits.length && !identity && !/cv|resume|contact|email|touch|meeting/i.test(q) && (
            <p>No matching public information. Try “risk”, “education” or “CRM”.</p>
          )}
        </>
      )}
    </>
  )
}
