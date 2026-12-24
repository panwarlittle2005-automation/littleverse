'use client'
import { useEffect, useRef } from 'react'
import { ArrowRight, UserRound } from 'lucide-react'
import type { Profile } from '@/lib/model'
export function Portal({ p, enter, reduced }: { p: Profile; enter: () => void; reduced: boolean }) {
  const art = useRef<HTMLDivElement>(null),
    stars = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!art.current || !stars.current || reduced) return
    const scene = art.current,
      c = stars.current,
      ctx = c.getContext('2d')
    if (!ctx) return
    let w = 0,
      h = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame = 0,
      last = 0
    function resize() {
      w = c.width = c.clientWidth
      h = c.height = c.clientHeight
    }
    function move(e: PointerEvent) {
      tx = e.clientX / innerWidth - 0.5
      ty = e.clientY / innerHeight - 0.5
    }
    const dust = Array.from({ length: 740 }, (_, i) => ({
      a: Math.random() * 6.28,
      r: i < 360 ? 0.277 + Math.random() * 0.028 : Math.random() * 0.68,
      speed: Math.random() * 0.04 + 0.005,
      phase: Math.random() * 6.28,
      size: Math.random() ** 4 * 1.45 + 0.28,
    }))
    function tick(time: number) {
      frame = requestAnimationFrame(tick)
      if (!ctx || time - last < 31) return
      last = time
      const t = time * 0.001
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      scene.style.transform = 'translate3d(' + -x * 18 + 'px,' + -y * 12 + 'px,0)'
      ctx.clearRect(0, 0, w, h)
      const scale = Math.max(w / 1.777, h * (w < 700 ? 0.79 : 1))
      ctx.fillStyle = '#cdeaff'
      for (const pt of dust) {
        const a = pt.a + t * pt.speed,
          rad = pt.r + Math.sin(pt.phase + t * 0.42) * 0.01
        const px = w * 0.495 + Math.cos(a) * rad * scale + x * pt.size * 10
        const py = h * 0.5 + scale * (-0.131 + Math.sin(a) * rad) + y * pt.size * 8
        if (py > h * 0.72 || px < 0 || px > w) continue
        ctx.globalAlpha = (0.55 + Math.sin(t * 1.9 + pt.phase) * 0.45) * 0.87
        ctx.beginPath()
        ctx.arc(px, py, pt.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    resize()
    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [reduced])
  return (
    <main className="portal">
      <div className="scene" ref={art}>
        <img alt="" src="/atrium.webp" fetchPriority="high" />
        <canvas ref={stars} aria-hidden />
      </div>
      <div className="shade" />
      <div className="intro">
        <h1 style={p.site.length > 12 ? { fontSize: '8vw' } : undefined}>{p.site}</h1>
        <div className="disciplines">
          {p.tagline.split('·').map((s, i) => (
            <span key={i}>{s.trim()}</span>
          ))}
        </div>
        <div className="actions">
          <button className="pill primary enter" onClick={enter}>
            Enter universe <ArrowRight size={19} />
          </button>
          <a href="/profile" className="pill glass">
            <UserRound size={17} strokeWidth={1.7} />
            Quick profile
          </a>
        </div>
      </div>
    </main>
  )
}
