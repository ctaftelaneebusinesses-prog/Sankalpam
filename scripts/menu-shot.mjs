// Opens a nav menu and the mobile sheet, saves shots/menu.png and shots/sheet.png
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'
const c = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'chk-')), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] }); process.on('exit', () => c.kill())
const u = await new Promise((ok) => { let b = ''; c.stderr.on('data', (d) => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]) }) })
const ws = new WebSocket(u); await new Promise((r) => (ws.onopen = r)); let id = 0; const w = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) w.get(m.id)(m.result) }
const send = (method, params = {}, sessionId) => new Promise((a) => { w.set(++id, a); ws.send(JSON.stringify({ id, method, params, sessionId })) }), sleep = (n) => new Promise((r) => setTimeout(r, n))
const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true })
for (const [name, width, height, js, lang] of [['menu', 1280, 720, `document.querySelectorAll('header nav button')[1].click()`, 'en'], ['sheet', 390, 844, `document.querySelector('header button[aria-label]:not(dialog *)').click()`, process.argv[2] || 'en']]) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }, s); await send('Page.navigate', { url: 'http://127.0.0.1:5173/?lang=' + lang }, s); await sleep(4500)
  await send('Runtime.evaluate', { expression: js }, s); await sleep(900); writeFileSync(`shots/${name}.png`, Buffer.from((await send('Page.captureScreenshot', {}, s)).data, 'base64'))
}
ws.close(); c.kill(); process.exit()
