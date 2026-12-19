// Checks how the home page behaves in real Chrome. Needs `npm run dev` running. Run with: npm run test:home
import { live3d, open, spin, url } from './browser.mjs'
const results = []
const check = (name, ok, detail = '') => { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', name, detail) }
const at = (page) => page.evaluate(() => ({ p: +noctra.live.p.toFixed(2), target: +noctra.live.target.toFixed(2), y: Math.round(scrollY) }))
const settle = async (page) => { await page.waitForTimeout(2600); await page.waitForFunction(() => Math.abs(noctra.live.p - noctra.live.target) < 0.01, null, { timeout: 15000 }) }
const real = (list) => [...new Set(list)].filter((x) => !/X4122|DevTools|THREE.Clock|^info/.test(x))

{ // ---------------- desktop
  const { browser, page, problems } = await open('desktop')
  const outside = []
  page.on('request', (r) => { if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) outside.push(r.url()) })
  await page.goto(url)
  await live3d(page); await page.waitForSelector('.skip-intro')
  check('Skip intro button appears', await page.getByRole('button', { name: 'Skip intro' }).isVisible())
  await page.getByRole('button', { name: 'Skip intro' }).click()
  check('Title shows after skipping', await page.locator('.hero .words').getAttribute('data-on') === 'true')
  await page.waitForTimeout(6000) // the drive-through cars load now; a pause in this test would look like a second push
  await page.mouse.move(700, 500)
  for (const expected of [1, 2, 3]) {
    await spin(page, 40, 400, 12)
    await settle(page)
    const a = await at(page)
    check(`Hard flick lands on stop ${expected}, not past it`, Math.abs(a.target - expected) < 0.05, JSON.stringify(a))
  }
  await spin(page, 40, -400, 12)
  await settle(page)
  check('Hard flick backwards goes back one stop', Math.abs((await at(page)).target - 2) < 0.05, JSON.stringify(await at(page)))
  for (const [expected, dir] of [[3, 1], [4, 1], [3, -1], [2, -1]]) {
    const before = (await at(page)).p
    await spin(page, 1, 100 * dir, 0); await page.waitForTimeout(250)
    const soon = Math.abs((await at(page)).p - before)
    await settle(page)
    check(`One wheel click goes to stop ${expected}, and starts at once`, (await at(page)).target === expected && soon > 0.15, `moved ${soon.toFixed(2)} in the first quarter second`)
  }
  await spin(page, 3, 100, 260); await settle(page)
  check('Three separate clicks go three stops, none lost', (await at(page)).target === 5, JSON.stringify(await at(page)))
  await spin(page, 3, -100, 260); await settle(page)
  await page.keyboard.press('ArrowDown'); await settle(page)
  check('An arrow key goes one stop', (await at(page)).target === 3, JSON.stringify(await at(page)))
  await page.keyboard.press('ArrowUp'); await settle(page)
  // a trackpad flick: many small events that fade out
  for (const d of [4, 12, 30, 60, 80, 75, 66, 58, 50, 43, 37, 32, 27, 23, 20, 17, 14, 12, 10, 8, 7, 6, 5, 4, 3, 3, 2, 2, 1, 1]) await spin(page, 1, d, 16)
  await settle(page)
  check('One trackpad flick goes one stop', (await at(page)).target === 3, JSON.stringify(await at(page)))
  // no jumps: story position must move smoothly during a flick
  await page.evaluate(() => { window.__p = []; const f = () => { __p.push(noctra.live.p); requestAnimationFrame(f) }; f() })
  await spin(page, 40, 400, 12)
  await settle(page)
  const jump = await page.evaluate(() => Math.max(...__p.slice(1).map((v, i) => Math.abs(v - __p[i]))))
  const back = await page.evaluate(() => Math.min(...__p.slice(1).map((v, i) => v - __p[i])))
  check('3D never jumps or twitches backwards in a flick', jump < 0.13 && back > -0.002, `biggest step ${jump.toFixed(3)} of a stop, backwards ${back.toFixed(4)}`)
  // paint
  await page.getByRole('button', { name: 'Paint' }).click(); await settle(page)
  await page.locator('.paints label').nth(4).click(); await page.waitForTimeout(1700)
  check('Picking blue works', await page.locator('.paints strong').innerText() === 'Harbour blue')
  await page.keyboard.press('ArrowLeft')
  check('Arrow keys change the colour', await page.locator('.paints strong').innerText() === 'Cedar green')
  await page.getByRole('button', { name: 'Opening' }).click(); await settle(page)
  check('Colour choice stays at the opening', await page.evaluate(() => noctra.paintStore.get()) === 'green')
  await page.evaluate(() => document.activeElement.blur())
  await page.keyboard.press('End'); await settle(page)
  check('End key reaches the ending', await page.locator('.ending .button').isVisible() && (await at(page)).target === 12, JSON.stringify(await at(page)))
  await page.waitForTimeout(1500)
  check('Main 3D pauses at the ending', await page.evaluate(() => noctra.live.paused))
  await page.keyboard.press('Home'); await settle(page)
  check('Home key returns to the start', (await at(page)).y === 0)
  // tab order reaches each passing car with its words visible
  await page.locator('.passing a').first().focus(); await page.keyboard.press('Tab'); await settle(page)
  check('Tabbing to a car shows that car', await page.evaluate(() => getComputedStyle(document.activeElement.closest('li')).opacity) === '1', await page.evaluate(() => document.activeElement.innerText.split('\n')[0]))
  check('No sideways scrolling', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  check('No requests to other websites', outside.length === 0, outside.slice(0, 3).join())
  check('No browser errors', real(problems).length === 0, real(problems).slice(0, 3).join(' | '))
  // graphics context lost
  await page.evaluate(() => document.querySelector('.canvas canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await page.waitForTimeout(800)
  check('Losing the 3D switches to still pictures', await page.locator('.home').getAttribute('data-live') === 'false')
  await browser.close()
}
{ // ---------------- phone
  const { browser, context, page, problems } = await open('phone')
  await page.goto(url); await live3d(page); await page.getByRole('button', { name: 'Skip intro' }).tap(); await page.waitForTimeout(500)
  const cdp = await context.newCDPSession(page)
  // A real finger flick: touch down, a few quick moves, lift while still moving.
  const swipe = async (distance, ms) => {
    const from = distance < 0 ? 680 : 160, steps = 8
    const point = (y) => [{ x: 300, y }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(from) })
    for (let i = 1; i <= steps; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(from + (distance * i) / steps) }); await page.waitForTimeout(ms / steps) }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  for (const expected of [1, 2, 3]) {
    await swipe(-520, 60); await settle(page)
    const a = await at(page)
    check(`Fast swipe lands on stop ${expected}`, Math.abs(a.target - expected) < 0.05, JSON.stringify(a))
  }
  await swipe(520, 60); await settle(page)
  check('Fast swipe back lands on stop 2', Math.abs((await at(page)).target - 2) < 0.05, JSON.stringify(await at(page)))
  await page.getByRole('button', { name: 'Menu' }).tap()
  check('Menu opens', await page.locator('#main-menu').getByRole('link', { name: 'Sell your car' }).isVisible())
  await page.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '/menu.png' : undefined })
  await page.keyboard.press('Escape')
  check('Escape closes the menu', !(await page.locator('#main-menu').isVisible()))
  check('Three cars on phones', await page.locator('.passing li').count() === 3)
  check('Phone: no sideways scrolling', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const small = await page.evaluate(() => [...document.querySelectorAll('.bar a, .bar button, .words .button, .paints label')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 24).map((e) => e.innerText))
  check('Phone: buttons are big enough to tap', small.length === 0, small.join())
  check('Phone: no browser errors', real(problems).length === 0, real(problems).slice(0, 3).join(' | '))
  await browser.close()
}
for (const size of ['desktop', 'phone']) for (const [name, options, block] of [['animations off', { reducedMotion: 'reduce' }], ['3D switched off', { args: ['--disable-3d-apis'] }], ['3D model missing', {}, true]]) {
  const { browser, page, problems } = await open(size, options)
  if (block) await page.route('**/models/hero*', (r) => r.abort())
  await page.goto(url); await page.waitForTimeout(block ? 6000 : 1500)
  const hidden = await page.evaluate(() => [...document.querySelectorAll('.words h1, .words h2, .words h3, .words p, .words li, .ending h2')].filter((e) => { for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).opacity === '0' || getComputedStyle(n).visibility === 'hidden') return true }).length)
  const state = await page.evaluate(() => ({ live: document.querySelector('.home').dataset.live, canvases: document.querySelectorAll('canvas').length, stills: document.querySelectorAll('.still').length }))
  check(`${size}, ${name}: still pictures with all text`, state.live === 'false' && hidden === 0 && state.canvases === 0 && state.stills === 6, JSON.stringify({ ...state, hidden }))
  if (name === 'animations off') {
    check(`${size}, ${name}: no errors`, real(problems).length === 0, real(problems).join(' | '))
    if (process.env.SHOTS) { for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += 600) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(80) } await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: `${process.env.SHOTS}/still-${size}.png`, fullPage: true }) }
  }
  await browser.close()
}
console.log(`${results.filter(Boolean).length} of ${results.length} passed`)
process.exit(results.every(Boolean) ? 0 : 1)
