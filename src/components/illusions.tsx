/** One optical illusion per section. All are driven by scroll, stay readable, and hold still for reduced motion. */
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { Btn, Count, Scrub, Split } from './ui'
import './illusions.css'
const vars = (o: Record<string, string | number>) => o as CSSProperties

/** One large statement, always whole and readable; its words settle in softly. */
export function Statement({ text, children }: { text: string; children?: ReactNode }) {
  return <section className="section mist say"><div className="wrap"><Split text={text} />{children}</div></section>
}

type Facet = { to: string; name: string; meaning: string; text: string; photo: string; alt: string; more: string }
/** The programs, one at a time: the next photo wipes up over the last while its text changes beside it. */
export function Programs({ title, items }: { title: string; items: Facet[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const [cur, setCur] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setCur(Math.min(items.length - 1, Math.max(0, Math.floor(v * items.length)))))
  const pic = (x: Facet) => <img src={`/images/${x.photo}.webp`} alt={x.alt} loading="lazy" />
  return (
    <div ref={ref} className={`progs ${still ? 'progsStill' : ''}`}><div className="progsIn"><div className="wrap progsGrid">
      <h2 className="t2">{title}</h2>
      <ul>{items.map((x, i) => <li key={x.to} data-on={still || cur === i}>{still && pic(x)}<h3 className="progsName">{x.name}</h3><p className="t2">{x.meaning}</p><p className="lead">{x.text}</p><Btn to={x.to}>{x.more}</Btn></li>)}</ul>
      {!still && <div className="progsPics">{items.map((x, i) => <div key={x.to} data-on={cur >= i}>{pic(x)}</div>)}</div>}
    </div></div></div>
  )
}

const DEEP = 4.2
function Layer({ z, k, photo }: { z: MotionValue<number>; k: number; photo: { name: string; pos?: string } }) {
  const scale = useTransform(z, (v) => 1.24 * Math.pow(DEEP, v - k))
  const visibility = useTransform(z, (v) => (v - k > 1.25 || v - k < -2.6 ? 'hidden' : 'visible'))
  return <motion.div className="deepPic" style={{ scale, visibility, zIndex: k }}><img src={`/images/${photo.name}.webp`} alt="" loading="lazy" style={{ objectPosition: photo.pos }} /></motion.div>
}
function Caption({ z, k, last, children }: { z: MotionValue<number>; k: number; last: boolean; children: ReactNode }) {
  const opacity = useTransform(z, (v) => { const d = v - k; return last && d > 0 ? 1 : Math.max(0, 1 - Math.max(0, Math.abs(d) - 0.16) * 4.5) })
  const y = useTransform(z, (v) => (k - v) * 170)
  return <motion.li style={{ opacity, y }}>{children}</motion.li>
}
/** Endless zoom: every picture is a window inside the one before it. */
export function Deep({ head, steps, photos }: { head: ReactNode; steps: { name: string; text: string }[]; photos: { name: string; pos?: string }[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const z = useTransform(scrollYProgress, (v) => v * (steps.length - 1) * 1.04)
  if (still) return <div className="deepStill"><div className="wrap">{head}<ol>{steps.map((s, i) => <li key={s.name}><img src={`/images/${photos[i].name}.webp`} alt="" loading="lazy" /><h3>{s.name}</h3><p>{s.text}</p></li>)}</ol></div></div>
  return (
    <><div className="deepHead"><div className="wrap">{head}</div></div>
      <div ref={ref} className="deep" style={{ height: `${steps.length * 95}vh` }}><div className="deepIn">
        {photos.map((p, k) => <Layer key={p.name} z={z} k={k} photo={p} />)}
        <div className="deepShade" /><div className="wrap deepText"><ol>{steps.map((s, k) => <Caption key={s.name} z={z} k={k} last={k === steps.length - 1}><h3 className="t1">{s.name}</h3><p className="t2">{s.text}</p></Caption>)}</ol></div>
      </div></div></>
  )
}

/** Turning blinds: one picture on the front of the slats, another on the back. */
export function Blinds({ front, back, alt, slats = 11 }: { front: string; back: string; alt: string; slats?: number }) {
  return (
    <Scrub className="blinds" from="start 0.9" to="end 0.6"><div role="img" aria-label={alt} className="blindsIn">
      {Array.from({ length: slats }, (_, i) => <div key={i} className="slat" style={vars({ '--i': i, '--n': slats })}>
        <span><img src={`/images/${front}.webp`} alt="" loading="lazy" /></span><span><img src={`/images/${back}.webp`} alt="" loading="lazy" /></span></div>)}
    </div></Scrub>
  )
}

/** Tumbling blocks: three diamonds read as a cube, and half a turn makes the same cube cave inwards. */
export function Cubes({ items }: { items: { n: string; label: string }[] }) {
  return <Scrub className="cubes"><dl>{items.map((x, i) => <div key={x.label} style={vars({ '--i': i })}><div className="cube" aria-hidden="true"><i /><i /><i /></div><dt>{x.label}</dt><dd><Count value={x.n} /></dd></div>)}</dl></Scrub>
}

/** Doors on hinges that swing open as they come into view, and wider for the pointer. */
export function Doors({ items }: { items: { to: string; name: string; text: string; photo: string; pos?: string }[] }) {
  return <div className="doors3"><ul>{items.map((x, i) => (
    <li key={x.to} style={vars({ '--i': i })}><Scrub className="door"><Link to={x.to}><img src={`/images/${x.photo}.webp`} alt="" loading="lazy" style={{ objectPosition: x.pos }} />
      <span className="leafDoor" aria-hidden="true" /><span className="leafDoor" aria-hidden="true" />
      <span className="doorText"><strong className="t1">{x.name}</strong><span>{x.text}</span><ArrowUpRight size={38} aria-hidden /></span></Link></Scrub></li>))}</ul></div>
}
