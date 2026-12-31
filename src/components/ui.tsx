import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight } from 'lucide-react'

const vars = (o: Record<string, string | number>) => o as CSSProperties

/** Gentle rise when scrolled into view. Use on groups, not on every element. */
export function Reveal({ children, delay = 0, className, style }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties }) {
  const still = useReducedMotion()
  if (still) return <div className={className} style={style}>{children}</div>
  return (
    <motion.div className={className} style={style} initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}>{children}</motion.div>
  )
}
/** Heading whose letters arrive one by one. Indic scripts move word by word, because splitting
 *  their letters into separate boxes would break the joined forms. */
export function Split({ as: Tag = 'h2', text, className = '', id, pic }: { pic?: string; as?: 'h1' | 'h2' | 'h3' | 'p'; text: string; className?: string; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.3 })
  return (
    <Tag ref={ref} id={id} className={`split ${seen ? 'in' : ''} ${pic ? 'ink' : ''} ${className}`} style={pic ? vars({ '--pic': `url(/images/${pic}.webp)` }) : undefined}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">{text.split(' ').map((w, i) => (
        <span key={i}>{i > 0 && ' '}<span className="w"><span className="c" style={vars({ '--i': i })}>{w}</span></span></span>
      ))}</span>
    </Tag>
  )
}
function Word({ p, a, b, children }: { p: MotionValue<number>; a: number; b: number; children: string }) {
  return <motion.span style={{ opacity: useTransform(p, [a, b], [0.28, 1]) }}>{children} </motion.span>
}
/** Text that lights up word by word as it is scrolled through. */
export function Lit({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.55'] })
  const words = text.split(' ')
  return <p ref={ref} className={className}>{still ? text : words.map((w, i) => <Word key={i} p={scrollYProgress} a={i / words.length} b={(i + 1) / words.length}>{w}</Word>)}</p>
}
/** Sets --p (0..1) on its element while it passes through the screen, for scroll-linked CSS. */
export function Scrub({ children, className, from = 'start 0.9', to = 'end 0.6' }: { children: ReactNode; className?: string; from?: 'start 0.9' | 'start start'; to?: 'end 0.6' | 'end end' | 'end start' }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: [from, to] })
  useEffect(() => {
    const el = ref.current!
    if (still) { el.style.setProperty('--p', '1'); return }
    el.style.setProperty('--p', String(scrollYProgress.get()))
    return scrollYProgress.on('change', (v) => el.style.setProperty('--p', v.toFixed(4)))
  }, [scrollYProgress, still])
  return <div ref={ref} className={className}>{children}</div>
}
/** Pane of glass that leans toward the pointer. */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const set = (x: number, y: number) => { const s = ref.current!.style; s.setProperty('--ry', `${(x - 0.5) * 14}deg`); s.setProperty('--rx', `${(0.5 - y) * 12}deg`); s.setProperty('--gx', `${x * 100}%`); s.setProperty('--gy', `${y * 100}%`) }
  return <div ref={ref} className={`tilt ${className}`} onPointerLeave={() => set(0.5, 0.5)}
    onPointerMove={(e) => { if (still || e.pointerType !== 'mouse') return; const r = ref.current!.getBoundingClientRect(); set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) }}>{children}</div>
}
/** Counts every number inside a string up to its value: "1,000–1,500", "3,000+". */
export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const still = useReducedMotion()
  const seen = useInView(ref, { once: true, amount: 0.6 })
  useEffect(() => {
    const el = ref.current!
    if (still) return
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = seen ? Math.min((now - t0) / 1400, 1) : 0, e = 1 - Math.pow(1 - k, 4)
      el.textContent = value.replace(/\d[\d,]*/g, (m) => Math.round(Number(m.replaceAll(',', '')) * e).toLocaleString('en-IN'))
      if (k === 1) el.textContent = value
      else if (seen) raf = requestAnimationFrame(tick)
    }
    tick(t0)
    return () => { cancelAnimationFrame(raf); el.textContent = value }
  }, [seen, still, value])
  return <><span className="sr">{value}</span><span ref={ref} aria-hidden="true">{value}</span></>
}
/** The camera moves into a photo: a small leaf opens until the picture fills the screen, then the words arrive. */
export function Lens({ name, alt, position, children }: { name: string; alt: string; position?: string; children: ReactNode }) {
  return <Scrub className="lens" from="start start" to="end end"><div className="lensIn"><div className="lensPic"><img src={`/images/${name}.webp`} alt={alt} loading="lazy" style={{ objectPosition: position }} /></div><div className="wrap lensText">{children}</div></div></Scrub>
}
/** Eight photos on a ring in space, turned by the scroll. */
export function Ring({ photos }: { photos: { name: string; alt: string }[] }) {
  return <Scrub className="ring" from="start 0.9" to="end start"><ul>{photos.map((p, i) => <li key={p.name} style={vars({ '--i': i })}><img src={`/images/${p.name}.webp`} alt={p.alt} loading="lazy" decoding="async" /></li>)}</ul></Scrub>
}
/** Photo that travels slower than the page, so it sits behind its frame. */
export function Depth({ className = '', ...p }: Parameters<typeof Photo>[0]) {
  return <Scrub className={className} from="start 0.9" to="end start"><Photo {...p} className="para" /></Scrub>
}
/** Photo filling its box. shape: leaf = brand leaf corners, petal = cut to the logo petal. */
export function Photo({ name, alt, ratio, shape = 'leaf', className = '', position, eager }: { name: string; alt: string; ratio?: string; shape?: 'leaf' | 'leaf-sm' | 'none'; className?: string; position?: string; eager?: boolean }) {
  return (
    <div className={`photo ${className}`} style={{ aspectRatio: ratio, borderRadius: shape === 'none' ? 0 : `var(--${shape})` }}>
      <img src={`/images/${name}.webp`} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'sync' : 'async'} style={{ objectPosition: position }} />
    </div>
  )
}
export function Btn({ to, children, ghost }: { to: string; children: ReactNode; ghost?: boolean }) {
  return <Link to={to} className={`btn ${ghost ? 'ghost' : ''}`}><span>{children}</span><ArrowRight size={20} aria-hidden /></Link>
}
export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="link">{children}<ArrowRight size={18} aria-hidden /></Link>
}
/** One petal from the logo, as a flat decorative shape. */
export function Petal({ className, style, color = 'var(--iris)' }: { className?: string; style?: CSSProperties; color?: string }) {
  return <svg className={className} style={style} viewBox="0 0 100 160" aria-hidden="true"><path d="M50 0C88 42 100 98 50 160C0 98 12 42 50 0Z" fill={color} /></svg>
}
const EDGES = ['M0 60C240 0 480 0 760 44C1040 88 1240 70 1440 20V100H0Z', 'M0 20C200 80 420 90 700 50C980 10 1200 10 1440 64V100H0Z', 'M0 70C360 70 420 6 720 6S1080 70 1440 70V100H0Z']
/** Hill line that hands one colour field over to the next. Place last inside a section. */
export function Edge({ to, v = 0 }: { to: string; v?: 0 | 1 | 2 }) {
  return <svg className="edge" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path d={EDGES[v]} fill={`var(--${to})`} /></svg>
}
/** Statements cut like gem facets: each swings up on its edge, then a glint runs across it. */
export function Rows({ items, className = '' }: { items: string[]; className?: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.2 })
  return <ul ref={ref} className={`rows ${seen ? 'on' : ''} ${className}`}>{items.map((x, i) => <li key={x} style={vars({ '--i': i })}><span>{x}</span></li>)}</ul>
}
/** Every .btn answers the pointer: it leans in, its light follows, and a press lets petals go. */
export function useLivelyButtons() {
  const still = useReducedMotion()
  useEffect(() => {
    if (still) return
    let last: HTMLElement | null = null
    const drop = () => { if (last) { last.style.removeProperty('--tx'); last.style.removeProperty('--ty') } last = null }
    const move = (e: PointerEvent) => {
      const b = e.pointerType === 'mouse' && e.target instanceof Element ? e.target.closest<HTMLElement>('.btn') : null
      if (b !== last) drop()
      if (!b) return
      last = b
      const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      b.style.setProperty('--x', `${x}px`); b.style.setProperty('--y', `${y}px`)
      b.style.setProperty('--tx', `${(x / r.width - 0.5) * 10}px`); b.style.setProperty('--ty', `${(y / r.height - 0.5) * 8}px`)
    }
    const press = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest('.btn')) return
      for (let i = 0; i < 9; i++) {
        const p = document.createElement('i'), a = (i / 9) * Math.PI * 2, d = 46 + Math.random() * 44
        p.className = 'burst'; p.style.left = `${e.clientX}px`; p.style.top = `${e.clientY}px`; document.body.append(p)
        p.animate([{ transform: `translate(-50%,-50%) rotate(${a}rad) scale(.3)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * d - 6}px,${Math.sin(a) * d + 14}px) rotate(${a + 2}rad) scale(1)`, opacity: 0 }], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => p.remove()
      }
    }
    document.addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerdown', press)
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerdown', press); drop() }
  }, [still])
}
