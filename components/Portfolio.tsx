import { useState } from 'react'
import { ArrowUpRight, Plus, ArrowDownRight } from 'lucide-react'
import { type Content, type Entry, type Room, fileUrl, address, getEntries } from '@/lib/model'
import { Contact } from './Identity'
import { Hero, Ribbon, useReveals } from './Motion'
import { Spark, LoopArrow, Shines, WorkIllustration } from './Graphics'

const titles: Record<Room, string> = {
  projects: 'Work',
  journey: 'Experience',
  about: 'About',
  contact: 'Contact',
  skills: 'Skills',
  innovation: 'AI & automation',
  certifications: 'Certifications',
  grc: 'Governance, risk & compliance',
}
export function navLinks(data: Content) {
  return (['about', 'projects', 'journey'] as const)
    .filter((key) => data.rooms.some((r) => r.slug === key))
    .map((key) => ({ key, title: titles[key] }))
}
function Timeline({ entries }: { entries: Entry[] }) {
  const [open, set] = useState('')
  return (
    <div className="timeline">
      {entries.map((e, i) => (
        <div className={'careerRow' + (e.id === open ? ' expanded' : '')} key={e.id} data-reveal>
          <button
            className="careerHead"
            onClick={() => set(e.id === open ? '' : e.id)}
            aria-expanded={open === e.id}
            aria-controls={'row-' + e.id}
          >
            <span className="micro">{String(i + 1).padStart(2, '0')}</span>
            <span className="role">{e.title}</span>
            <span className="company">
              {e.organisation || e.date}
              {e.status === 'Planned' && ' · Planned'}
            </span>
            <Plus className="plus" />
          </button>
          <div id={'row-' + e.id} className="careerBody" inert={open !== e.id}>
            <div>
              {e.organisation && e.date && <span className="micro">{e.date}</span>}
              <p>{e.summary}</p>
              <a className="textlink" href={address(e)}>
                Read more <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
function Work({ e }: { e: Entry }) {
  const img = e.media.find((id) => id.endsWith('.webp'))
  return (
    <a className="project" href={address(e)} data-reveal>
      <div className="projectPicture">
        {img ? <img alt="" src={fileUrl(img)} /> : e.demo === 'crm' ? <WorkIllustration /> : <Spark />}
      </div>
      <div className="projectCaption">
        <span className="typeTag">{e.status || e.kind}</span>
        <h3>{e.title}</h3>
        <p>{e.summary}</p>
        <span className="pill primary">
          View project <ArrowUpRight size={19} />
        </span>
      </div>
    </a>
  )
}

export default function Portfolio({ data, reduce }: { data: Content; reduce: boolean }) {
  const { profile: p, rooms } = data
  const byKey = (slug: Room) => rooms.find((r) => r.slug === slug)
  const about = byKey('about'),
    work = byKey('projects'),
    journey = byKey('journey'),
    contact = byKey('contact')
  const photo = p.aboutPhoto || p.photo
  const more = (['skills', 'certifications', 'grc', 'innovation'] as const).map(byKey).filter((s) => !!s)
  const studies = getEntries(data, 'about').find((e) => e.kind === 'Education')
  useReveals(reduce)
  return (
    <main id="main">
      <Hero
        p={p}
        contact={!!contact}
        next={navLinks(data)[0]?.key ?? (more.length ? 'more' : 'footer')}
        reduce={reduce}
      />
      <Ribbon text={p.tagline} />
      {about && (
        <section id="about" className="sheet about" aria-labelledby="aboutTitle">
          {photo && (
            <div className="printWrap" data-reveal>
              <div className="print">
                <div className="taped" />
                <div className="printImage">
                  <img src={fileUrl(photo)} alt={p.name} loading="lazy" />
                  <Shines />
                </div>
                <div className="scribble">
                  {p.location} <Spark />
                </div>
              </div>
            </div>
          )}
          <div className="aboutText" data-reveal>
            <div className="eyebrow">
              <Spark />
              {about.name}
            </div>
            <h2 id="aboutTitle">
              Hi, I’m {p.name.split(' ')[0]}
              <span className="dot">.</span>
            </h2>
            <p>{p.summary}</p>
            {studies && (
              <a className="degree" href={address(studies)}>
                <b>{studies.title}</b>
                <span>{[studies.organisation, studies.date].filter(Boolean).join(' · ')}</span>
              </a>
            )}
            <a className="textlink" href="/profile">
              Full profile <ArrowUpRight size={21} />
            </a>
          </div>
        </section>
      )}
      {work && (
        <section id="projects" className="sheet works" aria-labelledby="workTitle">
          <div className="sectionHeading" data-reveal>
            <h2 id="workTitle">
              {work.name}
              <span className="dot">.</span>
            </h2>
            <LoopArrow />
          </div>
          {getEntries(data, 'projects').map((e) => (
            <Work key={e.id} e={e} />
          ))}
          {!getEntries(data, 'projects').length && <p>{work.intro}</p>}
        </section>
      )}
      {journey && (
        <section id="journey" className="sheet experience" aria-labelledby="careerTitle">
          <div className="sectionHeading" data-reveal>
            <h2 id="careerTitle">
              {journey.name}
              <span className="dot">.</span>
            </h2>
            <ArrowDownRight className="bigArrow" strokeWidth={1.6} />
          </div>
          <Timeline entries={getEntries(data, 'journey')} />
        </section>
      )}
      {more.length > 0 && (
        <section id="more" className="sheet topics" aria-label="More about my interests">
          <div data-reveal>
            <div className="eyebrow">
              <Spark />
              Learning
            </div>
            <h2>
              What I’m <br />
              exploring<span className="dot">.</span>
            </h2>
          </div>
          <div className="topicLinks" data-reveal>
            {more.map((r) => (
              <a key={r.slug} href={'/' + r.slug}>
                <span>{r.name}</span>
                <ArrowUpRight />
              </a>
            ))}
          </div>
        </section>
      )}
      {contact && (
        <section id="contact" className="sheet contact" aria-labelledby="contactTitle">
          <div className="contactLeft" data-reveal>
            <div className="eyebrow">
              <Spark />
              {contact.name}
            </div>
            <h2 id="contactTitle">
              Let’s talk<span>.</span>
            </h2>
            <LoopArrow />
          </div>
          <div data-reveal>
            <Contact p={p} />
          </div>
        </section>
      )}
    </main>
  )
}
