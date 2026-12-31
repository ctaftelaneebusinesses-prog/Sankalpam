import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Languages, Menu, X } from 'lucide-react'
import { LANGS, useLang, useT, type Lang } from '../i18n'
import s from './Nav.module.css'

function LangSelect() {
  const { lang, setLang } = useLang()
  const t = useT('common')
  return (
    <label className={s.lang}>
      <Languages size={18} aria-hidden /><span className={s.sr}>{t.language}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
        {LANGS.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.label}</option>)}
      </select><ChevronDown size={15} aria-hidden />
    </label>
  )
}
export default function Nav() {
  const t = useT('common'), n = t.nav
  const { pathname } = useLocation()
  const [open, setOpen] = useState<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const root = useRef<HTMLElement>(null), dlg = useRef<HTMLDialogElement>(null)
  const groups = [
    { id: 'about', label: n.about, photo: 'founder-college-talk', items: [['/about', n.story, n.storyD], ['/leadership', n.leadership, n.leadershipD]] },
    { id: 'work', label: n.work, photo: 'classroom', items: [['/our-model', n.model, n.modelD], ['/initiatives', n.initiatives, n.initiativesD], ['/initiatives/manodaya', n.manodaya, n.manodayaD], ['/initiatives/manoshiksha', n.manoshiksha, n.manoshikshaD], ['/initiatives/manoraksha', n.manoraksha, n.manorakshaD]] },
    { id: 'impact', label: n.impact, photo: 'school-assembly', items: [['/impact', n.outcomes, n.outcomesD], ['/events', n.events, n.eventsD]] },
    { id: 'involved', label: n.involved, photo: 'training-group', items: [['/volunteer', n.volunteer, n.volunteerD], ['/csr-partnerships', n.partnerships, n.partnershipsD]] },
  ]
  useEffect(() => { setOpen(null); setMobile(false) }, [pathname])
  useEffect(() => {
    const off = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(null) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null) }
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc) }
  }, [])
  useEffect(() => { const d = dlg.current; if (!d) return; if (mobile && !d.open) d.showModal(); if (!mobile && d.open) d.close(); document.body.style.overflow = mobile ? 'hidden' : '' }, [mobile])
  const hover = (id: string | null) => (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setOpen(id) }
  return (
    <header className={s.bar} ref={root}>
      <div className={s.inner}>
        <Link to="/" className={s.logo}><img src="/images/logo.webp" width="720" height="194" alt={t.siteName} /></Link>
        <nav className={s.links} aria-label={t.menu}>
          <NavLink to="/" end className={s.plain}>{n.home}</NavLink>
          {groups.map((g) => (
            <div key={g.id} className={s.group} onPointerEnter={hover(g.id)} onPointerLeave={hover(null)}>
              <button type="button" aria-expanded={open === g.id} aria-controls={`menu-${g.id}`} data-active={g.items.some(([to]) => to === pathname)}
                onClick={(e) => { if (e.detail === 0 || open !== g.id) setOpen(open === g.id ? null : g.id) }}>{g.label}<ChevronDown size={16} aria-hidden /></button>
              {open === g.id && (
                <div className={s.panel} id={`menu-${g.id}`}><div className={s.card}>
                  <ul>{g.items.map(([to, label, d]) => <li key={to}><NavLink to={to} end><b>{label}</b><span>{d}</span></NavLink></li>)}</ul>
                  <img src={`/images/${g.photo}.webp`} alt="" />
                </div></div>
              )}
            </div>
          ))}
          <NavLink to="/contact" className={s.plain}>{n.contact}</NavLink>
        </nav>
        <div className={s.end}><LangSelect /><Link to="/donate" className={`btn ${s.donate}`}><span>{t.donate}</span></Link>
          <button type="button" className={s.burger} aria-label={t.menu} onClick={() => setMobile(true)}><Menu /></button></div>
      </div>
      <dialog ref={dlg} className={s.sheet} aria-label={t.menu} onClose={() => setMobile(false)}>
        <div className={s.sheetTop}><img src="/images/logo-white.webp" width="720" height="194" alt="" /><button type="button" aria-label={t.close} onClick={() => setMobile(false)}><X /></button></div>
        <div className={s.sheetBody}>
          <section><NavLink to="/" end onClick={() => setMobile(false)}>{n.home}</NavLink></section>
          {groups.map((g) => <section key={g.id}><h2>{g.label}</h2><ul>{g.items.map(([to, label]) => <li key={to}><NavLink to={to} end onClick={() => setMobile(false)}>{label}</NavLink></li>)}</ul></section>)}
          <section><NavLink to="/contact" onClick={() => setMobile(false)}>{n.contact}</NavLink></section>
        </div>
      </dialog>
    </header>
  )
}
