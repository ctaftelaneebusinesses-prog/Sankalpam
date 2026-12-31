import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { HandHeart, Megaphone, Search, Sprout } from 'lucide-react'
import { Btn, Edge, Lit, Scrub, Split, Tilt } from '../components/ui'
import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Camera, Roster } from '../components/sections'
import s from './Model.module.css'

const ICONS = [Megaphone, Search, HandHeart, Sprout]
const ANGLES = [-63, -21, 21, 63]
const PETAL = 'M50 0C88 42 100 98 50 160C0 98 12 42 50 0Z'

function Pillars() {
  const t = useT('model').pillars
  const still = useReducedMotion()
  const [active, setActive] = useState(0)
  const rows = useRef<(HTMLLIElement | null)[]>([])
  const choose = (i: number) => {
    setActive(i)
    rows.current[i]?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
  }
  return (
    <div className={s.pillars}>
      <div className={s.figure}>
        <div className={s.flower} role="group" aria-label={t.flowerLabel}>
          {[-42, 0, 42].map((a) => (
            <svg key={a} className={s.back} style={{ rotate: `${a}deg` }} viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d={PETAL} /></svg>
          ))}
          {t.items.map((p, i) => {
            const Icon = ICONS[i]
            return (
              <button key={i} type="button" className={s.petal} style={{ rotate: `${ANGLES[i]}deg`, zIndex: active === i ? 3 : 2 }}
                aria-pressed={active === i} aria-describedby={`pillar-${i}`} onClick={() => choose(i)}>
                <svg className={s.shape} viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d={PETAL} /></svg>
                <span className={s.label} style={{ rotate: `${-ANGLES[i]}deg` }}><Icon aria-hidden /><span>{p.name}</span></span>
              </button>
            )
          })}
        </div>
        <p className={s.base}>{t.base}</p>
      </div>
      <div>
        <h2 className={`t2 ${s.pillarsTitle}`}>{t.title}</h2>
        <ul>
          {t.items.map((p, i) => {
            const Icon = ICONS[i]
            return (
              <li key={i} ref={(el) => { rows.current[i] = el }} className={`${s.pillar} ${active === i ? s.on : ''}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}>
                <Icon aria-hidden />
                <div id={`pillar-${i}`}>
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                  <p className={s.out}><span>{t.outcomeLabel}</span> <strong>{p.outcome}</strong></p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export default function Model() {
  const t = useT('model')
  usePageTitle(t.meta.title)
  return (
    <>
      <section className={`lilac section top ${s.hero}`}><div className="wrap">
        <div className="grid low"><Split as="h1" text={t.hero.title} className="a7" /><p className="lead b5">{t.hero.lead}</p></div>
        <Pillars />
      </div><Edge to="plum" /></section>

      <section className="plum section"><div className="wrap">
        <div className="grid low"><Split text={t.why.title} className="a7" /><p className="lead b5">{t.why.text}</p></div>
        <Scrub className="book"><table className={s.compare}>
          <thead><tr><th scope="col">{t.why.before}</th><th scope="col">{t.why.after}</th></tr></thead>
          <tbody>{t.why.rows.map((r, i) => <tr key={r.after} style={{ '--i': i } as CSSProperties}><td>{r.before}</td><td>{r.after}</td></tr>)}</tbody></table></Scrub>
        <Lit text={t.why.result} className={`t2 ${s.result}`} />
      </div></section>

      <section className="section cream"><div className="wrap">
        <Split text={t.continuum.title} />
        {/* one flower, five moments */}
        <Scrub><ol className={s.loop}>{t.continuum.steps.map((step, i) => <li key={step} style={{ '--i': i } as CSSProperties}><img src={`/images/lotus-${i + 1}.webp`} alt="" width="900" height="640" loading="lazy" className="fade" /><span className="t2">{step}</span></li>)}</ol></Scrub>
        <p className={`lead ${s.loopNote}`}>{t.continuum.loop}</p>
      </div></section>

      <section className="section mist"><div className="wrap grid mid">
        <div className="a5 txt"><Split text={t.ecosystem.title} /><p className="lead">{t.ecosystem.text}</p></div>
        <Tilt className="b7">
          {/* each level wraps the one before it, so the community sits at the heart */}
          {t.ecosystem.levels.reduce<ReactNode>((inner, l) => <div className={s.level}>{inner}<h3>{l.name}</h3><p>{l.text}</p></div>, null)}
        </Tilt>
      </div><Edge to="violet" v={1} /></section>

      <section className="violet section"><div className="wrap">
        <div className="grid low"><Split text={t.scale.title} className="a8" /><p className="lead b4">{t.scale.text}</p></div>
        <Scrub><ol className={s.path}>{t.scale.steps.map((step, i) => <li key={step} style={{ '--i': i } as CSSProperties}><span className="t2">{step}</span></li>)}</ol></Scrub>
        <h3 className={s.enTitle}>{t.scale.enablersTitle}</h3><ul className={s.enablers}>{t.scale.enablers.map((e) => <li key={e} className="t2">{e}</li>)}</ul>
      </div></section>

      <section className="section cream"><Camera flip title={t.national.title} items={t.national.items} photo="parents-session" alt={t.national.photoAlt} position="50% 0" /></section>

      <section className="lilac section"><div className="wrap"><h2 className="t2">{t.outcome.title}</h2></div>
        <div className={s.beliefs}><Roster items={t.outcome.items} /></div>
        <div className="wrap grid low"><p className="lead a7">{t.outcome.text}</p><div className="b5 acts"><Btn to="/initiatives">{t.outcome.initiatives}</Btn><Btn to="/about" ghost>{t.outcome.about}</Btn></div></div>
      </section>
    </>
  )
}
