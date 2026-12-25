'use client'
import { useEffect, useState, useRef, type FormEvent } from 'react'
import { LogOut, Plus, Upload, ArrowRight, Trash2, PencilLine, ExternalLink } from 'lucide-react'
import {
  blank,
  fileUrl,
  groupNames,
  address,
  categories,
  type Content,
  type Entry,
  type Profile,
  type Room,
  type Hall,
} from '@/lib/model'
import { post } from '@/components/api'
import { Detail } from '@/components/Identity'
import { Modal } from '@/components/Extras'
import './admin.css'
type Asset = { id: string; mime: string; name: string; created: string }
type Backend = Content & {
  media: Asset[]
  messages: {
    id: string
    name: string
    email: string
    created: string
    message: string
    topic: string
  }[]
  stats: { event: string; subject: string; device: string; total: number; mean: number }[]
}
type Save = (path: string, body: unknown) => Promise<boolean>
const labels: Partial<Record<keyof Profile, string>> = {
  name: 'Full name',
  cv: 'CV',
  site: 'Site name',
  tagline: 'Disciplines (separate with ·)',
  linkedin: 'LinkedIn URL',
  github: 'GitHub URL',
  email: 'Public email',
  welcome: 'Homepage introduction',
  headline: 'Professional headline',
}
function Field({
  label,
  value,
  change,
  area = false,
  required = false,
}: {
  label: string
  value: string
  change: (s: string) => void
  area?: boolean
  required?: boolean
}) {
  const props = {
    required,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(e.target.value),
  }
  return (
    <label>
      {label}
      {area ? <textarea {...props} /> : <input {...props} />}
    </label>
  )
}
function Person({ data, save }: { data: Backend; save: Save }) {
  const [p, set] = useState(data.profile)
  return (
    <form
      className="fields"
      onSubmit={(e) => {
        e.preventDefault()
        void save('profile', p)
      }}
    >
      <p>
        Saved edits appear immediately. Only add contact details and a photograph you want to make
        public.
      </p>
      {(
        [
          'name',
          'headline',
          'location',
          'summary',
          'availability',
          'site',
          'tagline',
          'welcome',
          'email',
          'linkedin',
          'github',
        ] as const
      ).map((k) => (
        <Field
          key={k}
          value={p[k]}
          label={labels[k] || k}
          change={(v) => set({ ...p, [k]: v })}
          area={['summary', 'availability'].includes(k)}
        />
      ))}
      {(['photo', 'aboutPhoto', 'cv'] as const).map((k) => (
        <label key={k}>
          {k === 'photo' ? 'Homepage portrait' : k === 'aboutPhoto' ? 'About portrait' : 'CV document'}
          <select value={p[k]} onChange={(e) => set({ ...p, [k]: e.target.value })}>
            <option value="">
              {k === 'cv' ? 'Generate automatically from profile' : 'No photograph'}
            </option>
            {data.media
              .filter((m) => m.id.endsWith(k === 'cv' ? '.pdf' : '.webp'))
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
          </select>
        </label>
      ))}
      <small>Add images and PDFs in the Media library first.</small>
      <label className="check">
        <input
          type="checkbox"
          checked={p.analytics}
          onChange={(e) => set({ ...p, analytics: e.target.checked })}
        />
        Allow opt-in visitor analytics
      </label>
      <button className="pill primary">Save profile</button>
    </form>
  )
}
function ExhibitForm({
  entry,
  data,
  save,
  close,
}: {
  entry: Entry
  data: Backend
  save: Save
  close: () => void
}) {
  const [e, set] = useState<Entry>(entry),
    [preview, see] = useState(false)
  const editor = useRef<HTMLTextAreaElement>(null)
  const patch = (o: Partial<Entry>) => set((e) => ({ ...e, ...o }))
  const field = (k: keyof Entry, label: string) => (
    <Field
      label={label}
      required={['title', 'summary', 'slug'].includes(k)}
      value={String(e[k])}
      area={k === 'summary'}
      change={(v) => {
        const slug = (s: string) =>
          s
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
        patch({
          [k]: v,
          ...(k === 'title' && !e.id && e.slug === slug(e.title) ? { slug: slug(v) } : {}),
        })
      }}
    />
  )
  function format(before: string, after: string) {
    const a = editor.current!,
      start = a.selectionStart,
      end = a.selectionEnd
    const text = e.body.slice(start, end) || 'Text'
    patch({ body: e.body.slice(0, start) + before + text + after + e.body.slice(end) })
    requestAnimationFrame(() => {
      a.focus()
      a.setSelectionRange(start + before.length, start + before.length + text.length)
    })
  }
  return (
    <>
      <div className="row">
        <button onClick={close} className="textlink">
          ← Entries
        </button>
        <button type="button" className="pill glass" onClick={() => see(true)}>
          Preview
        </button>
        {e.id && e.published && (
          <a className="textlink" href={address(entry)} target="_blank" rel="noreferrer">
            Live page <ExternalLink size={15} />
          </a>
        )}
      </div>
      <form
        className="fields"
        onSubmit={async (ev) => {
          ev.preventDefault()
          if (await save('save', e)) close()
        }}
      >
        <div className="split">
          <label>
            Section
            <select value={e.room} onChange={(a) => patch({ room: a.target.value as Room })}>
              {data.rooms.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Content type
            <select
              value={e.kind}
              onChange={(a) =>
                patch({
                  kind: a.target.value,
                  ...(a.target.value === 'Certification' ? { status: 'Planned' } : {}),
                })
              }
            >
              {groupNames.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        </div>
        {field('title', 'Title')}
        {field('slug', 'URL slug')}
        {field('summary', 'Summary')}
        <div>
          <div className="tools">
            {[
              ['Bold', '**', '**'],
              ['Italic', '*', '*'],
              ['Heading', '\n## ', '\n'],
              ['List', '\n- ', '\n'],
            ].map(([title, a, b]) => (
              <button key={title} type="button" onClick={() => format(a, b)}>
                {title}
              </button>
            ))}
          </div>
          <label>
            Details · Markdown
            <textarea
              rows={9}
              ref={editor}
              value={e.body}
              onChange={(a) => patch({ body: a.target.value })}
            />
          </label>
        </div>
        <div className="split">
          {field('organisation', 'Organisation or issuer')}
          {field('date', 'Date or target')}
        </div>
        {e.kind === 'Certification' ? (
          <>
            <label>
              Credential status
              <select required value={e.status} onChange={(a) => patch({ status: a.target.value })}>
                {['Planned', 'In progress', 'Completed', 'Expired'].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {field('expiry', 'Expiry date')}
            {field('credential', 'Credential ID')}
          </>
        ) : (
          field('status', 'Status')
        )}
        {field('tags', 'Skills or categories (comma separated)')}
        {e.kind === 'Project' && (
          <div className="tools">
            {categories.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() =>
                  patch({
                    tags: Array.from(
                      new Set([
                        ...e.tags
                          .split(',')
                          .map((x) => x.trim())
                          .filter(Boolean),
                        t,
                      ])
                    ).join(', '),
                  })
                }
              >
                {t}
              </button>
            ))}
          </div>
        )}
        <label>
          Interactive example
          <select value={e.demo} onChange={(a) => patch({ demo: a.target.value as Entry['demo'] })}>
            <option value="">None</option>
            <option value="crm">CRM handoff</option>
            <option value="risk">Risk matrix</option>
          </select>
        </label>
        <fieldset>
          <legend>Links and evidence</legend>
          {e.links.map((l, i) => (
            <div key={i} className="split">
              <Field
                label="Link label"
                value={l.name}
                change={(v) =>
                  patch({ links: e.links.map((u, j) => (j === i ? { ...u, name: v } : u)) })
                }
              />
              <Field
                label="HTTPS address"
                value={l.url}
                change={(v) => patch({ links: e.links.map((u, j) => (j === i ? { ...u, url: v } : u)) })}
              />
              <button type="button" onClick={() => patch({ links: e.links.filter((_, j) => i !== j) })}>
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            className="textlink"
            onClick={() => patch({ links: [...e.links, { name: '', url: '' }] })}
          >
            Add link
          </button>
        </fieldset>
        <fieldset>
          <legend>Attachments</legend>
          {data.media.length === 0 && <small>Upload documents or images in the Media library.</small>}
          {data.media.map((m) => (
            <label className="check" key={m.id}>
              <input
                type="checkbox"
                checked={e.media.includes(m.id)}
                onChange={(a) =>
                  patch({
                    media: a.target.checked ? [...e.media, m.id] : e.media.filter((id) => m.id !== id),
                  })
                }
              />
              {m.name}
            </label>
          ))}
        </fieldset>
        <label>
          Display order · lowest first
          <input
            type="number"
            value={e.position}
            onChange={(a) => patch({ position: +a.target.value })}
          />
        </label>
        <label className="check">
          <input
            type="checkbox"
            checked={e.published}
            onChange={(a) => patch({ published: a.target.checked })}
          />
          Published
        </label>
        <button className="pill primary">{e.published ? 'Save and publish' : 'Save draft'}</button>
      </form>
      {preview && (
        <Modal title="Draft preview" close={() => see(false)}>
          <Detail entry={e} direct />
        </Modal>
      )}
    </>
  )
}
function RoomSettings({ r, save }: { r: Hall; save: Save }) {
  const [room, set] = useState(r)
  return (
    <form
      className="fields block"
      onSubmit={(e) => {
        e.preventDefault()
        void save('room', room)
      }}
    >
      <div className="micro">/{r.slug}</div>
      <Field label="Section name" value={room.name} change={(name) => set({ ...room, name })} />
      <Field label="Introduction" value={room.intro} area change={(intro) => set({ ...room, intro })} />
      <label>
        Accent colour
        <input
          type="color"
          value={room.accent}
          onChange={(e) => set({ ...room, accent: e.target.value })}
        />
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={room.visible}
          onChange={(e) => set({ ...room, visible: e.target.checked })}
        />
        Show section and published entries
      </label>
      <button className="pill glass">Save section</button>
    </form>
  )
}
export default function Admin() {
  const [data, set] = useState<Backend | null>(),
    [msg, say] = useState(''),
    [busy, wait] = useState(false)
  const [tab, switchTab] = useState('Entries'),
    [edit, change] = useState<Entry>(),
    [query, search] = useState(''),
    [filter, by] = useState(''),
    [state, status] = useState('')
  async function refresh() {
    const res = await fetch('/api/admin', { cache: 'no-store' })
    if (res.status === 401) {
      set(null)
      return
    }
    if (!res.ok) throw Error('Unable to retrieve the dashboard.')
    set(await res.json())
  }
  useEffect(() => {
    refresh().catch((err) => say(err.message))
  }, [])
  async function save(path: string, body: unknown) {
    say('')
    wait(true)
    try {
      await post(path, body)
      await refresh()
      if (path !== 'login') say('Saved')
      return true
    } catch (err) {
      say((err as Error).message)
      return false
    } finally {
      wait(false)
    }
  }
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    await save('login', Object.fromEntries(new FormData(e.currentTarget)))
  }
  async function upload(files: FileList | null) {
    if (!files) return
    wait(true)
    try {
      for (const file of Array.from(files)) {
        if (file.size > 8388608) throw Error('Maximum file size is 8 MB.')
        const response = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'x-lv': '1', 'x-name': encodeURIComponent(file.name) },
          body: file,
        })
        if (!response.ok) throw Error((await response.json()).error)
      }
      say('Upload complete')
    } catch (err) {
      say((err as Error).message)
    } finally {
      wait(false)
      await refresh()
    }
  }
  function remove(type: string, id: string) {
    if (window.confirm('Permanently delete this ' + type + '?')) void save('delete', { type, id })
  }
  const note = msg ? (
    <div role="status" className="notice" onClick={() => say('')}>
      {msg} &nbsp; ×
    </div>
  ) : null
  if (!data)
    return (
      <main className="admin sign">
        <form className="fields" onSubmit={login}>
          <a className="micro" href="/">
            ← LittleVerse
          </a>
          <h2>Owner sign in</h2>
          <label>
            Password
            <input type="password" required name="password" autoComplete="current-password" />
          </label>
          <button disabled={busy || (data === undefined && !msg)} className="pill primary">
            Sign in <ArrowRight size={18} />
          </button>
          {note}
        </form>
      </main>
    )
  const filtered = data.entries.filter(
    (e) =>
      (!filter || e.room === filter) &&
      (!state || e.published === (state === 'Published')) &&
      [e.title, e.kind, e.summary, e.tags].join(' ').toLowerCase().includes(query.toLowerCase())
  )
  return (
    <main className="admin">
      {note}
      <header>
        <a href="/" className="micro">
          {data.profile.site} ↗
        </a>
        <button
          onClick={async () => {
            await post('logout')
            location.reload()
          }}
        >
          Sign out <LogOut size={16} />
        </button>
      </header>
      <nav>
        {['Entries', 'Profile', 'Sections', 'Media library', 'Inbox', 'Analytics'].map((t) => (
          <button
            key={t}
            aria-current={tab === t}
            onClick={() => {
              change(undefined)
              switchTab(t)
              say('')
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      <h2>{edit ? (edit.id ? 'Edit entry' : 'New entry') : tab}</h2>
      {tab === 'Entries' ? (
        edit ? (
          <ExhibitForm
            entry={edit}
            data={data}
            save={save}
            close={() => {
              change(undefined)
              window.scrollTo(0, 0)
            }}
          />
        ) : (
          <>
            <div className="toolbar">
              <input
                placeholder="Search entries"
                aria-label="Search entries"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <select aria-label="Section filter" value={filter} onChange={(e) => by(e.target.value)}>
                <option value="">All sections</option>
                {data.rooms.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Publication filter"
                value={state}
                onChange={(e) => status(e.target.value)}
              >
                <option value="">All statuses</option>
                <option>Published</option>
                <option>Draft</option>
              </select>
              <button
                className="pill primary"
                onClick={() =>
                  change({
                    ...blank,
                    room: (filter as Room) || 'projects',
                    position: (data.entries.at(-1)?.position || 0) + 10,
                  })
                }
              >
                <Plus size={17} />
                New entry
              </button>
            </div>
            {filtered.map((e) => (
              <div className="adminRow" key={e.id}>
                <div>
                  <div className="micro">
                    {e.position} · {e.room} / {e.kind} · {e.published ? 'Published' : 'Draft'}
                  </div>
                  <h3>{e.title}</h3>
                </div>
                <button
                  aria-label={'Edit ' + e.title}
                  onClick={() => {
                    change(e)
                    window.scrollTo(0, 0)
                  }}
                >
                  <PencilLine size={19} />
                </button>
                <button aria-label={'Delete ' + e.title} onClick={() => remove('entry', e.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            {!filtered.length && <p>No entries match these filters.</p>}
          </>
        )
      ) : null}
      {tab === 'Profile' && <Person data={data} save={save} />}
      {tab === 'Sections' && data.rooms.map((r) => <RoomSettings key={r.slug} r={r} save={save} />)}
      {tab === 'Media library' && (
        <>
          <label
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              void upload(e.dataTransfer.files)
            }}
          >
            <Upload />
            Drop images or PDFs here · up to 8 MB each
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,application/pdf"
              multiple
              disabled={busy}
              onChange={(e) => void upload(e.target.files)}
            />
          </label>
          {data.media.map((m) => (
            <div className="adminRow" key={m.id}>
              {m.mime.startsWith('image') && <img src={fileUrl(m.id)} alt="" />}
              <a href={fileUrl(m.id)}>{m.name} ↗</a>
              <button aria-label="Delete file" onClick={() => remove('file', m.id)}>
                <Trash2 />
              </button>
            </div>
          ))}
        </>
      )}
      {tab === 'Inbox' && (
        <>
          {!data.messages.length && <p>No enquiries yet.</p>}
          {data.messages.map((m) => (
            <div className="block" key={m.id}>
              <span className="micro">
                {m.created} UTC · {m.topic}
              </span>
              <h3>{m.name}</h3>
              <a href={'mailto:' + m.email}>{m.email}</a>
              <p>{m.message}</p>
              <button onClick={() => remove('message', m.id)}>Delete enquiry</button>
            </div>
          ))}
        </>
      )}
      {tab === 'Analytics' && (
        <>
          <p>
            {data.messages.length} saved enquiries. Usage counts below include only visitors who opt in.
            Visit totals count page loads. Duration is the average time until leaving a page.
          </p>
          {data.stats.map((o, i) => (
            <div className="adminRow" key={i}>
              <b>
                {o.event} {o.subject}
              </b>
              <small>{o.device}</small>
              <span>{o.event === 'Duration' ? o.mean + ' seconds' : o.total}</span>
            </div>
          ))}
          {!data.stats.length && <p>No usage events recorded.</p>}
        </>
      )}
    </main>
  )
}
