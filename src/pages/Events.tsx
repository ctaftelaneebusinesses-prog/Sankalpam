import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useLang, useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Btn, Edge, Ring, Split } from '../components/ui'
import s from './Events.module.css'

// Rows of the photo wall; each photo's width / height keeps a row level without cropping.
const PHOTOS = [
  ['village-meeting', 1600, 900], ['village-speaker', 900, 1600], ['parents-session', 1290, 1000],
  ['women-conference', 1600, 902], ['classroom', 1382, 1800], ['school-supplies', 960, 640],
  ['training-group', 1280, 720], ['village-honour', 1600, 900],
] as const
const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7]]
/** The newest events are set large; older ones fold into compact rows. */
const LARGE = 3

function EventDate({ iso }: { iso: string }) {
  const { lang } = useLang()
  // A date-only string is UTC midnight, so format in UTC: the day never shifts.
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(`${lang}-IN`, { ...o, timeZone: 'UTC' }).format(new Date(iso))
  return <time dateTime={iso} className={s.date}><span className={s.day}>{f({ day: 'numeric' })}</span> <span className={s.month}>{f({ month: 'long', year: 'numeric' })}</span></time>
}

function Lightbox({ index, setIndex }: { index: number | null; setIndex: (i: number | null) => void }) {
  const t = useT('events').field
  const { close } = useT('common')
  const ref = useRef<HTMLDialogElement>(null)
  const open = index !== null
  useEffect(() => {
    if (!open) return
    const d = ref.current!
    d.showModal()
    const scroll = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = scroll; d.close() }
  }, [open])
  const go = (n: number) => index !== null && setIndex((index + n + PHOTOS.length) % PHOTOS.length)
  return (
    <dialog ref={ref} className={s.box} aria-label={t.viewer} onClose={() => setIndex(null)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
      onClick={(e) => { if (e.target === e.currentTarget) setIndex(null) }}>
      {index !== null && <>
        <img src={`/images/${PHOTOS[index][0]}.webp`} alt="" width={PHOTOS[index][1]} height={PHOTOS[index][2]} />
        <div className={s.bar}>
          <p aria-live="polite">{t.photos[index]}</p>
          <div>
            <button type="button" onClick={() => go(-1)} aria-label={t.previous}><ArrowLeft aria-hidden /></button>
            <button type="button" onClick={() => go(1)} aria-label={t.next}><ArrowRight aria-hidden /></button>
            <button type="button" onClick={() => setIndex(null)} aria-label={close}><X aria-hidden /></button>
          </div>
        </div>
      </>}
    </dialog>
  )
}

export default function Events() {
  const t = useT('events')
  usePageTitle(t.meta.title)
  const [photo, setPhoto] = useState<number | null>(null)
  const events = [...t.events].sort((a, b) => b.date.localeCompare(a.date))
  return (
    <>
      <section className={`mist top ${s.hero}`}>
        <div className="wrap grid low"><Split as="h1" text={t.hero.title} pic="women-conference" className={`a8 ${s.big}`} /><p className="lead b4">{t.hero.text}</p></div>
        <Ring photos={PHOTOS.map(([name], i) => ({ name, alt: t.field.photos[i] }))} />
        <Edge to="cream" /></section>

      <section className={`section cream ${s.list}`}><div className="wrap">
        <Split text={t.list.title} />
        <ol>{events.map((e, i) => {
          const large = i < LARGE
          return (
            <li key={e.date + e.title} className={large ? s.large : s.small}>
              <EventDate iso={e.date} />
              <div className={s.what}><h3 className="t2">{e.title}</h3><p>{e.place}</p></div>
              <div className={s.story}>
                <p>{e.text[0]}</p>
                {large ? e.text.slice(1).map((p) => <p key={p}>{p}</p>)
                  : e.text.length > 1 && <details><summary>{t.list.more}</summary>{e.text.slice(1).map((p) => <p key={p}>{p}</p>)}</details>}
              </div>
            </li>)
        })}</ol>
      </div></section>

      <section className="mist section"><div className="wrap">
        <div className={`grid low ${s.fieldTop}`}><Split text={t.field.title} className="a7" /><p className="lead b5">{t.field.text}</p></div>
        <div className={s.wall}>{ROWS.map((row) => (
          <div key={row[0]} className={s.row}>{row.map((i) => {
            const [name, w, h] = PHOTOS[i]
            return (
              <button key={name} type="button" aria-haspopup="dialog" onClick={() => setPhoto(i)} data-wide={w / h > 1.6 || undefined} style={{ flexGrow: w / h, aspectRatio: `${w}/${h}` }}>
                <img src={`/images/${name}.webp`} alt={t.field.photos[i]} width={w} height={h} loading="lazy" decoding="async" />
              </button>)
          })}</div>))}</div>
      </div></section>
      <Lightbox index={photo} setIndex={setPhoto} />

      <section className="lilac section"><div className="wrap grid low">
        <Split text={t.cta.title} className="a7" /><div className="b5 txt"><p className="lead">{t.cta.text}</p><Btn to="/contact">{t.cta.button}</Btn></div>
      </div></section>
    </>
  )
}
