import { ArrowUpRight, Download, Check, ArrowRight, ExternalLink, Mail, RotateCcw } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import Markdown from 'react-markdown'
import {
  type Content,
  type Profile,
  type Entry,
  type Room,
  getEntries,
  address,
  fileUrl,
} from '@/lib/model'
import { post, track } from './api'
export function CV() {
  return (
    <a className="pill primary" href="/api/cv" onClick={() => track('CV')}>
      Download CV <Download size={17} />
    </a>
  )
}
function Social({ p }: { p: Profile }) {
  return (
    <div className="row">
      {p.linkedin && <a href={p.linkedin}>LinkedIn ↗</a>}
      {p.github && <a href={p.github}>GitHub ↗</a>}
      {p.email && <a href={'mailto:' + p.email}>{p.email}</a>}
    </div>
  )
}
function Risk() {
  const [impact, setI] = useState(4),
    [chance, setC] = useState(3)
  const v = impact * chance,
    band = v < 5 ? 'Low' : v < 12 ? 'Moderate' : 'High'
  return (
    <div className="demo">
      <span className="micro">Fictional scenario · Risk assessment</span>
      <h3>Missed customer follow-up</h3>
      <p>
        A small team relies on a shared inbox. Choose likelihood and impact to assess a missed handoff.
      </p>
      {['Likelihood', 'Impact'].map((l, i) => (
        <label key={l}>
          {l} · {i ? impact : chance} / 5
          <input
            type="range"
            min={1}
            max={5}
            value={i ? impact : chance}
            onChange={(e) => (i ? setI : setC)(+e.target.value)}
          />
        </label>
      ))}
      <div className="matrix">
        {Array.from({ length: 25 }, (_, i) => {
          const a = 5 - Math.floor(i / 5),
            b = (i % 5) + 1,
            z = a * b
          return (
            <button
              key={i}
              aria-label={'Likelihood ' + b + ', impact ' + a}
              aria-pressed={a === impact && b === chance}
              style={{ background: z < 5 ? '#175951' : z < 12 ? '#705829' : '#883e49' }}
              onClick={() => {
                setI(a)
                setC(b)
              }}
            >
              {z}
            </button>
          )
        })}
      </div>
      <h3>
        {band} risk · {v} / 25
      </h3>
      <p>
        {v >= 12
          ? 'Assign an owner and introduce overdue alerts before accepting this risk.'
          : v >= 5
            ? 'Review the follow-up list weekly and agree a response target.'
            : 'Monitor missed responses and review after the next process change.'}
      </p>
    </div>
  )
}
function Workflow() {
  const [step, set] = useState(0),
    [owner, assign] = useState('Sam'),
    [tag, category] = useState('Support')
  const stages = ['Capture', 'Review', 'Assign', 'Follow up']
  return (
    <div className="demo">
      <span className="micro">Interactive demo · Fictional data</span>
      <h3>Workspace CRM</h3>
      <div className="progress">
        {stages.map((s, i) => (
          <button key={s} disabled={step < i} aria-current={step === i} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
      <div key={step} className="flow">
        <b>Alex Morgan · Enquiry 014</b>
        <p>“Can you call tomorrow to discuss a team plan for 12 people?”</p>
        {step === 0 ? (
          <p>New web enquiry. The form captured a name, a message and a callback request.</p>
        ) : step === 1 ? (
          <label>
            Review the suggested category
            <select value={tag} onChange={(e) => category(e.target.value)}>
              <option>Support</option>
              <option>Sales</option>
              <option>General</option>
            </select>
            <small>A plan enquiry could belong with Sales. Choose the team before routing.</small>
          </label>
        ) : step === 2 ? (
          <label>
            {tag} · Assign a record owner
            <select value={owner} onChange={(e) => assign(e.target.value)}>
              <option>Sam</option>
              <option>Riya</option>
              <option>Max</option>
            </select>
          </label>
        ) : (
          <p className="success">
            <Check size={16} /> Callback scheduled for tomorrow. {owner} owns the {tag.toLowerCase()}{' '}
            enquiry. This simulation sends no messages.
          </p>
        )}
      </div>
      <button
        className="pill primary"
        onClick={() => {
          if (step === 3) {
            assign('Sam')
            category('Support')
          }
          set((step + 1) % 4)
        }}
      >
        {['Classify enquiry', 'Confirm category', 'Create callback', 'Run again'][step]}{' '}
        {step === 3 ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
      </button>
    </div>
  )
}
export function Detail({ entry: e, direct = false }: { entry: Entry; direct?: boolean }) {
  return (
    <article className="detail">
      <div className="micro">
        {e.kind}
        {e.status ? '   /   ' + e.status : ''}
      </div>
      <h2>{e.title}</h2>
      <b>{[e.organisation, e.date].filter(Boolean).join('  ·  ')}</b>
      <p className="lead">{e.summary}</p>
      {e.credential && <p>Credential ID {e.credential}</p>}
      {e.expiry && <p>Expires {e.expiry}</p>}
      {e.media
        .filter((m) => m.endsWith('.webp'))
        .map((m, i) => (
          <img key={m} src={fileUrl(m)} alt={e.title + ' — ' + (i + 1)} />
        ))}
      <Markdown
        allowedElements={[
          'p',
          'ul',
          'li',
          'ol',
          'em',
          'strong',
          'blockquote',
          'h3',
          'h2',
          'hr',
          'code',
          'br',
          'a',
        ]}
        components={{
          a: ({ href, children }) =>
            href?.startsWith('https://') ? <a href={href}>{children}</a> : <span>{children}</span>,
        }}
      >
        {e.body}
      </Markdown>
      {e.demo === 'crm' ? <Workflow /> : e.demo === 'risk' ? <Risk /> : null}
      {e.tags && (
        <div className="tags">
          {e.tags.split(',').map((t, i) => (
            <span key={i}>{t.trim()}</span>
          ))}
        </div>
      )}
      <div className="row">
        {e.links.map((l) => (
          <a key={l.url} href={l.url}>
            {l.name} <ExternalLink size={15} />
          </a>
        ))}
        {e.media
          .filter((m) => m.endsWith('.pdf'))
          .map((m, i) => (
            <a key={m} href={fileUrl(m)}>
              Document {i + 1} <Download size={15} />
            </a>
          ))}
      </div>
      {!direct && (
        <a className="textlink" href={address(e)}>
          Open full page <ArrowUpRight size={16} />
        </a>
      )}
    </article>
  )
}
export function Contact({ p }: { p: Profile }) {
  const [state, set] = useState(''),
    [busy, sending] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    sending(true)
    try {
      await post('contact', Object.fromEntries(new FormData(e.currentTarget)))
      set('ok')
    } catch (err) {
      set((err as Error).message)
    } finally {
      sending(false)
    }
  }
  return (
    <>
      <p>{p.availability}</p>
      <Social p={p} />
      {state === 'ok' ? (
        <div className="demo" role="status">
          <h3>Thank you</h3>
          <p>Your enquiry has been saved for {p.name}.</p>
          <button className="textlink" onClick={() => set('')}>
            Send another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="fields">
          <label>
            Full name
            <input name="name" required autoComplete="name" maxLength={90} />
          </label>
          <label>
            Email
            <input type="email" name="email" required autoComplete="email" maxLength={254} />
          </label>
          <label className="trap" aria-hidden>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <label>
            Enquiry
            <select name="topic">
              <option>Opportunity</option>
              <option>Meeting</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            Message
            <textarea
              name="message"
              placeholder="Include a few suitable times for a meeting."
              required
              minLength={10}
              maxLength={3500}
            />
          </label>
          <small>
            Your details will be stored to answer this enquiry. <a href="/privacy">Privacy notice</a>
          </small>
          <button className="pill primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send enquiry'} <Mail size={16} />
          </button>
          {state && <p role="alert">{state}</p>}
        </form>
      )}
    </>
  )
}
export function Collection({
  room,
  data,
  inspect,
}: {
  room: Room
  data: Content
  inspect?: (e: Entry) => void
}) {
  const p = data.profile,
    r = data.rooms.find((r) => r.slug === room)!
  if (!r) return null
  return (
    <section className="collection" id={room}>
      <span className="micro">{room === 'about' ? p.name : room === 'contact' ? 'Contact' : room}</span>
      <h2>{r.name}</h2>
      <p>{r.intro}</p>
      {room === 'about' && (
        <>
          <div className="row">
            {p.photo && <img className="portrait" src={fileUrl(p.photo)} alt={p.name} />}
            <CV />
          </div>
          <p>{p.summary}</p>
        </>
      )}
      {room === 'contact' && <Contact p={p} />}
      {getEntries(data, room).map((e) => (
        <a
          key={e.id}
          className="record"
          href={address(e)}
          onClick={
            inspect
              ? (ev) => {
                  ev.preventDefault()
                  inspect(e)
                }
              : undefined
          }
        >
          <span className="micro">{[e.status || e.kind, e.date].filter(Boolean).join('  /  ')}</span>
          <h3>{e.title}</h3>
          <ArrowUpRight size={21} />
          {e.organisation && <b>{e.organisation}</b>}
          <p>{e.summary}</p>
        </a>
      ))}
    </section>
  )
}
export function ProfileView({
  data,
  entry,
  section,
  privacy,
  settings,
}: {
  data: Content
  entry?: Entry
  section?: Room
  privacy: boolean
  settings: () => void
}) {
  const p = data.profile
  const order: Room[] = [
    'about',
    'journey',
    'projects',
    'skills',
    'certifications',
    'grc',
    'innovation',
    'contact',
  ]
  const rooms = order.map((k) => data.rooms.find((r) => r.slug === k)).filter((r) => !!r)
  return (
    <main className="paper">
      {privacy || entry || section ? (
        <div className="single">
          <a className="textlink" href={'/profile' + (entry ? '#' + entry.room : '')}>
            ← Professional profile
          </a>
          {privacy ? (
            <article>
              <h1>Privacy</h1>
              <p>
                This portfolio stores your name, email address, enquiry type and message when you submit
                the form. The owner can read these details in a private inbox to respond to you. Please
                avoid including sensitive information. To request access or deletion, send a message
                through the contact form.
              </p>
              <p>
                Navigation, sound, intro, motion and graphics preferences stay in this browser. An
                essential cookie keeps the owner signed in. Short-lived rate limits protect the forms
                from abuse.
              </p>
              <p>
                Optional usage statistics are off by default. If enabled, they count visits, rooms,
                project and credential views, CV requests, rendering failures and time spent by device
                class. They include no visitor identifiers. You can turn them off at any time.
              </p>
              <button className="pill glass" onClick={settings}>
                Privacy settings
              </button>
            </article>
          ) : entry ? (
            <Detail entry={entry} direct />
          ) : section ? (
            <Collection room={section} data={data} />
          ) : null}
        </div>
      ) : (
        <>
          <div className="profileLead">
            <div className="micro">{p.location} &nbsp; / &nbsp; Professional profile</div>
            {p.photo && <img src={fileUrl(p.photo)} className="portrait" alt={p.name} />}
            <h1>{p.name}</h1>
            <h3>{p.headline}</h3>
            <p>{p.summary}</p>
            <div className="row">
              <CV />
              {rooms.some((r) => r.slug === 'contact') && (
                <a className="pill glass" href="#contact">
                  Get in touch <ArrowRight size={16} />
                </a>
              )}
            </div>
          </div>
          <div className="profileGrid">
            <aside>
              {rooms.map((r, i) => (
                <a href={'#' + r.slug} key={r.slug}>
                  <span>0{i + 1}</span>
                  {r.name}
                </a>
              ))}
            </aside>
            <div>
              {rooms.map((r) => (
                <Collection key={r.slug} room={r.slug} data={data} />
              ))}
            </div>
          </div>
        </>
      )}
      <footer>
        <a href="/">© {p.name}</a>
        <a href="/privacy">Privacy</a>
        <a href="/universe">Enter universe ↗</a>
      </footer>
    </main>
  )
}
