import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowDownToLine } from 'lucide-react'
import { type Profile, fileUrl } from '@/lib/model'
import { Badge, Burst, LoopArrow, Shines, Smile, Spark } from './Graphics'
import { Clock } from './Extras'
import { track } from './api'

export function Intro({ finish }: { finish: () => void }) {
  useEffect(() => {
    const stop = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') finish()
    }
    const timer = window.setTimeout(finish, 2200)
    window.addEventListener('keydown', stop)
    window.addEventListener('wheel', finish, { once: true })
    window.addEventListener('touchmove', finish, { once: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', stop)
      window.removeEventListener('wheel', finish)
      window.removeEventListener('touchmove', finish)
    }
  }, [finish])
  return (
    <div
      className="introCover"
      onAnimationEnd={(e) => {
        if (e.animationName === 'clearIntro') finish()
      }}
    >
      <div className="introFirst" />
      <div className="introCard">
        <div className="hello" aria-hidden="true">
          <span>H</span>
          <span>e</span>
          <span>y</span>
          <span>!</span>
          <Smile className="helloSmile" />
        </div>
        <button className="skip" onClick={finish}>
          Skip intro <ArrowDown size={17} />
        </button>
      </div>
    </div>
  )
}

function BigName({ name }: { name: string }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    const text = title.current!
    function fit() {
      const amount = matchMedia('(max-width: 710px) and (orientation:portrait)').matches
        ? 1
        : text.parentElement!.clientWidth / text.offsetWidth
      text.style.setProperty('--fit', String(amount))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(text)
    observer.observe(text.parentElement!)
    return () => observer.disconnect()
  }, [name])
  return (
    <div className="typeframe">
      <h1 ref={title} aria-label={name}>
        {name.split('').map((letter, i) => (
          <span
            aria-hidden
            key={i}
            className={letter === ' ' ? 'letter space' : 'letter'}
            style={{ '--order': i } as CSSProperties}
          >
            <span>{letter === ' ' ? '\u00a0' : letter}</span>
          </span>
        ))}
      </h1>
    </div>
  )
}

export function Hero({
  p,
  contact,
  next,
  reduce,
}: {
  p: Profile
  contact: boolean
  next: string
  reduce: boolean
}) {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (reduce || matchMedia('(pointer:coarse)').matches) return
    const hero = stage.current!
    const move = (e: PointerEvent) => {
      hero.style.setProperty('--x', String((e.clientX / innerWidth - 0.5) * 2))
      hero.style.setProperty('--y', String((e.clientY / innerHeight - 0.5) * 2))
    }
    const leave = () => {
      hero.style.setProperty('--x', '0')
      hero.style.setProperty('--y', '0')
    }
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', leave)
    return () => {
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      leave()
    }
  }, [reduce])
  const portrait = p.photo || p.aboutPhoto
  return (
    <section className="poster" ref={stage} aria-label="Introduction">
      <BigName name={p.name} />
      <div className="portraitGroup">
        <div className="sun">
          <Burst />
        </div>
        <div className="figure">
          {portrait ? (
            <img alt={p.name} src={fileUrl(portrait)} fetchPriority="high" draggable={false} />
          ) : (
            <Smile />
          )}
        </div>
      </div>
      <div className="heroText">
        <p>{(p.welcome || p.headline).replace('tech risk', 'tech\u00a0risk')}</p>
        <a className="pill outline" href="/api/cv" onClick={() => track('CV')}>
          Download CV <ArrowDownToLine size={18} />
        </a>
      </div>
      <div className="arrowWrap">
        <LoopArrow />
      </div>
      <div className="starsWrap">
        <Shines />
      </div>
      <a
        className="sticker"
        href={contact ? '#contact' : '/profile'}
        aria-label={contact ? 'Get in touch' : 'View profile'}
      >
        <Badge />
      </a>
      <div className="heroFoot">
        <Clock location={p.location} />
        <a className="explore" href={'#' + next}>
          Scroll to explore <ArrowDown size={20} strokeWidth={1.85} />
        </a>
      </div>
    </section>
  )
}

export function useReveals(reduce: boolean) {
  useEffect(() => {
    if (reduce || !('IntersectionObserver' in window)) return
    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return
          target.classList.remove('awaiting')
          observer.unobserve(target)
        })
      },
      { rootMargin: '0px 0px -3% 0px' }
    )
    for (const el of elements) {
      if (el.getBoundingClientRect().top > innerHeight * 0.97) el.classList.add('awaiting')
      observer.observe(el)
    }
    return () => {
      observer.disconnect()
      elements.forEach((el) => el.classList.remove('awaiting'))
    }
  }, [reduce])
}

export function Ribbon({ text }: { text: string }) {
  const [paused, set] = useState(false)
  return (
    <button
      className={'ribbon' + (paused ? ' stop' : '')}
      aria-label={paused ? 'Play moving text' : 'Pause moving text'}
      aria-pressed={paused}
      onClick={() => set(!paused)}
    >
      {[0, 1, 2, 3].map((i) => (
        <span className="tape" aria-hidden key={i}>
          {text.split('·').map((word, j) => (
            <span key={j}>
              <Spark />
              {word.trim()}
            </span>
          ))}
        </span>
      ))}
    </button>
  )
}
