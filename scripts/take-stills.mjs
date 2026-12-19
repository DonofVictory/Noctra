// Takes the still pictures from the live 3D scene: the loading picture, and the version for visitors with animations or 3D off.
// Needs `npm run dev` running. Run with: npm run stills
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { live3d, open, sizes, url } from './browser.mjs'

const stops = { garage: 0, around: 2, paint: 4, inside: 5, apart: 7, drive: 8 }
await mkdir('public/stills', { recursive: true })
for (const size of Object.keys(sizes)) {
  const { browser, page } = await open(size, { scale: size === 'desktop' ? 1.25 : 1.5 })
  await page.goto(url)
  await live3d(page)
  await page.waitForSelector('.skip-intro')
  await page.evaluate(() => { noctra.intro.current.pause(0); noctra.gsap.killTweensOf(noctra.I); noctra.I.door = 0; noctra.S.carZ = 14; noctra.wake(9) }) // the car isn't there yet
  await page.addStyleTag({ content: '.pane, .top, .rail, .scrim, .curtain, .ending { display: none !important } * { transition: none !important }' })
  const take = async (name, quality) => {
    await page.waitForTimeout(500)
    const file = `public/stills/${name}-${size}.webp`
    const info = await sharp(await page.locator('.stage').screenshot()).webp({ quality }).toFile(file)
    console.log(file, Math.round(info.size / 1024) + ' KB')
  }
  await take('opening', 70)
  if (process.argv[2] === 'opening') { await browser.close(); continue }
  await page.evaluate(() => { noctra.S.carZ = 0; noctra.skipIntro() })
  await page.waitForTimeout(6000) // lets the drive-through cars finish loading
  for (const [name, stop] of Object.entries(stops)) {
    await page.evaluate((s) => noctra.jump(s), stop)
    await page.waitForTimeout(500)
    await page.waitForFunction(() => Math.abs(noctra.live.p - noctra.live.target) < 0.002)
    if (name === 'paint') await page.evaluate(() => noctra.paintStore.set('amber'))
    await page.waitForTimeout(1600)
    await take(name, 78)
  }
  await browser.close()
}
