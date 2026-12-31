import { ArrowDown } from 'lucide-react'
import { Btn, Edge, Photo, Reveal, Split, TextLink, Tilt } from '../components/ui'
import { PROGRAMS } from '../data/programs'
import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Curtain, Thread } from '../components/sections'
import s from './Initiatives.module.css'

export default function Initiatives() {
  const t = useT('initiatives')
  usePageTitle(t.meta.title)
  return (
    <>
      <section className="plum section top"><div className="wrap">
        <div className="grid low"><Split as="h1" text={t.hero.title} className="a8" /><p className="lead b4">{t.hero.lead}</p></div>
        <nav aria-label={t.hero.jump}><ul className={s.doors}>{PROGRAMS.map(({ slug, photos }) => (
          <li key={slug}><a href={`#${slug}`}><Photo name={photos[1].name} alt="" position={photos[1].position} shape="none" className={`push ${s.doorPic}`} eager /><strong className="t2">{t.programs[slug].name}</strong><span>{t.programs[slug].meaning}</span><ArrowDown size={26} aria-hidden /></a></li>))}</ul></nav>
      </div></section>

      <Curtain>{PROGRAMS.map(({ slug, photos }, i) => {
        const p = t.programs[slug]
        return (
          <section key={slug} id={slug} className={`${s.band} ${i % 2 ? s.flip : ''}`}>
            <Photo name={photos[0].name} alt={p.alts[0]} position={photos[0].position} shape="none" className={`push ${s.photo}`} />
            <div className={`wrap ${s.in}`}><Reveal><Tilt className={`glass ${s.pane}`}><p>{p.tagline}</p><h2>{p.name}</h2><p className="t2">{p.meaning}</p><p>{p.text}</p><Btn to={`/initiatives/${slug}`}>{p.link}</Btn></Tilt></Reveal></div>
          </section>)
      })}</Curtain>

      <section className="section lilac"><div className="wrap">
        <div className="grid low"><Split text={t.together.title} className="a7" /><p className="lead b5">{t.together.text}</p></div>
        <Thread items={PROGRAMS.map(({ slug, photos }) => ({ name: t.programs[slug].name, role: t.programs[slug].role, photo: photos[2].name, alt: t.programs[slug].alts[2], position: photos[2].position }))} />
        <div className={s.result}><p className="t2">{t.together.result}</p><TextLink to="/our-model">{t.together.model}</TextLink></div>
      </div><Edge to="cream" /></section>

      <section className="section cream"><div className="wrap grid low">
        <div className="a7 txt"><Split text={t.cta.title} /><p className="lead">{t.cta.text}</p></div>
        <div className="b5 acts"><Btn to="/csr-partnerships">{t.cta.partner}</Btn><Btn to="/volunteer" ghost>{t.cta.volunteer}</Btn></div>
      </div></section>
    </>
  )
}
