// Checks every page x language x width in headless Chrome (dev server must run on 5173).
// Reports sideways overflow, console errors, broken images, missing alt, h1 count, unnamed controls.
// usage: node scripts/check.mjs [langs=en,te,kn,ta,hi] [widths=360,820,1440] [paths=/,/about]
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const langs = (process.argv[2] || 'en,te,kn,ta,hi').split(','), widths = (process.argv[3] || '360,820,1440').split(',').map(Number)
const paths = (process.argv[4] || '/,/about,/leadership,/our-model,/initiatives,/initiatives/manodaya,/initiatives/manoshiksha,/initiatives/manoraksha,/impact,/events,/csr-partnerships,/contact,/volunteer,/donate,/nope').split(',')
const base = process.env.BASE || 'http://127.0.0.1:5173' // set BASE to check a preview of the production build
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=d3d11', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--remote-debugging-port=0', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'chk-')), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
process.on('exit', () => chrome.kill())
const wsUrl = await new Promise((ok) => { let b = ''; chrome.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]) }) })
const ws = new WebSocket(wsUrl); await new Promise((r) => (ws.onopen = r))
let id = 0; const wait = new Map(), on = new Map()
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const p = wait.get(m.id); wait.delete(m.id); m.error ? p[1](new Error(m.error.message)) : p[0](m.result) } else on.get(m.sessionId)?.(m) }
const send = (method, params = {}, sessionId) => new Promise((a, b) => { wait.set(++id, [a, b]); ws.send(JSON.stringify({ id, method, params, sessionId })) })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const probe = `(() => { const W = innerWidth, o = [];
 if (document.documentElement.scrollWidth > W + 1) o.push('PAGE OVERFLOW ' + document.documentElement.scrollWidth);
 const clipped = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const x = getComputedStyle(p).overflowX; if (x !== 'visible') return true } return false };
 for (const e of document.querySelectorAll('main *, header *, footer *')) { const r = e.getBoundingClientRect(); if (r.width && r.right > W + 2 && !clipped(e) && !e.closest('svg,dialog:not([open])')) { o.push('overflows: ' + e.tagName + '.' + String(e.className).slice(0, 40) + ' ' + Math.round(r.right)); break } }
 for (const e of document.querySelectorAll('main :is(h1,h2,h3,p,li,a,button,dd,dt,label)')) { const c = getComputedStyle(e); if (c.overflow !== 'visible' && c.clipPath === 'none' && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4) && e.clientHeight > 4) { o.push('clipped text: ' + e.textContent.slice(0, 40)); break } }
 const split = new Set(); for (const e of document.querySelectorAll('main *, footer *, header *')) { if (!e.offsetParent) continue; for (const n of e.childNodes) { if (n.nodeType !== 3) continue; for (const m of n.data.matchAll(/[^\\s\\-\\u2013\\u2014\\/\\u200b@.]+/g)) { if (m[0].length < 4) continue; const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const ys = [...r.getClientRects()].filter(x => x.width > 1).map(x => Math.round(x.top)); if (ys.length > 1 && Math.max(...ys) - Math.min(...ys) > 20) split.add(m[0]) } } }
 if (split.size) o.push('split words: ' + [...split].slice(0, 4).join(', '));
 for (const i of document.images) { if (!i.hasAttribute('alt')) o.push('no alt ' + i.src); if (i.complete && !i.naturalWidth) o.push('broken ' + i.src) }
 const h = document.querySelectorAll('h1').length; if (h !== 1) o.push('h1 count ' + h);
 for (const b of document.querySelectorAll('button,a')) if (!b.textContent.trim() && !b.getAttribute('aria-label') && !b.querySelector('img[alt]:not([alt=""])')) o.push('unnamed ' + b.outerHTML.slice(0, 60));
 for (const f of document.querySelectorAll('input,select,textarea')) if (!f.labels?.length && !f.getAttribute('aria-label')) o.push('unlabelled ' + (f.name || f.id));
 return o })()`
const jobs = langs.flatMap((l) => widths.flatMap((w) => paths.map((p) => ({ l, w, p })))), bad = []; let n = 0
async function worker() {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true }), { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true })
  let errs = []; on.set(s, (m) => { if (m.method === 'Runtime.exceptionThrown') errs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description || '').slice(0, 160)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('console ' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 160)) })
  await send('Runtime.enable', {}, s); await send('Page.enable', {}, s)
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, s)
  for (let j; (j = jobs.shift()); ) {
    errs = []; await send('Emulation.setDeviceMetricsOverride', { width: j.w, height: 900, deviceScaleFactor: 1, mobile: false }, s)
    await send('Page.navigate', { url: `${base}${j.p}?lang=${j.l}` }, s)
    for (let i = 0; i < 200; i++) { await sleep(100); const r = await send('Runtime.evaluate', { expression: `document.readyState==='complete' && !!document.querySelector('main h1')` }, s); if (r.result.value) break }
    await sleep(350)
    const r = await send('Runtime.evaluate', { expression: probe, returnByValue: true }, s)
    const o = [...errs, ...(r.result.value || ['probe failed'])]; n++; if (o.length) bad.push(`${j.p} ${j.l} ${j.w}: ${[...new Set(o)].join(' | ')}`)
  }
}
await Promise.all([1, 2, 3, 4].map(worker))
console.log(`${n} page views checked, ${bad.length} with problems`); console.log(bad.sort().join('\n'))
ws.close(); chrome.kill()
