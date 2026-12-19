// Opens the installed Chrome for screenshots and tests.
import { chromium } from 'playwright-core'
export const sizes = { desktop: [1440, 900], tablet: [820, 1180], phone: [390, 844] }
export const url = process.env.SITE ?? 'http://localhost:5199/'
export async function open(size, options = {}) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', ...(options.args ?? [])] })
  const [width, height] = sizes[size]
  const touch = size !== 'desktop'
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: options.scale ?? (touch ? 2 : 1), reducedMotion: options.reducedMotion ?? 'no-preference' })
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => { if (['error', 'warning', 'info'].includes(m.type())) problems.push(m.type() + ': ' + m.text()) })
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  page.on('requestfailed', (r) => problems.push('failed: ' + r.url()))
  return { browser, context, page, problems }
}
/** Turns the wheel like a real mouse: the clicks keep coming at their own pace, even if the page is busy. */
export async function spin(page, clicks, size, gap) {
  page.cdp ??= await page.context().newCDPSession(page)
  const sent = []
  for (let i = 0; i < clicks; i++) {
    sent.push(page.cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 500, deltaX: 0, deltaY: size, timestamp: Date.now() / 1000 }))
    await new Promise((r) => setTimeout(r, gap))
  }
  await Promise.all(sent)
}
export const live3d = (page) => page.waitForSelector('.canvas[data-shown="true"]', { timeout: 60000 })
