import { useEffect, useRef, useState } from 'react'
import { ArrowRight, X, Globe, Search } from 'lucide-react'
import { type Content, type Entry, plain } from '@/lib/model'
import { CV, Detail } from './Identity'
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
      <h2>Search my portfolio</h2>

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
              I’ve published{' '}
              {data.entries.filter((e) => e.kind === 'Certification' && e.status === 'Completed').length}
              completed credentials. Each entry shows its current status.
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
