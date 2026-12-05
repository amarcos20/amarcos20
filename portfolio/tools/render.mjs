// Renders each scene in render.html frame by frame with headless Chrome, then encodes with ffmpeg.
// usage: node tools/render.mjs [scene ...]   (needs: vite dev server on :5199, puppeteer-core, ffmpeg)
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const FPS = 30
const scenes = process.argv.slice(2)
const out = new URL('../public/videos/', import.meta.url).pathname
mkdirSync(out, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
for (const id of scenes) {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log('pageerror', e.message))
  page.on('console', (m) => m.type() === 'error' && console.log('console', m.text()))
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1.5 })
  await page.goto(`http://localhost:${process.env.PORT ?? 5199}/render.html?scene=${id}`)
  await page.waitForFunction('window.ready === true', { timeout: 60000 })
  const dur = await page.evaluate('window.duration')
  const frames = Math.round(dur * FPS)
  const run = (cmd, args) => new Promise((res, rej) => { const p = spawn(cmd, args, { stdio: ['pipe', 'inherit', 'inherit'] }); p.on('close', (c) => c ? rej(c) : res()); run.p = p })
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', `${out}${id}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((r) => ff.on('close', r))
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.renderFrame(t), i / FPS)
    if (i === Math.round(frames * 0.55)) await page.screenshot({ path: `${out}${id}.jpg`, type: 'jpeg', quality: 88 })
    const buf = await page.screenshot({ type: 'png' })
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r))
    if (i % 30 === 0) console.log(id, i, '/', frames)
  }
  ff.stdin.end(); await done
  await page.close()
}
await browser.close()
