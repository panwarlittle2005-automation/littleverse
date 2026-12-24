'use client'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Settings2,
  Maximize,
  Minimize,
  Map as MapIcon,
  UserRound,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { type Content, type Room, type Place, type Entry, roomKeys } from '@/lib/model'
import { type Settings, type Engine, type Target } from '@/lib/world'
import { read, save, track } from './api'
import { Portal } from './Portal'
import { Detail, Collection, ProfileView, CV } from './Identity'
import { MapPanel, Preferences, Modal, Clock, Guide, num } from './Extras'
type Panel =
  | 'Menu'
  | 'World map'
  | 'Settings'
  | 'Guide'
  | 'Exhibits'
  | 'Exhibit'
  | 'Welcome'
  | '3D unavailable'
  | 'Controls'
const defaults: Settings = {
  quality: 'Medium',
  sensitivity: 1,
  reduced: false,
  intro: true,
  audio: false,
  analytics: false,
}
function Logo({ name }: { name: string }) {
  return (
    <a href="/" className="brand" aria-label={name + ' home'}>
      <svg width="46" height="34" viewBox="0 0 60 43" fill="currentColor">
        <path d="M1 2h8v30h18l4 8H1zM14 2h9l12.6 23.6L48.5 2h9.4L35.5 42z" />
      </svg>
      <span>{name}</span>
    </a>
  )
}
function Stick({ engine }: { engine: React.RefObject<Engine | null> }) {
  const handle = useRef<HTMLDivElement>(null)
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const rect = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - rect.x - rect.width / 2,
      y = e.clientY - rect.y - rect.height / 2
    const d = Math.max(34, Math.hypot(x, y))
    handle.current!.style.transform = 'translate(' + (x / d) * 30 + 'px,' + (y / d) * 30 + 'px)'
    engine.current?.walk(x / d, -y / d)
  }
  return (
    <div
      className="stick"
      aria-label="Touch movement"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        move(e)
      }}
      onPointerMove={move}
      onLostPointerCapture={() => {
        handle.current!.style.transform = ''
        engine.current?.walk(0, 0)
      }}
    >
      <div ref={handle} />
    </div>
  )
}
function Sound({ active }: { active: boolean }) {
  const context = useRef<AudioContext | null>(null)
  useEffect(() => {
    if (!active || !window.AudioContext) return
    const c = (context.current = new AudioContext())
    const volume = c.createGain()
    volume.gain.value = 0
    volume.gain.linearRampToValueAtTime(0.034, c.currentTime + 1.4)
    volume.connect(c.destination)
    for (const [i, n] of [73.42, 110, 146.83, 220.25, 293.66, 369.99].entries()) {
      const osc = c.createOscillator(),
        wave = c.createOscillator(),
        amp = c.createGain(),
        mod = c.createGain()
      osc.frequency.value = n
      wave.frequency.value = 0.045 + i * 0.019
      mod.gain.value = 0.17
      amp.gain.value = 0.32
      wave.connect(mod).connect(amp.gain)
      osc.connect(amp).connect(volume)
      wave.start()
      osc.start()
    }
    function resume() {
      if (c.state === 'suspended') void c.resume()
    }
    window.addEventListener('pointerdown', resume)
    return () => {
      window.removeEventListener('pointerdown', resume)
      void c.close()
    }
  }, [active])
  return null
}
export default function Shell({
  data,
  initial,
  entry,
}: {
  data: Content
  initial: string
  entry?: Entry
}) {
  const p = data.profile
  const conventional = !!entry || initial.startsWith('profile') || initial === 'privacy'
  const [place, setPlace] = useState<Place | undefined>(
    !conventional && initial ? (initial as Place) : undefined
  )
  const [panel, show] = useState<Panel>(),
    [detail, select] = useState<Entry>(),
    [section, view] = useState<Room>('about')
  const [ready, setReady] = useState(false),
    [loading, setLoading] = useState(false),
    [intro, setIntro] = useState(false),
    [welcome, greet] = useState(false)
  const [target, aim] = useState<Target>(),
    [s, configure] = useState<Settings>(defaults),
    [visited, stamp] = useState<string[]>([])
  const [tour, guide] = useState(false),
    [full, expand] = useState(false),
    [fsSupported, support] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null),
    engine = useRef<Engine | null>(null)
  const world = !!place && !conventional,
    home = !conventional && !place
  const rooms = data.rooms,
    route = rooms.find((r) => r.slug === place),
    list: Place[] = ['universe', ...rooms.map((r) => r.slug)],
    step = place ? list.indexOf(place) : 0
  function prefs(update: Partial<Settings>) {
    const value = { ...s, ...update }
    configure(value)
    save('settings', JSON.stringify(value))
    save('analytics', value.analytics ? 'yes' : 'no')
    engine.current?.configure(value)
  }
  useEffect(() => {
    let saved: Partial<Settings> = {}
    try {
      saved = JSON.parse(read('settings', '{}'))
      stamp(JSON.parse(read('visited', '[]')))
    } catch {}
    configure({
      ...defaults,
      quality: innerWidth < 760 ? 'Low' : 'Medium',
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      ...saved,
      analytics: p.analytics && read('analytics') === 'yes',
    })
    if (!p.analytics) save('analytics', 'no')
    if (new URLSearchParams(location.search).has('tour')) guide(true)
    support(!!document.fullscreenEnabled)
    const screen = () => expand(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', screen)
    setReady(true)
    track('Visit')
    if (conventional) track('Profile')
    if (entry && ['projects', 'certifications'].includes(entry.room))
      track(entry.room === 'projects' ? 'Project' : 'Credential', entry.slug)
    const start = Date.now()
    const leave = () => track('Duration', '', Math.min(86400, Math.floor((Date.now() - start) / 1000)))
    window.addEventListener('pagehide', leave)
    return () => {
      document.removeEventListener('fullscreenchange', screen)
      window.removeEventListener('pagehide', leave)
    }
  }, [])
  function updateRoom(r: Place) {
    aim(undefined)
    setPlace(r)
    greet(false)
    if (location.pathname !== '/' + r) history.replaceState(null, '', '/' + r)
  }
  function go(r: Place, stay = false) {
    if (conventional) {
      location.assign('/' + r)
      return
    }
    if (!stay) guide(false)
    show(undefined)
    if (!place) {
      history.pushState(null, '', '/' + r)
      setPlace(r)
      setLoading(true)
    } else {
      engine.current?.go(r)
      updateRoom(r)
    }
  }
  function inspect(e: Entry) {
    select(e)
    view(e.room)
    show('Exhibit')
    if (e.room === 'projects' || e.room === 'certifications')
      track(e.room === 'projects' ? 'Project' : 'Credential', e.slug)
  }
  function browse(r: Room) {
    view(r)
    show('Exhibits')
  }
  function open(t: Target) {
    if (t.map) show('World map')
    else if (t.entry) inspect(t.entry)
    else if (t.room) browse(t.room)
  }
  useEffect(() => {
    function back() {
      const next = location.pathname.slice(1) as Place
      if (!conventional) {
        show(undefined)
        guide(false)
        if (!next) {
          setPlace(undefined)
          setLoading(false)
          setIntro(false)
          greet(false)
        } else if (list.includes(next)) {
          setPlace(next)
          engine.current?.go(next, false)
        }
      }
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [])
  useEffect(() => {
    if (!world || !ready || !place || !canvas.current) return
    let live = true
    const cinematic = place === 'universe' && s.intro && !s.reduced
    setLoading(true)
    function fail() {
      if (live) {
        setLoading(false)
        setIntro(false)
        show('3D unavailable')
        track('3D unavailable')
      }
    }
    import('./world/engine')
      .then(({ createWorld }) => {
        if (!live || !canvas.current) return
        engine.current = createWorld(canvas.current, {
          data,
          place,
          settings: s,
          intro: cinematic,
          onRoom: updateRoom,
          onTarget: aim,
          open,
          fail,
          onIntro() {
            setIntro(false)
            greet(true)
            configure((current) => {
              save('settings', JSON.stringify({ ...current, intro: false }))
              return { ...current, intro: false }
            })
          },
        })
        setLoading(false)
        setIntro(cinematic)
        if (!cinematic && place === 'universe') greet(true)
      })
      .catch((err) => {
        console.error(err)
        fail()
      })
    return () => {
      live = false
      engine.current?.dispose()
      engine.current = null
    }
  }, [world, ready])
  useEffect(() => {
    engine.current?.pause(!!panel)
    const keys = (e: KeyboardEvent) => {
      if (
        panel ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.repeat ||
        /input|textarea|select/i.test((e.target as HTMLElement).tagName)
      )
        return
      if (e.key.toLowerCase() === 'm') show('World map')
      if (e.key === 'Escape' && intro) engine.current?.skip()
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [panel, intro, loading])
  useEffect(() => {
    if (!world || !place || !ready) return
    track('Room', place)
    stamp((v) => {
      const next = Array.from(new Set([...v, place]))
      save('visited', JSON.stringify(next))
      return next
    })
    document.title = (route?.name || 'Central Atrium') + ' — ' + p.site
  }, [place, ready])
  useEffect(() => {
    if (welcome) {
      const t = setTimeout(() => greet(false), 6200)
      return () => clearTimeout(t)
    }
  }, [welcome])
  const close = () => {
    if (panel === '3D unavailable') {
      location.assign('/profile')
      return
    }
    show(undefined)
  }
  const item = (text: string, fn: () => void) => (
    <button className="linkRow" onClick={fn}>
      {text}
      <ArrowUpRight size={19} />
    </button>
  )
  return (
    <div
      className={
        'shell ' + (conventional ? 'regular' : world ? 'inside' : 'home') + (s.reduced ? ' still' : '')
      }
    >
      <Sound active={s.audio} />
      <header className="mast">
        <Logo name={p.name} />
        <nav>
          {!home && (
            <a className="mode" href={conventional ? '/universe' : '/profile'}>
              {conventional ? <GlobeMark /> : <UserRound size={16} />}
              <span>{conventional ? 'Enter universe' : 'Quick profile'}</span>
            </a>
          )}
          {!conventional && (
            <button
              className="sound"
              aria-label={'Sound ' + (s.audio ? 'on' : 'off')}
              aria-pressed={s.audio}
              onClick={() => prefs({ audio: !s.audio })}
            >
              <span className="wave">
                {[5, 13, 9, 17, 8, 12, 5].map((n, i) => (
                  <i key={i} style={{ height: n, animationDelay: -i * 0.14 + 's' }} />
                ))}
              </span>
              <span>Sound {s.audio ? 'on' : 'off'}</span>
            </button>
          )}
          <button className="pill glass menu" onClick={() => show('Menu')}>
            Menu <span className="bars" />
          </button>
        </nav>
      </header>
      {home && <Portal p={p} enter={() => go('universe')} reduced={s.reduced} />}
      {world && (
        <main className="world">
          <canvas
            ref={canvas}
            tabIndex={0}
            aria-label="Interactive 3D headquarters. Walk with WASD or arrow keys, drag to look, press E to interact or M for map."
          />
          {loading && (
            <div className="loading">
              <div className="micro">Entering {p.site}</div>
              <progress />
            </div>
          )}
          {intro && (
            <button className="pill glass skip" onClick={() => engine.current?.skip()}>
              Skip intro <ArrowRight size={16} />
            </button>
          )}
          {welcome && !panel && (
            <div className="welcome" role="status">
              {p.welcome}
            </div>
          )}
          {!loading && !intro && (
            <>
              <div className="hud">
                <div className="micro">
                  Floor 01 &nbsp; / &nbsp; {num(roomKeys.indexOf(place as Room))}
                </div>
                <h3>{route?.name || 'Central Atrium'}</h3>
              </div>
              <div className="sight" />
              <div className="context">
                {tour && (
                  <div className="tour">
                    <button
                      disabled={!step}
                      aria-label="Previous stop"
                      onClick={() => go(list[step - 1], true)}
                    >
                      <ChevronLeft />
                    </button>
                    {step + 1} / {list.length}
                    <button
                      aria-label="Next stop"
                      disabled={step === list.length - 1}
                      onClick={() => go(list[step + 1], true)}
                    >
                      <ChevronRight />
                    </button>
                    <button onClick={() => guide(false)} aria-label="End tour">
                      <X size={16} />
                    </button>
                  </div>
                )}
                {target ? (
                  <button className="pill primary" onClick={() => open(target)}>
                    <kbd>E</kbd> {target.name}
                  </button>
                ) : (
                  <button
                    className="pill glass"
                    onClick={() => (route ? browse(route.slug) : show('World map'))}
                  >
                    {route
                      ? route.slug === 'contact'
                        ? 'Get in touch'
                        : 'View exhibits'
                      : 'Explore rooms'}{' '}
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
              <Stick engine={engine} />
              <div className="hints">
                WASD to move &nbsp; · &nbsp; Drag to look &nbsp; · &nbsp; E to interact
              </div>
            </>
          )}
        </main>
      )}
      {conventional ? (
        <ProfileView
          data={data}
          entry={entry}
          section={initial.split('/')[1] as Room}
          privacy={initial === 'privacy'}
          settings={() => show('Settings')}
        />
      ) : (
        <div className="dock">
          {home ? (
            <Clock location={p.location} />
          ) : (
            <button aria-label="Reset position" className="circle reset" onClick={() => go(place!)}>
              <RotateCcw size={17} />
            </button>
          )}
          <button className="maplink" onClick={() => show('World map')}>
            <MapIcon size={18} strokeWidth={1.6} />
            World map <kbd>M</kbd>
          </button>
          <div className="utilities">
            <button
              className="circle"
              aria-label="Settings"
              title="Settings"
              onClick={() => show('Settings')}
            >
              <Settings2 size={18} strokeWidth={1.6} />
            </button>
            {fsSupported && (
              <button
                className="circle"
                aria-label={full ? 'Exit fullscreen' : 'Fullscreen'}
                title="Fullscreen"
                onClick={async () => {
                  try {
                    if (document.fullscreenElement) await document.exitFullscreen()
                    else await document.documentElement.requestFullscreen()
                  } catch {
                    support(false)
                  }
                }}
              >
                {full ? <Minimize size={17} /> : <Maximize size={17} />}
              </button>
            )}
          </div>
        </div>
      )}
      {panel && (
        <Modal title={panel} wide={panel === 'World map'} close={close}>
          {panel === 'Menu' ? (
            <>
              <h2>{p.site}</h2>
              <div className="menulist">
                <a className="linkRow" href="/">
                  Entrance <ArrowUpRight size={19} />
                </a>
                <a className="linkRow" href="/profile">
                  Quick profile <ArrowUpRight size={19} />
                </a>
                {item('World map', () => show('World map'))}
                {item('Search the guide', () => show('Guide'))}
                {rooms.some((r) => r.slug === 'contact') && item('Contact', () => browse('contact'))}
                {item('Settings & controls', () => show('Settings'))}
              </div>
              <div className="row">
                <CV />
                <a className="textlink" href="/privacy">
                  Privacy
                </a>
              </div>
            </>
          ) : panel === 'World map' ? (
            <MapPanel
              data={data}
              place={place}
              visited={visited}
              go={go}
              tour={() => {
                if (conventional) {
                  location.assign('/universe?tour=1')
                  return
                }
                guide(true)
                go('universe', true)
              }}
            />
          ) : panel === 'Settings' ? (
            <Preferences s={s} set={prefs} prefs={p.analytics} />
          ) : panel === 'Guide' ? (
            <Guide data={data} />
          ) : panel === 'Exhibits' ? (
            <Collection room={section} data={data} inspect={inspect} />
          ) : panel === 'Exhibit' && detail ? (
            <>
              <button className="textlink" onClick={() => browse(section)}>
                ← {rooms.find((r) => r.slug === section)?.name}
              </button>
              <Detail entry={detail} />
            </>
          ) : panel === '3D unavailable' ? (
            <>
              <h2>Explore in profile mode</h2>
              <p>
                This browser couldn’t start the 3D scene. All exhibits are available in the professional
                profile.
              </p>
              <a className="pill primary" href={route ? '/profile/' + route.slug : '/profile'}>
                Quick profile <ArrowRight size={16} />
              </a>
            </>
          ) : null}
        </Modal>
      )}
    </div>
  )
}
function GlobeMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor">
      <circle cx="10" cy="10" r="8" />
      <ellipse cx="10" cy="10" rx="3.5" ry="8" />
      <path d="M2 10h16" />
    </svg>
  )
}
