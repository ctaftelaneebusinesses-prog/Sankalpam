import { lazy, Suspense, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Btn, Count, Edge, Lit, Ring, Rows, Split, TextLink } from '../components/ui'
import { Blinds, Cubes, Deep, Doors, Programs, Statement } from '../components/illusions'
import s from './Home.module.css'
const Lotus = lazy(() => import('../components/Lotus'))
const Lake = lazy(() => import('../components/Lotus').then((m) => ({ default: m.Lake })))
const PROGRAM_PHOTOS = ['village-meeting', 'classroom', 'training-group']
const DEEP_PHOTOS = [{ name: 'school-assembly', pos: '80% 50%' }, { name: 'parents-session', pos: '40% 30%' }, { name: 'women-conference', pos: '50% 60%' }, { name: 'training-group', pos: '50% 45%' }, { name: 'village-meeting', pos: '50% 60%' }]
const JOIN_PHOTOS = [['school-supplies', '45% 50%'], ['training-group', '50% 40%'], ['training-room', '30% 80%']]
const RING = ['village-meeting', 'village-speaker', 'parents-session', 'women-conference', 'classroom', 'school-supplies', 'training-group', 'village-honour']

/** Night turns to day as you scroll: the lotus opens, lamps come on along the shore, the sun rises. */
function Dawn() {
  const t = useT('home')
  const still = !!useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const out = useTransform(p, [0.16, 0.3], [1, 0]), outY = useTransform(p, [0, 0.3], [0, -110])
  const into = useTransform(p, [0.58, 0.7], [0, 1]), intoY = useTransform(p, [0.58, 0.78], [70, 0])
  const shown = useTransform(p, (v) => (v > 0.31 ? 'hidden' : 'visible'))
  const need = <><p className={s.figure}><Count value={t.need.figure} /></p><p className={`t2 ${s.figureText}`}>{t.need.figureText}</p></>
  return (
    <>
      <section ref={ref} className={still ? s.dawnStill : s.dawn}>
        <div className={s.stage}>
          <Suspense fallback={null}><Lake progress={p} still={still} /><Lotus progress={p} still={still} frame="lake" /></Suspense>
          <motion.div className={`wrap ${s.copy}`} style={still ? undefined : { opacity: out, y: outY, visibility: shown }}>
            <Split as="h1" text={t.hero.title} />
            <p>{t.hero.text}</p><Btn to="/donate">{t.hero.primary}</Btn>
          </motion.div>
          {!still && <motion.div className={`wrap ${s.copy} ${s.second}`} style={{ opacity: into, y: intoY }}>{need}</motion.div>}
        </div>
      </section>
      {still && <section className="section"><div className="wrap">{need}</div></section>}
    </>
  )
}

export default function Home() {
  const t = useT('home'), f = useT('events').field
  usePageTitle(t.meta.title)
  return (
    <>
      <Dawn />

      <Statement text={t.need.title}><p className="lead">{t.need.text}</p><TextLink to="/about">{t.need.link}</TextLink></Statement>
      <section className="section plum"><div className="wrap"><Rows items={t.need.people} /></div></section>

      <Programs title={t.programs.title} items={t.programs.items.map((x, i) => ({ to: `/initiatives/${x.slug}`, name: x.name, meaning: x.meaning, text: x.text, alt: x.alt, photo: PROGRAM_PHOTOS[i], more: t.programs.more }))} />

      <Deep photos={DEEP_PHOTOS} steps={t.model.steps} head={<div className="grid low"><Split text={t.model.title} className="a7" /><div className="b5 txt"><p className="lead">{t.model.text}</p><TextLink to="/our-model">{t.model.link}</TextLink></div></div>} />

      <section className={`plum ${s.founder}`}><div className={`wrap grid ${s.founderIn}`}>
        <div className={s.portrait}><Blinds front="founder-college-talk" back="founder" alt={t.founder.alt} /></div>
        <figure className={s.quote}><blockquote><Lit text={t.founder.quote} className="t1" /></blockquote><figcaption><b className="t2">{t.founder.name}</b><br />{t.founder.role}</figcaption><TextLink to="/leadership">{t.founder.link}</TextLink></figure>
      </div></section>

      <section className={`section mist ${s.field}`}><div className="wrap grid low"><Split text={f.title} className="a7" /></div>
        <div className="mt"><Ring photos={RING.map((name, i) => ({ name, alt: f.photos[i] }))} /></div></section>

      <section className="section cream"><div className="wrap">
        <div className="grid"><Split text={t.targets.title} className={s.modelTitle} /><div className={s.modelText}><p className="lead">{t.targets.text}</p><TextLink to="/impact">{t.targets.link}</TextLink></div></div>
        <div className="mt"><Cubes items={t.targets.items} /></div>
      </div><Edge to="mist" /></section>

      <section className="mist section"><div className="wrap">
        <Split text={t.join.title} className={s.joinTitle} />
        <div className="mt"><Doors items={t.join.items.map((x, i) => ({ ...x, photo: JOIN_PHOTOS[i][0], pos: JOIN_PHOTOS[i][1] }))} /></div>
      </div></section>
    </>
  )
}
