// Times the opening. Works on the finished site as well: set SITE to its address.
import { open, url } from './browser.mjs'
const { browser, context, page } = await open(process.argv[2] ?? 'desktop')
await page.addInitScript(() => {
  window.__m = {}; window.__l = []; window.__log = []
  new PerformanceObserver((l) => l.getEntries().forEach((e) => __l.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true })
  const o = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (t, ...a) { const r = o.call(this, t, ...a); if (/webgl/.test(t) && r && !r.__w) { r.__w = 1; const lp = r.linkProgram.bind(r); r.linkProgram = (p) => { __log.push(Math.round(performance.now())); lp(p) } } return r }
  const see = (k, s) => { if (!__m[k] && document.querySelector(s)) __m[k] = Math.round(performance.now()) }
  const f = () => { see('words', '.hero h1'); see('garage', '.canvas[data-shown="true"]'); see('carReady', '.skip-intro'); if (__m.carReady && !document.querySelector('.skip-intro')) __m.finished ??= Math.round(performance.now()); requestAnimationFrame(f) }; f()
})
if (process.argv[3] === 'slow') { const c = await context.newCDPSession(page); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 75e4 / 8 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }) }
await page.goto(url)
await page.waitForFunction(() => window.__m.finished, null, { timeout: 90000 })
console.log(await page.evaluate(() => JSON.stringify({ ...__m, busy: __l, shaders: __log })))
await browser.close()
