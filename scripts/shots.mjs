// Full-page screenshots after scrolling like a visitor (so lazy photos and reveals load).
// usage: node scripts/shots.mjs <lang> <width> <outPrefix> /path1 /path2 ...   -> shots/<outPrefix>-<path>.png
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'
const [lang, width, prefix, ...paths] = process.argv.slice(2)
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'chk-')), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] }); process.on('exit', () => c.kill())
const u = await new Promise((ok) => { let b = ''; c.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]) }) })
const ws = new WebSocket(u); await new Promise((r) => (ws.onopen = r)); let id = 0; const w = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) w.get(m.id)(m.result) }
const send = (method, params = {}, sessionId) => new Promise((a) => { w.set(++id, a); ws.send(JSON.stringify({ id, method, params, sessionId })) }), sleep = (n) => new Promise((r) => setTimeout(r, n))
await Promise.all([0, 1, 2].map(async (k) => {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true }), { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true })
  const ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, s)).result?.value
  for (let i = k; i < paths.length; i += 3) {
    await send('Emulation.setDeviceMetricsOverride', { width: +width, height: 900, deviceScaleFactor: 1, mobile: false }, s)
    await send('Page.navigate', { url: `http://127.0.0.1:5173${paths[i]}?lang=${lang}` }, s)
    for (let n = 0; n < 80; n++) { await sleep(100); if (await ev(`!!document.querySelector('main h1')`)) break }
    await sleep(500)
    const bad = await ev(`(async()=>{document.documentElement.style.scrollBehavior='auto';for(let y=0;y<document.body.scrollHeight;y+=450){scrollTo(0,y);await new Promise(r=>setTimeout(r,110))}await new Promise(r=>setTimeout(r,900));const b=[...document.images].filter(i=>i.offsetParent&&!(i.complete&&i.naturalWidth)).map(i=>i.src);scrollTo(0,0);await new Promise(r=>setTimeout(r,200));return b})()`)
    const h = await ev('document.body.scrollHeight'), r = await send('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: +width, height: h, scale: 1 } }, s)
    const f = `shots/${prefix}${paths[i].replaceAll('/', '-')}.png`; writeFileSync(f, Buffer.from(r.data, 'base64')); console.log(f, h, bad?.length ? 'UNLOADED ' + bad : 'photos ok')
  }
}))
ws.close(); c.kill(); process.exit()
