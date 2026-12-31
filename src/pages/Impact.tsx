import { motion, useReducedMotion } from 'motion/react'
import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Btn, Count, Edge, Petal, Split } from '../components/ui'
import { Camera, Roster } from '../components/sections'
import s from './Impact.module.css'

const FIGURES = ['direct', 'indirect', 'students', 'schools', 'screened', 'trained'] as const
// Three arcs of one circle (centre 200,200, radius 140), clockwise from the top.
const at = (deg: number) => { const a = (deg * Math.PI) / 180; return `${200 + 140 * Math.sin(a)} ${200 - 140 * Math.cos(a)}` }

export default function Impact() {
  const t = useT('impact')
  usePageTitle(t.meta.title)
  const still = useReducedMotion()
  return (
    <>
      <section className={`night section top ${s.hero}`}>
        <div className="wrap">
          <div className="grid low"><Split as="h1" text={t.hero.title} className="a7" /><p className="lead b5">{t.hero.text}</p></div>
          <h2 className={`t2 ${s.targetsTitle}`}>{t.targets.title}</h2>
          <dl className={s.figures}>{FIGURES.map((k) => <div key={k} className={s[k]}><dt className="t2">{t.targets[k].label}</dt><dd><Count value={t.targets[k].n} /></dd><Petal color="currentColor" /></div>)}</dl>
          <p className={s.note}>{t.targets.note}</p>
        </div><Edge to="cream" /></section>

      <section className="section cream"><Camera title={t.outcomes.title} items={t.outcomes.items} photo="parents-session" alt={t.outcomes.alt} position="50% 0" /></section>

      <section className="lilac section"><div className="wrap grid low"><Split text={t.system.title} className="a7" /><p className="lead b5">{t.system.text}</p></div>
        <div className="mt"><Roster items={t.system.items} /></div><Edge to="mist" v={1} /></section>

      <section className="section mist"><div className="wrap">
        <div className="grid low"><Split text={t.measure.title} className="a7" /><p className="lead b5">{t.measure.text}</p></div>
        <div className={s.kinds}>{t.measure.kinds.map((k, n) => (
          <div key={k.name} className={`card ${n ? 'plum' : 'violet'}`}>
            <svg viewBox="0 0 320 130" aria-hidden="true">{n ? <g fill="none" stroke="var(--lilac)" strokeWidth="5" strokeLinejoin="round"><path d="M10 14H150V84H70L40 112V84H10Z" /><path d="M172 34H310V104H284V126L258 104H172Z" stroke="var(--lime)" /></g>
              : [26, 48, 40, 72, 88, 122].map((h, i) => <rect key={i} className={s.barRise} style={{ animationDelay: `${i * 90}ms` }} x={i * 54} y={130 - h} width="42" height={h} fill={i === 5 ? 'var(--lime)' : 'var(--lilac)'} />)}</svg>
            <h3>{k.name}</h3><ul className="pills">{k.items.map((x) => <li key={x} className="pill">{x}</li>)}</ul></div>))}</div>
      </div></section>

      <section className="section cream"><div className="wrap grid mid">
        <div className="a6 txt"><Split text={t.learning.title} /><p className="lead">{t.learning.text}</p></div>
        <div className={`b6 ${s.loop}`}>
          <svg viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke="var(--violet)" strokeWidth="16" strokeLinecap="round">
            {[0, 120, 240].map((d, i) => <motion.path key={d} stroke={['var(--violet)', 'var(--iris)', 'var(--plum)'][i]} d={`M${at(d)}A140 140 0 0 1 ${at(d + 120)}`} initial={still ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.8, delay: i * 0.8, ease: 'linear' }} />)}
            <g className={s.runner}><path d="M200 40C222 52 222 74 200 86C178 74 178 52 200 40Z" transform="rotate(90 200 62)" fill="var(--lime)" stroke="var(--plum)" strokeWidth="4" /></g>
          </svg>
          <p className={s.center}>{t.learning.center}</p>
          <ol>{t.learning.steps.map((x) => <li key={x} className="t2">{x}</li>)}</ol>
        </div>
      </div></section>

      <section className={`violet ${s.cta}`}><div className="wrap"><Split text={t.cta.title} /><p className="lead">{t.cta.text}</p>
        <div className="acts"><Btn to="/donate">{t.cta.donate}</Btn><Btn to="/initiatives" ghost>{t.cta.initiatives}</Btn></div><img className={`fade ${s.lotus}`} src="/images/lotus-5.webp" alt="" loading="lazy" /></div></section>
    </>
  )
}
