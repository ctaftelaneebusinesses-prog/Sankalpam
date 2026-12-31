import { Link } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import { useT } from '../i18n'
import { EMAIL } from '../lib/submitForm'
import { Btn, Scrub } from './ui'
import s from './Footer.module.css'

export default function Footer() {
  const t = useT('common'), n = t.nav, f = t.footer
  const cols: [string, string[][]][] = [
    [n.about, [['/about', n.story], ['/leadership', n.leadership], ['/impact', n.outcomes], ['/events', n.events]]],
    [n.work, [['/our-model', n.model], ['/initiatives', n.initiatives], ['/initiatives/manodaya', n.manodaya], ['/initiatives/manoshiksha', n.manoshiksha], ['/initiatives/manoraksha', n.manoraksha]]],
    [f.involved, [['/donate', t.donate], ['/volunteer', n.volunteer], ['/csr-partnerships', n.partnerships], ['/contact', n.contact]]],
  ]
  return (
    <footer className={`night ${s.foot}`}>
      {/* night falls again, but this time every lamp is lit */}
      <Scrub className={s.scene} to="end end"><img src="/images/lake-night.webp" alt="" loading="lazy" />
        <div className={`wrap ${s.close}`}><p className="t1">{f.line}</p><div className="acts"><Btn to="/donate">{t.donate}</Btn><Btn to="/contact" ghost>{n.contact}</Btn></div></div></Scrub>
      <div className="wrap">
        <div className={s.top}>
          <div className={s.brand}><Link to="/"><img src="/images/logo-white.webp" width="720" height="194" alt={t.siteName} loading="lazy" /></Link><p>{f.place}</p>
            <address><a href="tel:+919962881006" aria-label={`${f.phone}: +91 99628 81006`}><Phone size={18} aria-hidden />+91 99628 81006</a><a href={`mailto:${EMAIL}`} aria-label={`${f.email}: ${EMAIL}`}><Mail size={18} aria-hidden />{EMAIL}</a></address></div>
          {cols.map(([title, links]) => <nav key={title} aria-label={title}><h2>{title}</h2><ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul></nav>)}
        </div>
        {/* the two helpline numbers can be tapped to call */}
        <p className={s.urgent}>{f.urgent.split(/(112|14416)/).map((x, i) => (i % 2 ? <a key={i} href={`tel:${x}`}>{x}</a> : x))}</p>
        <div className={s.base}><p>© {new Date().getFullYear()} {t.siteName}</p><ul><li>{f.reg}</li><li>{f.tax}</li></ul></div>
      </div>
    </footer>
  )
}
