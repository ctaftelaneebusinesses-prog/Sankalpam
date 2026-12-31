import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Btn, Edge, Photo, Split } from '../components/ui'
import { PROGRAMS } from '../data/programs'
import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Ledger, Reel } from '../components/sections'
import s from './Program.module.css'

export default function Program() {
  const { slug } = useParams()
  const t = useT('initiatives')
  const at = PROGRAMS.findIndex((p) => p.slug === slug)
  const cur = PROGRAMS[at]
  usePageTitle(cur ? t.programs[cur.slug].name : t.meta.title)
  if (!cur) return <Navigate to="/initiatives" replace />

  const p = t.programs[cur.slug]
  const next = PROGRAMS[(at + 1) % PROGRAMS.length]
  const photo = (n: number, className: string) => <Photo name={cur.photos[n].name} alt={p.alts[n]} position={cur.photos[n].position} className={className} eager={n === 0} />
  return (
    <div key={cur.slug} className={s[cur.slug]}>
      <section className={`plum ${s.hero}`}>
        {photo(0, `push ${s.heroPic}`)}
        <div className="wrap">
          <div className="txt"><p className={s.tag}>{p.tagline}</p><Split as="h1" text={p.name} className={s.name} /><p className="t2">{p.meaning}</p><p className="lead">{p.text}</p></div>
        </div><Edge to="cream" v={at as 0 | 1 | 2} /></section>

      <section className="mist"><Reel title={t.labels.interventions} items={p.interventions} photo={cur.photos.at(-1)!.name} position={cur.photos.at(-1)!.position} /></section>

      <section className="section cream"><div className="wrap grid mid">
        <Split text={p.headline} className="a8" />
        {photo(1, `a6 ${s.reachPhoto}`)}
        <div className="b6 txt"><h3 className={s.reachTitle}>{t.labels.reaches}</h3><div className={s.full}><Ledger items={p.reaches} tick /></div></div>
      </div><Edge to={cur.slug === 'manoshiksha' ? 'lilac' : 'plum'} /></section>

      {cur.slug === 'manoshiksha' && (
        <section className="lilac section"><div className="wrap grid mid">
          <div className="a7 txt"><Split text={t.focus.title} /><p className="lead">{t.focus.text}</p><Ledger items={t.focus.items} tick /><p>{t.focus.note}</p></div>
          {photo(2, `b5 ${s.focusPhoto}`)}
        </div><Edge to="plum" v={1} /></section>)}

      <section className="plum section"><div className="wrap">
        <Split text={t.labels.outcomes} />
        <ul className={s.outs}>{p.outcomes.map((i) => <li key={i} className="card t2">{i}</li>)}</ul>
        {cur.slug !== 'manoshiksha' && <div className={s.outPhotos}>{photo(2, '')}{cur.photos[3] && photo(3, '')}</div>}
      </div></section>

      <section className="section cream"><div className="wrap grid low">
        <div className="a7 txt"><Split text={t.cta.title} /><p className="lead">{t.cta.text}</p></div>
        <div className="b5 acts"><Btn to="/csr-partnerships">{t.cta.partner}</Btn><Btn to="/volunteer" ghost>{t.cta.volunteer}</Btn></div>
      </div></section>

      <Link to={`/initiatives/${next.slug}`} className={`lilac ${s.next}`}><span className="wrap grid mid">
        <span className="a7"><span>{t.labels.next}</span><strong className="t1">{t.programs[next.slug].name} <ArrowRight aria-hidden /></strong><span>{t.programs[next.slug].tagline}</span></span>
        <span className={`b5 ${s.nextPic}`}><Photo name={next.photos[0].name} alt="" position={next.photos[0].position} className="push" /></span></span></Link>
    </div>
  )
}
