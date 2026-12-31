import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Btn, Edge, Photo, Reveal, Split, TextLink, Tilt } from '../components/ui'
import { Ledger } from '../components/sections'
import s from './Leadership.module.css'

const AWARDS = [
  ['humanRights', 'award-human-rights-commission-2021', '728 / 900'],
  ['trusted', 'award-most-trusted-doctor-2024', '900 / 675'],
  ['starVolunteer', 'award-star-volunteer-2022', '675 / 900'],
  ['psychologist', 'award-best-psychologist-2024', '900 / 675'],
  ['activist', 'award-mental-health-social-activist', '675 / 900'],
  ['influential', 'award-influential-women', '675 / 900'],
  ['leadership', 'award-women-leadership-2022', '700 / 900'],
  ['iwm', 'award-iwm-social-worker', '675 / 900'],
  ['volunteer', 'award-volunteer-recognition-2021', '675 / 900'],
  ['expert', 'award-best-mental-health-expert-2021-b', '740 / 900'],
] as const
const PHOTOS = [
  ['podium', 'founder-podium', '0% 50%'],
  ['parenting', 'founder-parenting-event', '50% 40%'],
  ['annual', 'founder-annual-day', '4% 50%'],
  ['media', 'founder-media', '35% 50%'],
] as const

function Awards() {
  const t = useT('leadership').awards
  const still = useReducedMotion()
  const rail = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  useEffect(() => {
    const el = rail.current!
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
    update()
    el.addEventListener('scroll', update, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => { el.removeEventListener('scroll', update); ro.disconnect() }
  }, [])
  const move = (dir: number) => rail.current!.scrollBy({ left: dir * rail.current!.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' })
  return (
    <section className={`plum section ${s.awards}`}>
      <div className={`wrap ${s.awardsHead}`}>
        <div><Split text={t.title} /><p className="lead">{t.text}</p></div>
        <div className={s.arrows}>
          <button type="button" aria-label={t.prev} aria-disabled={edge.start} onClick={() => move(-1)}><ArrowLeft aria-hidden /></button>
          <button type="button" aria-label={t.next} aria-disabled={edge.end} onClick={() => move(1)}><ArrowRight aria-hidden /></button>
        </div>
      </div>
      <div className={s.railBox} role="region" aria-label={t.region}>
        <ul className={s.rail} ref={rail} tabIndex={0}>
          {AWARDS.map(([key, img, ratio]) => {
            const a = t.items[key]
            return (
              <li key={key} style={{ ['--r' as string]: ratio }}>
                <Tilt><Photo name={img} alt={a.alt} ratio={ratio} shape="none" /></Tilt>
                <h3>{a.title}</h3><p>{a.by}</p><p>{a.year}</p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default function Leadership() {
  const t = useT('leadership')
  usePageTitle(t.meta.title)
  return (
    <>
      <section className={`plum ${s.hero}`}><div className="wrap grid">
        <div className={`a7 txt ${s.heroText}`}><Split as="h1" text={t.hero.title} /><p className="lead">{t.hero.text}</p>
          <p className={s.sign}><strong className="t2">{t.hero.name}</strong><span>{t.hero.role}</span></p></div>
        <figure className={`b5 ${s.figure}`}><img className={s.glow} src="/images/lotus-5.webp" alt="" /><img src="/images/founder.webp" width={1024} height={1024} alt={t.hero.alt} fetchPriority="high" /></figure>
      </div></section>

      <section className="section cream"><div className="wrap">
        <div className="grid low"><Split text={t.founder.title} className="a7" /><p className="lead b5">{t.founder.text}</p></div>
        <div className="grid mt"><div className="card violet a7"><h3>{t.founder.rolesTitle}</h3><ul className={`pills ${s.onDark}`}>{t.founder.roles.map((i) => <li key={i} className="pill">{i}</li>)}</ul></div>
          <div className="card lilac b5"><h3>{t.founder.workTitle}</h3><ul className={s.lines}>{t.founder.work.map((i) => <li key={i}>{i}</li>)}</ul></div></div>
      </div></section>

      <section className="mist section"><div className="wrap grid">
        <div className={`a5 ${s.pin}`}><div className="txt"><Split text={t.background.title} /><h3>{t.background.exposureTitle}</h3><ul className={s.lines}>{t.background.exposure.map((i) => <li key={i}>{i}</li>)}</ul></div></div>
        <div className="b7"><h3>{t.background.studyTitle}</h3><Ledger items={t.background.study} /></div>
      </div></section>

      <section className="section cream"><div className="wrap">
        <div className="grid low"><Split text={t.action.title} className="a7" /><p className="lead b5">{t.action.text}</p></div>
        <div className={`mt ${s.mosaic}`}>{PHOTOS.map(([key, img, pos], n) => (
          <Reveal key={key} delay={n * 0.08} className={s[key]}><figure><Photo name={img} alt={t.action.photos[key].alt} position={pos} shape="leaf-sm" className="push" /><figcaption>{t.action.photos[key].caption}</figcaption></figure></Reveal>))}</div>
      </div></section>

      <Awards />

      <section className="section cream"><div className="wrap">
        <div className="grid low"><Split text={t.trustees.title} className="a7" /><p className="lead b5">{t.trustees.text}</p></div>
        <div className={`mt ${s.trustees}`}>{([['divakar', 'trustee-divakar-babu'], ['sai', 'trustee-sai-raghu-prasad']] as const).map(([key, img]) => {
          const p = t.trustees[key]
          return <article key={key} className={s.trustee}><div className={`${s.portrait} ${s[key]}`}><img src={`/images/${img}.webp`} alt={p.alt} loading="lazy" /></div>
            <div><h3>{p.name}</h3><p className={s.job}>{t.trustees.role}</p><p className={s.job}>{p.work}</p><p>{p.text}</p></div></article> })}</div>
      </div><Edge to="lilac" /></section>

      <section className="lilac section"><div className="wrap">
        <div className="grid low"><Split text={t.advisors.title} className="a7" /><p className="lead b5">{t.advisors.text}</p></div>
        <ul className={`mt ${s.advisors}`}>{t.advisors.people.map((p) => <li key={p.name} className="card"><h3>{p.name}</h3><p className={s.job}>{p.role}</p><p>{p.text}</p></li>)}</ul>
      </div></section>

      <section className="violet section"><div className="wrap">
        <div className="grid low"><Split text={t.governance.title} className="a7" /><p className="lead b5">{t.governance.text}</p></div>
        <div className="grid mt">{([[t.governance.elementsTitle, t.governance.elements, 'a6'], [t.governance.commitTitle, t.governance.commit, 'b6']] as const).map(([h, items, c]) => <div key={h} className={c}><h3 className={s.govTitle}>{h}</h3><Ledger items={items} tick /></div>)}</div>
      </div></section>

      <section className="section cream"><div className="wrap grid mid">
        <div className="a6 txt"><Split text={t.registration.title} /><p className="lead">{t.registration.text}</p><div className="acts"><Btn to="/contact">{t.registration.ask}</Btn><TextLink to="/csr-partnerships">{t.registration.partners}</TextLink></div></div>
        <Tilt className={`b6 ${s.deed}`}><dl>{t.registration.rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd className="t2">{r.value}</dd></div>)}</dl></Tilt>
      </div></section>
    </>
  )
}
