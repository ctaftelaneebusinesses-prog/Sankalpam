import { useT } from '../i18n'
import { usePageTitle } from '../lib/usePageTitle'
import { Btn, Edge, Photo, Split, TextLink, Tilt } from '../components/ui'
import { Blinds } from '../components/illusions'
import { Camera, Ledger, Reel } from '../components/sections'
import s from './Partnerships.module.css'

const CONTACT = '/contact?type=partnership'

export default function Partnerships() {
  const t = useT('partnerships')
  usePageTitle(t.meta.title)
  const m = t.models
  return (
    <>
      <section className={`plum ${s.hero}`}>
        <Photo name="training-room" alt={t.hero.alt} eager shape="none" position="40% 70%" className={`push ${s.heroPic}`} />
        <div className="wrap"><Tilt className={`glass ${s.pane}`}><Split as="h1" text={t.hero.title} /><p>{t.hero.text}</p>
          <div className="acts"><Btn to={CONTACT}>{t.hero.button}</Btn><a className="link" href="#compliance">{t.hero.link}</a></div></Tilt></div></section>

      <section className="lilac section"><Camera title={t.who.title} items={t.who.items} photo="women-conference" alt="" position="50% 60%" /></section>

      <section className="section cream"><div className="wrap">
        <div className="grid low"><Split text={m.title} className="a7" /><p className="lead b5">{m.text}</p></div>
        <ul className={`mt ${s.models}`}>{m.items.map((x) => <li key={x.name} className="card"><h3>{x.name}</h3><p>{x.basis}</p><TextLink to={x.to}>{x.link}</TextLink></li>)}</ul>
      </div></section>

      <section className="mist"><Reel title={t.value.title} items={t.value.items} photo="village-meeting" position="30% 50%" /></section>

      <section className="section cream"><div className="wrap grid mid">
        <div className="a5"><Blinds front="training-group" back="founder-college-talk" alt={t.offer.alt} slats={9} /></div>
        <div className="b6 txt"><Split text={t.offer.title} /><div className={s.full}><Ledger items={t.offer.items} tick /></div></div>
      </div><Edge to="plum" /></section>

      <section className="plum section" id="compliance"><div className="wrap">
        <Split text={t.compliance.title} />
        <div className="grid mt">
          <div className="a5"><h3 className={s.sub}>{t.compliance.reportsTitle}</h3><Ledger items={t.compliance.reports} tick /></div>
          <Tilt className={`b6 ${s.deed}`}><h3>{t.compliance.factsTitle}</h3><dl>{t.compliance.facts.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
            <TextLink to="/leadership">{t.compliance.governance}</TextLink></Tilt>
        </div>
      </div></section>

      <section className="lilac section"><div className="wrap grid low">
        <Split text={t.cta.title} className="a7" /><div className="b5 txt"><p className="lead">{t.cta.text}</p><div className="acts"><Btn to={CONTACT}>{t.cta.button}</Btn><Btn to="/impact" ghost>{t.cta.targets}</Btn></div></div>
      </div></section>
    </>
  )
}
