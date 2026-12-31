export const EMAIL = 'reach@sankalpammind.org'
const endpoint = import.meta.env.VITE_FORMS_ENDPOINT as string | undefined
/**
 * Sends a form to VITE_FORMS_ENDPOINT. Resolves 'sent' ONLY after the server confirms.
 * 'unconfigured' = no endpoint yet: show the mailto fallback, never a thank-you.
 */
export async function submitForm(form: string, data: Record<string, string>): Promise<'sent' | 'failed' | 'unconfigured'> {
  if (!endpoint) return 'unconfigured'
  try {
    const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ form, ...data }) })
    return r.ok ? 'sent' : 'failed'
  } catch { return 'failed' }
}
export const mailto = (subject: string, data: Record<string, string>) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(Object.entries(data).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n'))}`
