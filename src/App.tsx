import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { useT } from './i18n'
import { usePageTitle } from './lib/usePageTitle'
import Nav from './components/Nav'
import Footer from './components/Footer'
import { Btn, Split, useLivelyButtons } from './components/ui'
import Home from './pages/Home'
const About = lazy(() => import('./pages/About'))
const Leadership = lazy(() => import('./pages/Leadership'))
const Model = lazy(() => import('./pages/Model'))
const Initiatives = lazy(() => import('./pages/Initiatives'))
const Program = lazy(() => import('./pages/Program'))
const Impact = lazy(() => import('./pages/Impact'))
const Events = lazy(() => import('./pages/Events'))
const Partnerships = lazy(() => import('./pages/Partnerships'))
const Contact = lazy(() => import('./pages/Contact'))
const Volunteer = lazy(() => import('./pages/Volunteer'))
const Donate = lazy(() => import('./pages/Donate'))

function NotFound() {
  const t = useT('common').notFound
  usePageTitle(t.title)
  return <section className="lilac section top" style={{ minHeight: '100vh' }}><div className="wrap grid" style={{ alignItems: 'center' }}>
    <div style={{ gridColumn: '1/8' }}><Split as="h1" text={t.title} /><p className="lead" style={{ margin: '24px 0 36px' }}>{t.text}</p><Btn to="/">{t.back}</Btn></div>
    <div style={{ gridColumn: '8/-1' }}><img src="/images/lotus-1.webp" alt="" /></div></div></section>
}
export default function App() {
  const { pathname, hash } = useLocation()
  const t = useT('common')
  useLivelyButtons()
  useEffect(() => { if (!hash) window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname, hash])
  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <Nav />
      <main id="main" tabIndex={-1} style={{ outline: 'none', minHeight: '70vh' }}>
        <Suspense fallback={<div style={{ minHeight: '100vh' }} aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/leadership" element={<Leadership />} />
            <Route path="/our-model" element={<Model />} />
            <Route path="/initiatives" element={<Initiatives />} />
            <Route path="/initiatives/:slug" element={<Program />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/events" element={<Events />} />
            <Route path="/csr-partnerships" element={<Partnerships />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/volunteer" element={<Volunteer />} />
            <Route path="/donate" element={<Donate />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
