// Takes the pictures of the cars for sale, and the three About pictures, from the same 3D that visitors see.
// Needs `npm run dev` running. Run with: npm run pictures
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { open, url } from './browser.mjs'

await mkdir('public/cars', { recursive: true })
const { browser, page } = await open('desktop')
await page.setViewportSize({ width: 1400, height: 1200 })
// Only the viewer, at a fixed size, with nothing on top of it.
const css = '.top, .footer { display: none !important } .viewer-screen, .making-screen { width: 1200px !important; height: 750px !important; max-height: none !important; margin: 0 !important; mask: none !important; -webkit-mask: none !important } .viewer-3d { transition: none !important }'
const take = async (selector, file) => {
  await page.waitForTimeout(400)
  const { size } = await sharp(await page.locator(selector).screenshot()).webp({ quality: 76 }).toFile(file)
  console.log(file, Math.round(size / 1024) + ' KB')
}
await page.goto(url + 'cars')
await page.waitForSelector('.car-list a')
const slugs = await page.locator('.car-list a').evaluateAll((list) => list.map((a) => a.getAttribute('href').split('/').pop()))
for (const slug of slugs.filter((s) => !process.argv[2] || s === process.argv[2])) {
  await page.goto(`${url}cars/${slug}`)
  await page.addStyleTag({ content: css })
  const file = await page.locator('.viewer-screen img').evaluate((i) => i.getAttribute('src').replace('-front.webp', ''))
  await page.getByRole('button', { name: 'View in 3D' }).click()
  await page.waitForSelector('.viewer-3d[data-shown="true"]', { timeout: 60000 })
  for (const angle of ['Front', 'Side', 'Rear']) {
    await page.getByRole('button', { name: angle, exact: true }).click()
    await page.waitForFunction(() => noctraView.az === noctraView.to)
    await take('.viewer-screen', `public${file}-${angle.toLowerCase()}.webp`)
  }
}
await page.goto(url + 'about')
await page.addStyleTag({ content: css + ' .making-pane { position: static !important; display: block !important; padding: 0 !important }' })
await page.waitForSelector('.viewer-3d[data-shown="true"]', { timeout: 60000 })
for (const [step, name] of ['wire', 'clay', 'final'].entries()) {
  await page.locator('.making-screen').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await page.evaluate((step) => { noctraView.setDrift(false); noctraView.step = noctraView.toStep = step; noctraView.jump(38) }, step)
  await take('.making-screen', `public/stills/making-${name}.webp`)
}
await browser.close()
