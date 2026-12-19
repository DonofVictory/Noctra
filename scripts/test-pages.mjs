// Checks every page except the home page in real Chrome. Needs `npm run dev` running. Run with: npm run test:pages
// Set SHOTS to a folder to also save screenshots.
import { open, sizes, url } from './browser.mjs'
const results = []
const check = (name, ok, detail = '') => { results.push(!!ok); console.log(ok ? 'PASS' : 'FAIL', name, detail) }
const real = (list) => [...new Set(list)].filter((x) => !/X4122|DevTools|THREE.Clock|WEBGL_lose|failed: .*\/(\.vite|src)\/|^info/.test(x))
const names = async (page) => { await page.waitForTimeout(200); return page.locator('.car-list strong').allInnerTexts() }
const shot = (page, name, fullPage = true) => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage })

{ // ---------------- everything works, desktop
  const { browser, page, problems } = await open('desktop')
  const outside = [], sent = []
  page.on('request', (r) => {
    if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) outside.push(r.url())
    if (r.method() !== 'GET') sent.push(r.url())
  })
  await page.goto(url + 'cars')
  check('12 cars listed', (await names(page)).length === 12)
  const choose = (label, value) => page.getByRole('combobox', { name: label, exact: true }).selectOption(value)
  await choose('Fuel', 'Electric'); await page.waitForTimeout(200)
  check('Electric shows exactly the electric cars', (await names(page)).sort().join() === 'Ohmaro Glide,Pipkin Dot', (await names(page)).join())
  check('The number of results is shown', await page.getByText('2 cars', { exact: true }).isVisible())
  await page.locator('.car-list a').first().click()
  await page.waitForSelector('h1')
  check('Opening a car starts at the top', await page.evaluate(() => scrollY) === 0)
  await page.goBack()
  check('Back keeps the filter', (await names(page)).length === 2 && page.url().includes('fuel=Electric'))
  await choose('Make', 'Aurel'); await page.waitForTimeout(200)
  check('No match says so', await page.getByText('No cars match all of that.').isVisible())
  await page.getByRole('button', { name: 'Clear filters' }).click()
  check('Clear filters brings all cars back', (await names(page)).length === 12)
  await choose('Price up to', '50000'); await choose('Body type', 'Hatchback'); await choose('Year from', '2023')
  check('Price, year and body combine', (await names(page)).join() === 'Pipkin Dot', (await names(page)).join())
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await page.getByLabel('Search by make or model').pressSequentially('veyst ar')
  check('Fast typing keeps every letter', await page.getByLabel('Search by make or model').inputValue() === 'veyst ar')
  check('Search finds by make and model', (await names(page)).join() === 'Veyst Arvo', (await names(page)).join())
  await page.getByLabel('Search by make or model').fill('')
  await choose('Sort by', 'price-down')
  check('Sorting by price works', (await names(page))[0] === 'Veyst Razien')
  await page.goto(url + 'cars?fuel=Nonsense&price=abc&sort=__proto__')
  check('A broken address doesn’t break the page', await page.locator('h1').isVisible())

  // saved cars
  await page.goto(url + 'cars')
  await page.getByRole('button', { name: 'Save Pipkin Dot' }).click()
  await page.getByRole('button', { name: 'Save Ohmaro Glide' }).click()
  check('The menu counts saved cars', await page.getByRole('link', { name: 'Saved (2)' }).isVisible())
  await page.reload()
  await page.getByRole('link', { name: 'Saved (2)' }).click()
  check('Saved cars are still there after a reload', (await names(page)).length === 2)
  await page.getByRole('button', { name: 'Save Pipkin Dot' }).click()
  check('A saved car can be removed', (await names(page)).join() === 'Ohmaro Glide')
  await page.getByRole('button', { name: 'Save Ohmaro Glide' }).click()
  check('The empty list explains itself', await page.getByText('Nothing saved yet.').isVisible())

  // car details and 3D
  const models = []
  page.on('request', (r) => { if (r.url().endsWith('.glb')) models.push(r.url()) })
  await page.goto(url + 'cars/veyst-arvo')
  await page.waitForTimeout(1200)
  check('The 3D car isn’t loaded until asked', models.length === 0)
  const picture = await page.locator('.viewer-screen').screenshot()
  await page.getByRole('button', { name: 'View in 3D' }).click()
  await page.waitForSelector('.viewer-3d[data-shown="true"]', { timeout: 60000 })
  check('View in 3D works', models.length === 1)
  await page.waitForTimeout(700)
  const live = await page.locator('.viewer-screen').screenshot()
  const { default: sharp } = await import('sharp')
  const raw = (b) => sharp(b).resize(320, 200, { fit: 'fill' }).greyscale().raw().toBuffer()
  const [a, b] = await Promise.all([raw(picture), raw(live)])
  const difference = a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length
  check('The live 3D takes over without a jump', difference < 3, `average difference ${difference.toFixed(2)} of 255`)
  const box = await page.locator('.viewer-screen').boundingBox()
  const before = await page.evaluate(() => noctraView.az)
  await page.mouse.move(box.x + box.width / 2, box.y + 200); await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 200, box.y + 200, { steps: 8 }); await page.mouse.up()
  await page.waitForTimeout(1200)
  check('Dragging turns the car', Math.abs(await page.evaluate(() => noctraView.az) - before) > 20)
  await page.getByRole('button', { name: 'Turn left' }).press('Enter')
  check('The turn buttons work from the keyboard', await page.evaluate(() => noctraView.to !== noctraView.az))
  await page.evaluate(() => document.querySelector('.viewer-screen canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
  await page.waitForTimeout(600)
  check('Losing the 3D goes back to the picture', await page.locator('.viewer-screen canvas').count() === 0 && await page.getByText('The 3D car can’t be shown').isVisible())

  // booking
  await page.getByRole('button', { name: 'Check my booking' }).click()
  check('Booking: every mistake is explained', await page.locator('.error').count() === 4, (await page.locator('.error').allInnerTexts()).join(' / '))
  check('Booking: the first mistake is focused', await page.evaluate(() => document.activeElement.name) === 'name')
  await page.getByLabel('Your name').fill('Test Person')
  await page.getByLabel('Email').fill('nope')
  await page.getByLabel('Preferred date').fill('2020-01-01')
  await page.getByLabel('Preferred time').selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Check my booking' }).click()
  const said = (await page.locator('.error').allInnerTexts()).join(' / ')
  check('Booking: past dates and bad emails are refused', /tomorrow/.test(said) && /full email/.test(said), said)
  check('Booking: nothing typed is lost', await page.getByLabel('Your name').inputValue() === 'Test Person')
  await page.getByLabel('Email').fill('test@example.com')
  await page.getByLabel('Preferred date').fill('2030-01-01')
  await page.getByRole('button', { name: 'Check my booking' }).click()
  check('Booking: says nothing was sent', await page.getByText('All good, but nothing was sent.').isVisible())

  // sell
  await page.goto(url + 'sell')
  await page.getByRole('button', { name: 'Check my car' }).click()
  check('Sell: 9 empty answers explained', await page.locator('.error').count() === 9)
  check('Sell: errors are tied to their fields', await page.evaluate(() => [...document.querySelectorAll('[aria-invalid]')].every((e) => e.getAttribute('aria-describedby').split(' ').every((id) => document.getElementById(id)))))
  await page.getByLabel('Year').fill('21')
  check('Sell: short year explained', await page.getByText('Enter the year as four digits, like 2021').isVisible())
  for (const [l, v] of [['Make', 'Aurel'], ['Model', 'Meridian'], ['Year', '2021'], ['Mileage', '24,000'], ['Asking price', '$18,500'], ['Your name', 'Test Person'], ['Email', 'test@example.com']]) await page.getByLabel(l).fill(v)
  await page.getByLabel('Fuel').selectOption('Petrol'); await page.getByLabel('Condition').selectOption('Good')
  await page.getByRole('button', { name: 'Check my car' }).click()
  check('Sell: says nothing was sent', await page.getByText('All good, but nothing was sent.').isVisible())

  // contact, credits, wrong addresses
  await page.goto(url + 'contact')
  await page.getByLabel('Your name').fill('Test Person'); await page.getByLabel('Email').fill('test@example.com'); await page.getByLabel('Message').fill('Hello, this is a test.')
  await page.getByRole('button', { name: 'Check my message' }).click()
  check('Contact: says nothing was sent', await page.getByText('All good, but nothing was sent.').isVisible())
  check('Nothing typed is kept in the browser', await page.evaluate(() => !JSON.stringify({ ...localStorage, ...sessionStorage }).includes('Test Person')))
  await page.goto(url + 'credits')
  check('Both creators are credited with links', await page.getByText('Eric Chadwick').isVisible() && await page.getByText('By vinish.dev').isVisible() && await page.locator('main a[href*="creativecommons.org"]').count() === 2)
  await page.goto(url + 'cars/not-a-car')
  check('An unknown car shows a clear message', await page.getByText('That car isn’t here.').isVisible())
  await page.goto(url + 'nowhere')
  check('A wrong address shows a friendly page', await page.getByText('This road ends here.').isVisible())

  // about
  await page.goto(url + 'about')
  await page.waitForSelector('.viewer-3d[data-shown="true"]', { timeout: 60000 })
  const top = await page.locator('.making').evaluate((e) => e.offsetTop), tall = await page.locator('.making').evaluate((e) => e.offsetHeight - innerHeight)
  for (const [i, part] of [0, 0.5, 1].entries()) {
    await page.evaluate((y) => scrollTo(0, y), top + tall * part)
    await page.waitForFunction((i) => Math.abs(noctraView.step - i) < 0.01, i, { timeout: 15000 })
    check(`About: step ${i + 1} shows its words`, await page.locator('.making-words > div').nth(i).getAttribute('data-on') === 'true')
    await page.waitForTimeout(500)
    await shot(page, `about-step-${i + 1}`, false)
  }
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(600)
  check('About: the 3D rests when out of sight', await page.evaluate(() => !noctraView.drift))

  // moving between pages
  await page.goto(url)
  await page.waitForSelector('.canvas[data-shown="true"]', { timeout: 60000 })
  await page.getByRole('link', { name: 'Cars', exact: true }).click()
  await page.waitForSelector('.car-list')
  await page.mouse.move(700, 600); await page.mouse.wheel(0, 500); await page.waitForTimeout(700)
  check('Scrolling is normal again after leaving the home page', await page.evaluate(() => scrollY) > 300)
  const from = await page.evaluate(() => scrollY)
  await page.locator('.car-list a').nth(5).click(); await page.waitForSelector('.details'); await page.goBack(); await page.waitForTimeout(500)
  check('Back returns to the same place in the list', Math.abs(await page.evaluate(() => scrollY) - from) < 400, `${from} then ${await page.evaluate(() => scrollY)}`)
  check('No requests to other websites', outside.length === 0, outside.slice(0, 3).join())
  check('No form data leaves the browser', sent.length === 0, sent.slice(0, 3).join())
  check('No browser errors', real(problems).length === 0, real(problems).slice(0, 3).join(' | '))
  await browser.close()
}
{ // ---------------- storage blocked
  const { browser, page, problems } = await open('desktop')
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } }) })
  await page.goto(url + 'cars')
  await page.getByRole('button', { name: 'Save Pipkin Dot' }).click()
  await page.getByRole('link', { name: 'Saved (1)' }).click()
  check('Storage blocked: saving still works and says it won’t last', (await names(page)).length === 1 && await page.getByText('blocking storage').isVisible())
  check('Storage blocked: no errors', real(problems).length === 0, real(problems).join(' | '))
  await browser.close()
}
for (const [name, options] of [['animations off', { reducedMotion: 'reduce' }], ['3D switched off', { args: ['--disable-3d-apis'] }]]) {
  const { browser, page } = await open('desktop', options)
  await page.goto(url + 'about'); await page.waitForTimeout(800)
  check(`${name}: About shows three pictures with all the words`, await page.locator('.making-still').count() === 3 && await page.locator('canvas').count() === 0)
  await browser.close()
}
{ // ---------------- shrinking menu, mouse ring, rising headings, footer
  const { browser, page, problems } = await open('desktop')
  await page.goto(url + 'cars'); await page.waitForTimeout(1500)
  const nav = page.locator('#main-menu'), menu = page.locator('#menu-button')
  const ring = () => page.locator('.cursor-ring').getAttribute('data-over')
  const word = () => page.evaluate(() => { const w = document.querySelector('h1 .rise-word').getBoundingClientRect(), b = document.querySelector('h1 .rise-slot').getBoundingClientRect(); return w.top < b.bottom - 10 })
  check('At the top the full menu shows', await nav.isVisible() && !(await menu.isVisible()))
  check('The heading has risen into view', await word())
  check('The heading reads as normal text', await page.getByRole('heading', { name: 'Cars for sale', exact: true }).count() === 1)
  await page.mouse.move(700, 250, { steps: 3 }); check('Ring follows the mouse', await ring() === 'idle')
  await page.locator('.car-list a').first().hover(); check('Ring opens over a link', await ring() === 'link')
  await page.evaluate(() => scrollTo(0, 700)); await page.waitForTimeout(400)
  check('Scrolling folds the menu', !(await nav.isVisible()) && await menu.isVisible())
  await menu.click(); await page.waitForTimeout(300); check('The folded menu opens', await nav.isVisible())
  await page.keyboard.press('Escape'); check('Escape closes it and returns to the button', !(await nav.isVisible()) && await page.evaluate(() => document.activeElement.id) === 'menu-button')
  await menu.click(); await page.mouse.click(150, 500); check('Clicking elsewhere closes it', !(await nav.isVisible()))
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400)
  check('Back at the top it unfolds', await nav.isVisible() && !(await menu.isVisible()))
  const footer = page.locator('.footer')
  check('Footer credits Donvictory', (await footer.innerText()).includes('Built by Donvictory'))
  for (const [name, count] of [['Electric', 2], ['SUVs', 0], ['Under $50,000', 0]]) {
    await page.goto(url + 'cars'); await footer.getByRole('link', { name }).click()
    const n = (await names(page)).length
    check(`Footer: ${name} filters the cars`, count ? n === count : n > 0 && n < 12, String(n))
  }
  await footer.getByRole('link', { name: 'Back to top' }).click(); await page.waitForTimeout(800)
  check('Back to top works', await page.evaluate(() => scrollY) === 0)
  check('Menu and footer: no browser errors', real(problems).length === 0, real(problems).join())
  await browser.close()
  const calm = await open('desktop', { reducedMotion: 'reduce' })
  await calm.page.goto(url + 'cars')
  check('Animations off: no ring, headings already in place', await calm.page.locator('.cursor-ring').count() === 0 && await calm.page.evaluate(() => getComputedStyle(document.querySelector('.rise-word')).translate) === 'none')
  await calm.browser.close()
  const phone = await open('phone')
  await phone.page.goto(url + 'cars')
  check('Phone: no ring, footer fits one screen', await phone.page.locator('.cursor-ring').count() === 0 && await phone.page.evaluate(() => document.querySelector('.footer').offsetHeight < innerHeight))
  await phone.browser.close()
}
// ---------------- every page at every size
const contrast = () => {
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  const rgb = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data] }
  const light = ([r, g, b]) => { const f = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return f[0] * 0.2126 + f[1] * 0.7152 + f[2] * 0.0722 }
  const low = []
  for (const e of document.querySelectorAll('main *, footer *')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !e.offsetParent || e.closest('.pitch, :disabled, svg, .footer-name')) continue
    let bg = [0, 0, 0]
    for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 250) { bg = c; break } }
    const x = light(rgb(getComputedStyle(e).color)), y = light(bg)
    const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
    if (ratio < 4.5) low.push(`${e.textContent.trim().slice(0, 20)} ${ratio.toFixed(1)}`)
  }
  return low
}
for (const size of Object.keys(sizes)) {
  const { browser, page, problems } = await open(size)
  for (const path of ['cars', 'cars/haldrin-ridgeway', 'saved', 'sell', 'about', 'contact', 'credits', 'nowhere']) {
    await page.goto(url + path); await page.waitForTimeout(500)
    const bad = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth > innerWidth,
      small: [...document.querySelectorAll('main button, main .button, main select, main input')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 40).map((e) => e.textContent.slice(0, 20)),
      h1: document.querySelectorAll('h1').length,
    }))
    const low = await page.evaluate(contrast)
    if (await page.evaluate(() => /\bdemo\b|\[YOUR/i.test(document.body.innerText))) check(`${size}: /${path} has no demo wording`, false)
    check(`${size}: /${path}`, !bad.wide && !bad.small.length && bad.h1 === 1 && !low.length, bad.wide || bad.small.length || bad.h1 !== 1 || low.length ? JSON.stringify({ ...bad, low }) : '')
    if (path === 'sell') await page.getByRole('button', { name: 'Check my car' }).click()
    await shot(page, `${size}-${path.replace('/', '-')}`)
  }
  check(`${size}: no browser errors`, real(problems).length === 0, real(problems).slice(0, 3).join(' | '))
  await browser.close()
}
console.log(`${results.filter(Boolean).length} of ${results.length} passed`)
process.exit(results.every(Boolean) ? 0 : 1)
