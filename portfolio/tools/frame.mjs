// usage: node tools/frame.mjs <scene> <t1,t2,...> <outdir>   — quick still frames for checking a scene
import puppeteer from 'puppeteer-core'
const [id, ts, dir] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const p = await b.newPage()
p.on('pageerror', (e) => console.log('pageerror', e.message))
p.on('console', (m) => m.type() === 'error' && console.log('console', m.text()))
await p.setViewport({ width: 1280, height: 720 })
await p.goto(`http://localhost:${process.env.PORT ?? 5199}/render.html?scene=${id}`)
await p.waitForFunction('window.ready === true', { timeout: 60000 })
for (const t of ts.split(',')) {
  await p.evaluate((t) => window.renderFrame(t), +t)
  await p.screenshot({ path: `${dir}/${id}_${t}.png` })
}
await b.close()
