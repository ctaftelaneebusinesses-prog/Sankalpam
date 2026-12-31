import { lazy, Suspense, useEffect } from 'react'
import { useReducedMotion } from 'motion/react'
import { useSearchParams } from 'react-router-dom'
import { Field, FormResult, useEnquiry } from '../components/FormResult'
import { Split, TextLink } from '../components/ui'
import { useT } from '../i18n'
import { EMAIL, mailto } from '../lib/submitForm'
import { usePageTitle } from '../lib/usePageTitle'
import { Roster } from '../components/sections'
import s from './Contact.module.css'

const TYPES = ['partnership', 'school', 'community', 'training', 'general', 'volunteering'] as const
type InquiryType = (typeof TYPES)[number]
const isType = (v: string | null): v is InquiryType => TYPES.includes(v as InquiryType)
const Lotus = lazy(() => import('../components/Lotus'))

export default function Contact() {
  const t = useT('contact')
  const { form: c, footer } = useT('common')
  usePageTitle(t.meta.title)
  const still = !!useReducedMotion()
  const query = useSearchParams()[0].get('type')
  const type = isType(query) ? query : ''
  const form = useEnquiry('contact', { name: '', organisation: '', email: '', phone: '', type, message: '' }, ['name', 'email', 'type', 'message'])
  const { set, values: v } = form
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (type) set('type', type) }, [type])
  const f = t.form
  const mail = mailto(f.mailSubject, { [f.name]: v.name, [f.organisation]: v.organisation, [f.email]: v.email, [f.phone]: v.phone, [f.type]: isType(v.type) ? f.types[v.type] : '', [f.message]: v.message })

  return (
    <>
      <section className={`lilac top ${s.hero}`}>
        <div className={s.flower}><Suspense fallback={null}><Lotus still={still} /></Suspense></div>
        <div className={`wrap ${s.heroInner}`}>
          <Split as="h1" text={t.hero.title} /><p className="lead">{t.hero.lead}</p>
          <dl className={s.direct}>
            <div><dt>{t.hero.callLabel}</dt><dd><a className={s.phone} href="tel:+919962881006">+91 99628 81006</a></dd></div>
            <div><dt>{t.hero.emailLabel}</dt><dd><a className="t2" href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          </dl>
        </div>
      </section>

      <section className="section cream">
        <div className={`wrap ${s.write}`}>
          <div className={s.side}>
            <Split text={f.title} />
            <p className="lead">{f.intro}</p>
            <div className={s.place}>
              <h3>{t.place.title}</h3>
              <dl>
                <dt>{t.place.officeLabel}</dt><dd>{t.place.office}</dd>
                <dt>{t.place.areasLabel}</dt><dd>{t.place.areas}</dd>
              </dl>
            </div>
            <p className={s.urgent}>{footer.urgent}</p>
          </div>
          <div className={s.panel}>
            {form.status !== 'sent' && (
              <form className={s.form} onSubmit={form.onSubmit} noValidate>
                <Field form={form} name="name" label={f.name} autoComplete="name" maxLength={120} />
                <Field form={form} name="organisation" label={f.organisation} autoComplete="organization" maxLength={160} />
                <Field form={form} name="email" label={f.email} type="email" autoComplete="email" maxLength={160} />
                <Field form={form} name="phone" label={f.phone} type="tel" autoComplete="tel" maxLength={24} />
                <div className={s.wide}>
                  <Field form={form} name="type" label={f.type} as="select">
                    <option value="" disabled>{f.typePlaceholder}</option>
                    {TYPES.map((k) => <option key={k} value={k}>{f.types[k]}</option>)}
                  </Field>
                </div>
                <div className={s.wide}><Field form={form} name="message" label={f.message} as="textarea" maxLength={1500} /></div>
                <button className={`btn ${s.wide} ${s.submit}`} type="submit" aria-disabled={form.status === 'sending'}>{form.status === 'sending' ? c.sending : f.submit}</button>
              </form>
            )}
            <FormResult status={form.status} mail={mail} />
          </div>
        </div>
      </section>

      <section className="violet section"><div className="wrap grid low">
        <Split text={t.partners.title} className="a7" /><div className="b5 txt"><p className="lead">{t.partners.text}</p><TextLink to="/csr-partnerships">{t.partners.link}</TextLink></div>
      </div><div className="mt"><Roster items={t.partners.list} /></div></section>
    </>
  )
}
