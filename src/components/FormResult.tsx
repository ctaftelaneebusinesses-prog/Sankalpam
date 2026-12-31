import { useEffect, useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from 'react'
import { useT } from '../i18n'
import { EMAIL, submitForm } from '../lib/submitForm'
import s from './FormResult.module.css'

type Values = Record<string, string>
type ErrorKind = 'required' | 'badEmail' | 'badPhone'
export type FormStatus = 'idle' | 'sending' | 'sent' | 'failed' | 'unconfigured'

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
/** Indian 10-digit numbers with or without +91 / 0, or an international number written with +. */
const isPhone = (v: string) => { const n = v.replace(/[\s().-]/g, ''); return /^(\+?91|0)?\d{10}$/.test(n) || /^\+(?!91)\d{8,15}$/.test(n) }

/** Values, validation and sending for one enquiry form. Typed values survive a failed attempt. */
export function useEnquiry(form: string, initial: Values, required: string[]) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<Record<string, ErrorKind | undefined>>({})
  const [status, setStatus] = useState<FormStatus>('idle')
  const set = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e))
  }
  /** Marks problems and focuses the first one. */
  const validate = (el: HTMLFormElement, extraInvalid = false) => {
    const next: Record<string, ErrorKind> = {}
    for (const [k, raw] of Object.entries(values)) {
      const v = raw.trim()
      if (!v) { if (required.includes(k)) next[k] = 'required' }
      else if (k === 'email' && !isEmail(v)) next[k] = 'badEmail'
      else if (k === 'phone' && !isPhone(v)) next[k] = 'badPhone'
    }
    setErrors(next)
    const ok = !Object.keys(next).length && !extraInvalid
    if (!ok) requestAnimationFrame(() => el.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
    return ok
  }
  const send = async (extra: Values = {}) => {
    setStatus('sending')
    const data = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]))
    setStatus(await submitForm(form, { ...data, ...extra }))
  }
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status !== 'sending' && validate(e.currentTarget)) void send()
  }
  return { values, errors, status, set, validate, send, onSubmit }
}
type Enquiry = ReturnType<typeof useEnquiry>

type FieldProps = { form: Enquiry; name: string; label: string; hint?: string; children?: ReactNode; as?: 'input' | 'textarea' | 'select' }
  & Pick<ComponentProps<'input'>, 'type' | 'autoComplete' | 'inputMode' | 'maxLength'>
/** A labelled control with its inline error. */
export function Field({ form, name, label, hint, children, as: Tag = 'input', ...rest }: FieldProps) {
  const messages = useT('common').form
  const error = form.errors[name]
  const id = `f-${name}`
  const described = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const props = {
    id, name, value: form.values[name], 'aria-invalid': !!error, 'aria-describedby': described,
    onChange: (e: { target: { value: string } }) => form.set(name, e.target.value),
  }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {Tag === 'select' ? <select {...props}>{children}</select>
        : Tag === 'textarea' ? <textarea {...props} rows={5} maxLength={rest.maxLength} />
        : <input {...props} {...rest} />}
      {hint && <p id={`${id}-hint`} className={s.hint}>{hint}</p>}
      {error && <p id={`${id}-err`} className="err">{messages[error]}</p>}
    </div>
  )
}

/** Outcome of a submit. Takes focus when it appears. Thanks the person only after the server confirmed. */
export function FormResult({ status, mail }: { status: FormStatus; mail: string }) {
  const t = useT('common').form
  const ref = useRef<HTMLDivElement>(null)
  const shown = status === 'sent' || status === 'failed' || status === 'unconfigured'
  useEffect(() => { if (shown) ref.current?.focus() }, [shown])
  if (!shown) return null
  return (
    <div ref={ref} tabIndex={-1} role={status === 'failed' ? 'alert' : 'status'} className={s.result}>
      {status === 'sent' && <><p className={s.title}>{t.sentTitle}</p><p>{t.sentText}</p></>}
      {status === 'unconfigured' && <><p className={s.title}>{t.fallbackTitle}</p><p>{t.fallbackText}</p></>}
      {status === 'failed' && <p>{t.failed}</p>}
      {status !== 'sent' && <><a className={s.open} href={mail}>{t.openEmail}</a><p className={s.address}>{EMAIL}</p></>}
    </div>
  )
}
