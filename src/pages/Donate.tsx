import { lazy, Suspense, useCallback, useEffect, useState, type FormEvent } from 'react'
import { useMotionValue, useReducedMotion } from 'motion/react'
import { Field, FormResult, useEnquiry } from '../components/FormResult'
import { Btn, Depth, Split } from '../components/ui'
import { useT } from '../i18n'
import { mailto } from '../lib/submitForm'
import { usePageTitle } from '../lib/usePageTitle'
import { Focus } from '../components/sections'
import s from './Donate.module.css'

const Lotus = lazy(() => import('../components/Lotus'))
const AMOUNTS = [500, 1000, 2500, 5000, 10000]
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

function DonationForm({ onAmount }: { onAmount: (n: number) => void }) {
  const t = useT('donate').form
  const c = useT('common').form
  const [preset, setPreset] = useState(1000)
  const [custom, setCustom] = useState('')
  const [badAmount, setBadAmount] = useState(false)
  const form = useEnquiry('donate', { name: '', email: '', phone: '' }, ['name', 'email', 'phone'])
  const amount = custom ? Number(custom) : preset
  useEffect(() => onAmount(amount), [amount, onAmount])
  const impact = { 500: t.impact.a500, 1000: t.impact.a1000, 5000: t.impact.a5000 }[amount] ?? t.impact.other

  // PAYMENTS: this is the only step to replace. When a payment account exists, open the checkout here
  // with `amount` and `form.values`, and reword t.notice and t.submit.
  const complete = () => form.send({ amount: String(amount), currency: 'INR' })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const bad = amount < 1
    setBadAmount(bad)
    if (form.status !== 'sending' && form.validate(e.currentTarget, bad)) void complete()
  }
  const v = form.values
  const mail = mailto(t.mailSubject, { [t.amount]: rupees(amount), [t.name]: v.name, [t.email]: v.email, [t.phone]: v.phone })

  if (form.status === 'sent') return <FormResult status="sent" mail={mail} />
  return (
    <form className={s.form} onSubmit={onSubmit} noValidate>
      <h2 className="t2">{t.title}</h2>
      <div className={s.chosen} aria-live="polite">
        <p className={s.figure} data-long={amount > 99999 || undefined}>{rupees(amount)}</p>
        <p className={s.impact}>{impact}</p>
      </div>
      <fieldset className={s.amounts}>
        <legend className={s.hidden}>{t.amountGroup}</legend>
        {AMOUNTS.map((n) => (
          <label key={n}>
            <input type="radio" name="amount" value={n} checked={!custom && preset === n} onChange={() => { setPreset(n); setCustom(''); setBadAmount(false) }} />
            <span>{rupees(n)}</span>
          </label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="f-custom">{t.custom}</label>
        <input id="f-custom" inputMode="numeric" autoComplete="off" value={custom} aria-invalid={badAmount} aria-describedby={badAmount ? 'f-custom-err' : undefined}
          onChange={(e) => { setCustom(e.target.value.replace(/\D/g, '').slice(0, 8)); setBadAmount(false) }} />
        {badAmount && <p id="f-custom-err" className="err">{t.badAmount}</p>}
      </div>
      <h3>{t.detailsTitle}</h3>
      <Field form={form} name="name" label={t.name} autoComplete="name" maxLength={120} />
      <div className={s.pair}>
        <Field form={form} name="email" label={t.email} type="email" autoComplete="email" maxLength={160} />
        <Field form={form} name="phone" label={t.phone} type="tel" autoComplete="tel" maxLength={24} />
      </div>
      <p className={s.notice}>{t.notice}</p>
      <button className="btn" type="submit" aria-disabled={form.status === 'sending'}>{form.status === 'sending' ? c.sending : t.submit}</button>
      <FormResult status={form.status} mail={mail} />
    </form>
  )
}

export default function Donate() {
  const t = useT('donate')
  usePageTitle(t.meta.title)
  const still = !!useReducedMotion()
  // The flower opens with the gift: closed at nothing, full at ₹10,000.
  const open = useMotionValue(0.35)
  const [bloom, setBloom] = useState(0.35)
  const onAmount = useCallback((n: number) => { const v = Math.min(0.12 + Math.sqrt(Math.min(n, 10000) / 10000) * 0.88, 1); open.set(v); setBloom(v) }, [open])
  return (
    <>
      <section className={`plum top ${s.hero}`}><div className={`wrap ${s.heroGrid}`}>
        <div className={s.intro}><Split as="h1" text={t.hero.title} /><p className="lead">{t.hero.lead}</p>
          <div className={s.flower}><Suspense fallback={null}><Lotus key={still ? bloom : 'live'} progress={open} still={still} /></Suspense></div></div>
        <div className={s.panel}><DonationForm onAmount={onAmount} /></div>
      </div></section>

      <section className="section cream"><Focus title={t.enables.title} text={t.enables.text} items={t.enables.list} />
        <div className="wrap grid mt">
        <Depth name="classroom" alt={t.hero.photoAlt} position="0% 40%" ratio="16/9" className="a7" />
        <div className={`b5 card mist ${s.trust}`}><h3>{t.trust.title}</h3><p>{t.trust.text}</p></div>
      </div></section>

      <section className={s.ways}>
        <div className="lilac"><Split text={t.ways.volunteerTitle} /><p>{t.ways.volunteerText}</p><Btn to="/volunteer">{t.ways.volunteerLink}</Btn></div>
        <div className="violet"><Split text={t.ways.partnerTitle} /><p>{t.ways.partnerText}</p><Btn to="/contact?type=partnership">{t.ways.partnerLink}</Btn></div>
      </section>
    </>
  )
}
