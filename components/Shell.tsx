'use client'
import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight, ArrowUp, Search, Menu, RotateCw, X } from 'lucide-react'
import { type Content, type Room, type Entry } from '@/lib/model'
import { read, save, track } from './api'
import { ProfileView } from './Identity'
import { Modal, Guide } from './Extras'
import { Intro } from './Motion'
import { Spark } from './Graphics'
import Portfolio, { navLinks } from './Portfolio'

function Header({ data, home }: { data: Content; home: boolean }) {
  const [menu, toggle] = useState(false)
  const [active, setActive] = useState(home ? 'home' : '')
  const path = home ? '' : '/'
  const links = [{ key: 'home', title: 'Home' }, ...navLinks(data)]
  const contact = data.rooms.some((r) => r.slug === 'contact')
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggle(false)
    }
    const check = () => {
      if (!home) return
      const sections = document.querySelectorAll('main section[id]')
      let key = 'home'
      for (const el of sections) if (el.getBoundingClientRect().top < innerHeight * 0.43) key = el.id
      setActive(key)
    }
    check()
    window.addEventListener('keydown', esc)
    window.addEventListener('scroll', check, { passive: true })
    return () => {
      window.removeEventListener('keydown', esc)
      window.removeEventListener('scroll', check)
    }
  }, [home])
  return (
    <header className={'mast' + (menu ? ' menuOpen' : '')}>
      <a
        className="mark"
        aria-label={data.profile.name + ' home'}
        href={path + '#home'}
        onClick={() => toggle(false)}
      >
        LP
        <Spark />
      </a>
      <nav id="mainNav" className="navLinks" aria-label="Portfolio">
        {links.map(({ title, key }) => (
          <a
            href={path + '#' + key}
            aria-current={active === key ? 'location' : undefined}
            onClick={() => toggle(false)}
            key={key}
          >
            <span>{title}</span>
          </a>
        ))}
      </nav>
      <div className="headerEnd">
        <a
          className="pill primary"
          href={contact ? path + '#contact' : '/profile'}
          onClick={() => toggle(false)}
        >
          {contact ? 'Let’s talk' : 'Profile'} <ArrowUpRight size={20} />
        </a>
        <button
          aria-label={menu ? 'Close menu' : 'Menu'}
          className="mobileMenu"
          aria-expanded={menu}
          aria-controls="mainNav"
          onClick={() => toggle(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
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
  const home = initial === ''
  const [dialog, show] = useState<'Search' | 'Preferences'>()
  const [motion, setMotion] = useState<'system' | 'off' | 'on'>('system')
  const [reduce, setReduce] = useState(false)
  const [consent, setConsent] = useState(false)
  const [playing, play] = useState(home)
  const [replay, increment] = useState(0)
  const endIntro = useCallback(() => play(false), [])
  const section = initial === 'profile' ? undefined : (initial.split('/').at(-1) as Room)
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      const choice = read('motion', 'system') as 'system' | 'on' | 'off'
      const blocked = choice === 'off' || (choice === 'system' && m.matches)
      setMotion(choice)
      setReduce(blocked)
      if (blocked || location.hash) play(false)
    }
    sync()
    if (!data.profile.analytics) save('analytics', 'no')
    setConsent(read('analytics') === 'yes')
    m.addEventListener('change', sync)
    const close = () => play(false)
    window.addEventListener('hashchange', close)
    track('Visit')
    if (initial === 'profile') track('Profile')
    if (entry && ['projects', 'certifications'].includes(entry.room))
      track(entry.room === 'projects' ? 'Project' : 'Credential', entry.slug)
    else if (section && data.rooms.find((r) => r.slug === section)) track('Section', section)
    const start = Date.now()
    const leave = () => track('Duration', '', Math.min(86400, Math.floor((Date.now() - start) / 1000)))
    window.addEventListener('pagehide', leave)
    return () => {
      m.removeEventListener('change', sync)
      window.removeEventListener('hashchange', close)
      window.removeEventListener('pagehide', leave)
    }
  }, [])
  function preference(value: typeof motion) {
    save('motion', value)
    setMotion(value)
    setReduce(
      value === 'off' || (value === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches)
    )
  }
  const replayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    history.replaceState(null, '', '/')
    increment((n) => n + 1)
    play(true)
  }
  return (
    <div
      id="home"
      className={
        'site ' + (home ? 'home' : 'inner') + (reduce ? ' still' : '') + (playing ? ' opening' : '')
      }
      data-motion={motion}
    >
      {playing && <Intro key={replay} finish={endIntro} />}
      <Header home={home} data={data} />
      {home ? (
        <Portfolio data={data} reduce={reduce} />
      ) : (
        <ProfileView
          data={data}
          entry={entry}
          section={section}
          privacy={initial === 'privacy'}
          settings={() => show('Preferences')}
        />
      )}
      <footer id="footer">
        <a href="/#home" className="signature">
          <Spark /> © {data.profile.name}
        </a>
        <div className="footLinks">
          {home && !reduce && (
            <button onClick={replayIntro}>
              <RotateCw size={15} />
              Replay intro
            </button>
          )}
          <button onClick={() => show('Search')}>
            <Search size={16} />
            Search
          </button>
          <a href="/privacy">Privacy</a>
          <button onClick={() => show('Preferences')}>Preferences</button>
        </div>
        <a href="#home" className="toTop">
          Back to top <ArrowUp size={17} />
        </a>
      </footer>
      {dialog && (
        <Modal title={dialog} close={() => show(undefined)}>
          {dialog === 'Search' ? (
            <Guide data={data} />
          ) : (
            <>
              <h2>Preferences</h2>
              <div className="fields">
                <label>
                  Motion
                  <select value={motion} onChange={(e) => preference(e.target.value as typeof motion)}>
                    <option value="system">Use device settings</option>
                    <option value="off">Reduce motion</option>
                    <option value="on">Full motion</option>
                  </select>
                </label>
                {data.profile.analytics && (
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        save('analytics', e.target.checked ? 'yes' : 'no')
                        setConsent(e.target.checked)
                      }}
                    />
                    Share anonymous usage statistics
                  </label>
                )}
                <a href="/privacy" className="textlink">
                  Privacy notice <ArrowUpRight size={17} />
                </a>
              </div>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}
