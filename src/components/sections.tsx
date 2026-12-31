/** Signature sections of the inner pages. Every line of text stays whole, in reading order and legible at all times. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { Photo, Scrub, Split } from './ui'
import './sections.css'
const vars = (o: Record<string, string | number>) => o as CSSProperties
const src = (name: string) => `/images/${name}.webp`

/** Index of the list item nearest the middle of the screen. */
function useCurrent() {
  const ref = useRef<HTMLUListElement>(null)
  const [cur, setCur] = useState(0)
  useEffect(() => {
    const items = [...ref.current!.children]
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setCur(items.indexOf(e.target)) }), { rootMargin: '-46% 0px -46% 0px' })
    items.forEach((x) => io.observe(x))
    return () => io.disconnect()
  }, [])
  return { ref, cur, setCur }
}

/** Large statements read one at a time beside a heading that stays put. */
export function Focus({ title, text, items }: { title: string; text?: string; items: string[] }) {
  const { ref, cur, setCur } = useCurrent()
  return (
    <div className="wrap focus"><div className="focusHead"><div className="txt"><Split text={title} />{text && <p className="lead">{text}</p>}</div></div>
      <ul ref={ref}>{items.map((x, i) => <li key={x} data-on={cur === i} onPointerEnter={() => setCur(i)}>{x}</li>)}</ul></div>
  )
}

/** One photo and a list: with each line the camera moves to another part of the same picture. */
export function Camera({ title, text, items, photo, alt, position, flip }: { title: string; text?: string; items: string[]; photo: string; alt: string; position?: string; flip?: boolean }) {
  const { ref, cur, setCur } = useCurrent()
  return (
    <div className={`wrap camera ${flip ? 'flip' : ''}`}>
      <div className="cameraPic"><div data-shot={cur % 5}><img src={src(photo)} alt={alt} loading="lazy" style={{ objectPosition: position }} /></div></div>
      <div className="cameraText"><Split text={title} />{text && <p className="lead">{text}</p>}
        <ul ref={ref}>{items.map((x, i) => <li key={x} data-on={cur === i} onPointerEnter={() => setCur(i)}><span>{x}</span></li>)}</ul></div>
    </div>
  )
}

/** Cards that slide past as windows onto one photo, which itself stands still behind them. */
export function Reel({ title, items, photo, position }: { title: string; items: string[]; photo: string; position?: string }) {
  return (
    <Scrub className="reel" from="start start" to="end end"><div className="reelIn" style={vars({ '--n': items.length })}>
      <div className="wrap"><Split text={title} /></div>
      <ul className="wrap">{items.map((x, i) => <li key={x} style={vars({ '--i': i })}><img src={src(photo)} alt="" loading="lazy" style={{ objectPosition: position }} /><span className="t2">{x}</span></li>)}</ul>
    </div></Scrub>
  )
}

/** Plain ruled list. The rules draw themselves; with `tick`, so does a check mark on each line. */
export function Ledger({ items, tick }: { items: readonly string[]; tick?: boolean }) {
  const ref = useRef<HTMLUListElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.2 })
  return <ul ref={ref} className={`ledger ${seen ? 'on' : ''}`}>{items.map((x, i) => <li key={x} style={vars({ '--i': i })}>
    {tick && <svg viewBox="0 0 32 32" aria-hidden="true"><path pathLength="1" d="M5 17.5 13 25 27 8" /></svg>}<span>{x}</span></li>)}</ul>
}

/** Names set large, one after another, each underlined as the section is read. */
export function Roster({ items }: { items: string[] }) {
  return <Scrub className="roster"><ul className="wrap">{items.map((x, i) => <li key={x} style={vars({ '--i': i, '--n': items.length })}><span>{x}</span></li>)}</ul></Scrub>
}

/** Three photos carried by one unbroken line. */
export function Thread({ items }: { items: { name: string; role: string; photo: string; alt: string; position?: string }[] }) {
  const still = useReducedMotion()
  return (
    <Scrub className="thread">
      <svg viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-140 120C40 -10 120 20 200 160S430 400 600 260 830 20 1000 160 1180 400 1340 230" style={still ? { strokeDashoffset: 0 } : undefined} /></svg>
      <ul>{items.map((x) => <li key={x.name}><Photo name={x.photo} alt={x.alt} position={x.position} shape="none" className="threadPic" /><h3>{x.name}</h3><p>{x.role}</p></li>)}</ul>
    </Scrub>
  )
}

/** Three photos at different depths, drifting apart as the page moves. The first carries the description. */
export function Collage({ photos, alt }: { photos: { name: string; position?: string }[]; alt: string }) {
  return <Scrub className="collage" from="start start" to="end start">{photos.map((p, i) => <Photo key={p.name} name={p.name} alt={i ? '' : alt} position={p.position} eager shape={i ? 'leaf-sm' : 'leaf'} />)}</Scrub>
}

/** Wraps full-height bands so each slides over the one before it. */
export const Curtain = ({ children }: { children: ReactNode }) => <div className="curtain">{children}</div>
