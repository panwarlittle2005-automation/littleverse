import { useId } from 'react'

export function Spark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="17"
    >
      <path d="M50 0V100M0 50H100M14.65 14.65L85.35 85.35M85.35 14.65L14.65 85.35" />
    </svg>
  )
}

export function Burst() {
  // Evenly spaced rays that turn slowly around the portrait.
  const points = Array.from({ length: 32 }, (_, i) => {
    const angle = (2 * Math.PI * i) / 32
    const radius = i % 2 === 0 ? 49.96 : 35.1
    return [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius]
      .map((v) => v.toFixed(3))
      .join(',')
  }).join(' ')
  return (
    <svg viewBox="0 0 100 100" className="burst" aria-hidden="true">
      <polygon points={points} fill="currentColor" />
    </svg>
  )
}

export function Smile({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48.5" fill="var(--lemon)" stroke="currentColor" strokeWidth="2.5" />
      <g className="eyes" fill="currentColor">
        <ellipse cx="37" cy="38" rx="5.3" ry="11.4" />
        <ellipse cx="63" cy="38" rx="5.3" ry="11.4" />
      </g>
      <path
        d="M22 56C29 88 71 88 78 56M17 58L26 54M74 54L83 58"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Badge() {
  const id = useId()
  return (
    <svg className="badge" aria-hidden="true" viewBox="0 0 160 160">
      <defs>
        <path id={id} d="M80 80m-57 0a57 57 0 1 1 114 0a57 57 0 1 1 -114 0" />
      </defs>
      <circle cx="80" cy="80" r="78.3" fill="var(--lemon)" stroke="currentColor" strokeWidth="2.3" />
      <g className="badgeRing">
        <text fill="currentColor" fontSize="14.5" fontWeight="725" letterSpacing=".85">
          {[0, 50].map((x) => (
            <textPath
              key={x}
              href={'#' + id}
              startOffset={x + 4.8 + '%'}
              textLength="145"
              lengthAdjust="spacing"
            >
              LET’S CONNECT
            </textPath>
          ))}
        </text>
        <g transform="translate(10 74) scale(.075)">
          <Spark />
        </g>
        <g transform="translate(138 74) scale(.075)">
          <Spark />
        </g>
      </g>
      <g transform="translate(30 30) rotate(-11 50 50) scale(.625)">
        <Smile />
      </g>
    </svg>
  )
}

export function LoopArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      className={'loopArrow ' + className}
      viewBox="0 0 188 95"
      fill="none"
      aria-hidden="true"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        className="loopStroke"
        strokeWidth="3.4"
        pathLength="1"
        d="M5 80C62 87 108 46 84 22C65 3 36 41 75 61C105 76 146 55 178 14"
      />
      <path className="loopTip" strokeWidth="3.4" d="M148 21Q167 16 179 12Q178 23 173 43" />
    </svg>
  )
}
export function Shines() {
  return (
    <svg className="shines" viewBox="0 0 100 89" aria-hidden="true" fill="currentColor">
      <path d="M39 6C37 28 31 41 5 45C30 48 37 54 41 83C44 56 51 47 75 44C50 41 44 31 39 6Z" />
      <path d="M78 0C77 12 72 18 61 19C73 21 77 24 79 38C81 24 83 21 96 18C84 17 81 11 78 0Z" />
    </svg>
  )
}

export function WorkIllustration() {
  return (
    <div className="illustration" aria-hidden="true">
      <div className="graphicGrid" />
      <div className="folderBack" />
      <div className="mockContact">
        <div className="mockTop">
          <i />
          <i />
          <i />
        </div>
        <div className="mockLine">
          <Smile />
          <div>
            <b>Alex Morgan</b>
            <span>New enquiry</span>
          </div>
        </div>
        <div className="mockRows">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="folderFront">
        <Spark />
        CRM
      </div>
      <div className="mockNotif">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M4 12l5 5 11-11" />
        </svg>
        Callback scheduled
      </div>
      <Shines />
    </div>
  )
}
