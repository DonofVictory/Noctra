// Prepares the liquid logo image once, so visitors' devices don't have to.
// Needs `npm run dev` running. Run with: npm run logo
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { open, url } from './browser.mjs'
const { browser, page } = await open('desktop')
await page.goto(url)
const data = await page.evaluate(async () => {
  const { toProcessedLiquidMetal } = await import('/node_modules/@paper-design/shaders/dist/index.js')
  const { pngBlob } = await toProcessedLiquidMetal('/noctra-mark.svg')
  return new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result.split(',')[1]); r.readAsDataURL(pngBlob) })
})
await browser.close()
const png = await sharp(Buffer.from(data, 'base64')).resize(640, 640, { fit: 'inside' }).png({ compressionLevel: 9 }).toBuffer()
await writeFile('public/noctra-mark-liquid.png', png)
console.log('public/noctra-mark-liquid.png', Math.round(png.length / 1024) + ' KB', (await sharp(png).metadata()).width)
