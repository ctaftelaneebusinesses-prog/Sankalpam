import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import common from './locales/en/common'
import home from './locales/en/home'
import about from './locales/en/about'
import leadership from './locales/en/leadership'
import model from './locales/en/model'
import initiatives from './locales/en/initiatives'
import impact from './locales/en/impact'
import events from './locales/en/events'
import partnerships from './locales/en/partnerships'
import contact from './locales/en/contact'
import volunteer from './locales/en/volunteer'
import donate from './locales/en/donate'

const en = { common, home, about, leadership, model, initiatives, impact, events, partnerships, contact, volunteer, donate }
type Dict = typeof en
export type Lang = 'en' | 'te' | 'kn' | 'ta' | 'hi'
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'hi', label: 'हिन्दी' },
]
// Each locales/<lang>/<namespace>.ts default-exports the same shape as the English file.
const files = import.meta.glob<{ default: unknown }>('./locales/{te,kn,ta,hi}/*.ts')
const cache: Partial<Record<Lang, Dict>> = { en }

async function load(lang: Lang): Promise<Dict> {
  if (cache[lang]) return cache[lang]
  const dict: Record<string, unknown> = { ...en }
  await Promise.all(
    Object.entries(files).filter(([p]) => p.startsWith(`./locales/${lang}/`)).map(async ([p, get]) => {
      dict[p.split('/').pop()!.replace('.ts', '')] = (await get()).default
    }),
  )
  return (cache[lang] = dict as Dict)
}

const isLang = (v: string | null): v is Lang => LANGS.some((l) => l.code === v)
function initial(): Lang {
  const q = new URLSearchParams(location.search).get('lang')
  if (isLang(q)) return q
  try { const s = localStorage.getItem('lang'); if (isLang(s)) return s } catch { /* storage blocked */ }
  return 'en'
}

const Ctx = createContext<{ lang: Lang; dict: Dict; setLang: (l: Lang) => void }>({ lang: 'en', dict: en, setLang: () => {} })

export function I18nProvider({ children }: { children: ReactNode }) {
  const [want, setWant] = useState<Lang>(() => (document.documentElement.lang = initial()) as Lang) // type sizes depend on :lang, so set it before the first paint
  const [cur, setCur] = useState<{ lang: Lang; dict: Dict } | null>(want === 'en' ? { lang: 'en', dict: en } : null)
  useEffect(() => {
    let live = true
    load(want).then((dict) => { if (!live) return; document.documentElement.lang = want; setCur({ lang: want, dict }) }, () => live && setCur((c) => c ?? { lang: 'en', dict: en }))
    return () => { live = false }
  }, [want])
  useEffect(() => { if (cur) document.documentElement.lang = cur.lang }, [cur])
  const setLang = (l: Lang) => { setWant(l); try { localStorage.setItem('lang', l) } catch { /* storage blocked */ } }
  if (!cur) return null
  return <Ctx.Provider value={{ ...cur, setLang }}>{children}</Ctx.Provider>
}
export const useLang = () => { const { lang, setLang } = useContext(Ctx); return { lang, setLang } }
/** const t = useT('home') -> t.hero.title (fully typed) */
export function useT<K extends keyof Dict>(ns: K): Dict[K] { return useContext(Ctx).dict[ns] }
