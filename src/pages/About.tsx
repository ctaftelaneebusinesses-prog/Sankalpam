import type { CSSProperties } from 'react'
import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Btn, Depth, Edge, Lens, Lit, Photo, Scrub, Split, TextLink } from '../components/ui'
import { Collage, Focus, Roster } from '../components/sections'
import s from './About.module.css'

export default function About() {
  const t = useT('about')
  usePageTitle(t.meta.title)
  return (
    <>
      <section className="lilac section top"><div className="wrap grid mid">
        <div className="a7 txt"><Split as="h1" text={t.hero.title} /><p className="lead">{t.hero.text}</p></div>
        <div className="b5"><Collage alt={t.hero.alt} photos={[{ name: 'founder-college-talk', position: '58% 20%' }, { name: 'school-assembly', position: '80% 50%' }, { name: 'village-honour', position: '45% 50%' }]} /></div>
      </div><Edge to="cream" /></section>

      <section className="section cream"><div className="wrap grid mid">
        <Depth name="classroom" alt={t.story.alt} position="0% 50%" ratio="4 / 5" className="a5" />
        <div className="b6 txt"><Split text={t.story.title} /><Lit text={t.story.big} className="t2" /><p className="lead">{t.story.text}</p></div>
      </div></section>

      <section className="plum section"><div className="wrap">
        <Split text={t.need.title} className={s.needTitle} />
        {/* each worry hangs on a longer thread than the last: what goes unsupported grows heavier */}
        <Scrub><p className={s.head}>{t.need.faceHead}</p><ul className={s.hang}>{t.need.pairs.map((p, i) => (
          <li key={p.face} style={{ '--i': i } as CSSProperties}><div><p className="t2">{p.face}</p><p className={s.short}>{t.need.becomesShort}</p><p>{p.becomes}</p></div></li>))}</ul></Scrub>
        <Lit text={t.need.close} className={`t1 ${s.close}`} />
      </div><Edge to="cream" v={1} /></section>

      <section className="section cream"><Focus title={t.approach.title} text={t.approach.intro} items={t.approach.items} /></section>

      <Lens name="village-meeting" alt={t.approach.alt} position="50% 60%"><h2 className="t2">{t.vision.title}</h2><Split as="p" text={t.vision.text} className={`t1 ${s.vision}`} /></Lens>
      <section className={`plum section ${s.mission}`}><div className="wrap">
        <h2 className="t2">{t.mission.title}</h2><p className="lead">{t.mission.intro}</p>
        <ol className={s.path}>{t.mission.items.map((i, n) => <li key={i} style={{ '--i': n } as CSSProperties} className="t2">{i}</li>)}</ol>
      </div></section>

      <section className="lilac section"><div className="wrap"><Split text={t.principles.title} className={s.needTitle} /></div><div className="mt"><Roster items={t.principles.items} /></div><Edge to="cream" v={2} /></section>

      <section className="section cream"><div className="wrap grid mid">
        <Photo name="field-team" alt={t.align.alt} ratio="1 / 1" position="35% 60%" className="a5" />
        <div className="b6 txt"><Split text={t.align.title} /><p className="lead">{t.align.text}</p>
          <div className={`card mist ${s.model}`}><h3>{t.align.modelTitle}</h3><p>{t.align.modelText}</p><div className="acts"><Btn to="/our-model">{t.align.cta}</Btn><TextLink to="/leadership">{t.align.team}</TextLink></div></div></div>
      </div></section>
    </>
  )
}
