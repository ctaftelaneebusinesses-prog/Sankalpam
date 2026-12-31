import { Field, FormResult, useEnquiry } from '../components/FormResult'
import { Edge, Photo, Reveal, Split, TextLink, Tilt } from '../components/ui'
import { useT } from '../i18n'
import { mailto } from '../lib/submitForm'
import { usePageTitle } from '../lib/usePageTitle'
import { Statement } from '../components/illusions'
import s from './Volunteer.module.css'

const AREAS = ['awareness', 'support', 'events', 'content', 'fundraising', 'training'] as const
type Area = (typeof AREAS)[number]

export default function Volunteer() {
  const t = useT('volunteer')
  const c = useT('common').form
  usePageTitle(t.meta.title)
  const form = useEnquiry('volunteer', { area: '', name: '', email: '', phone: '', city: '', message: '' }, ['area', 'name', 'email', 'phone', 'city'])
  const f = t.form
  const v = form.values
  const mail = mailto(f.mailSubject, { [f.name]: v.name, [f.email]: v.email, [f.phone]: v.phone, [f.city]: v.city, [f.area]: v.area ? f.areas[v.area as Area].name : '', [f.message]: v.message })

  return (
    <>
      <section className={`plum ${s.hero}`}>
        <Photo name="parents-session" alt={t.hero.photoAlt} position="40% 34%" shape="none" eager className={`push ${s.heroPic}`} />
        <div className="wrap txt"><Split as="h1" text={t.hero.title} /><p className="lead">{t.hero.lead}</p><a className="btn" href="#apply"><span>{t.hero.apply}</span></a></div></section>

      <Statement text={t.why.title} />
      <section className="section cream"><div className="wrap">
        <ul className={`mt ${s.why}`}>{t.why.points.map((p, i) => <li key={p.title}><Reveal delay={i * 0.1}><Tilt className="card"><img src={`/images/lotus-${[1, 3, 5][i]}.webp`} alt="" width="900" height="640" loading="lazy" className="fade" /><h3>{p.title}</h3><p>{p.text}</p></Tilt></Reveal></li>)}</ul>
      </div><Edge to="lilac" /></section>

      <section className="lilac section" id="apply">
        <div className="wrap">
          {form.status !== 'sent' && (
            <form className={s.form} onSubmit={form.onSubmit} noValidate>
              <fieldset className={s.areas} aria-describedby={form.errors.area ? 'area-err' : 'area-hint'}>
                <legend><h2>{f.areaTitle}</h2></legend>
                <p id="area-hint" className={s.areaHint}>{f.areaHint}</p>
                {form.errors.area && <p id="area-err" className={s.err}>{c.required}</p>}
                {AREAS.map((k) => (
                  <label key={k} className={s.area}>
                    <input type="radio" name="area" value={k} checked={v.area === k} aria-invalid={!!form.errors.area} onChange={() => form.set('area', k)} />
                    <span><strong className="t2">{f.areas[k].name}</strong><span>{f.areas[k].text}</span></span>
                  </label>
                ))}
              </fieldset>
              <div className={s.panel}>
                <h3>{f.title}</h3>
                <Field form={form} name="name" label={f.name} autoComplete="name" maxLength={120} />
                <Field form={form} name="email" label={f.email} type="email" autoComplete="email" maxLength={160} />
                <Field form={form} name="phone" label={f.phone} type="tel" autoComplete="tel" maxLength={24} />
                <Field form={form} name="city" label={f.city} autoComplete="address-level2" maxLength={120} />
                <Field form={form} name="message" label={f.message} as="textarea" maxLength={1000} />
                <button className="btn" type="submit" aria-disabled={form.status === 'sending'}>{form.status === 'sending' ? c.sending : f.submit}</button>
                <p className={s.review}>{f.review}</p>
                <FormResult status={form.status} mail={mail} />
              </div>
            </form>
          )}
          {form.status === 'sent' && <FormResult status="sent" mail={mail} />}
        </div>
      </section>

      <section className="section cream"><div className="wrap grid low">
        <Split text={t.other.title} className="a7" /><div className="b5 txt"><p className="lead">{t.other.text}</p><p className="acts"><TextLink to="/donate">{t.other.donate}</TextLink><TextLink to="/csr-partnerships">{t.other.partner}</TextLink></p></div>
      </div></section>
    </>
  )
}
