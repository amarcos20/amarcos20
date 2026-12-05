import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/jetbrains-mono'
import { makeStage, SceneDef } from './common'

const loaders: Record<string, () => Promise<{ default: SceneDef }>> = {
  genome: () => import('./scenes/genome'),
  var2fold: () => import('./scenes/var2fold'),
  nfdiagnose: () => import('./scenes/nfdiagnose'),
  murmur: () => import('./scenes/murmur'),
  cart: () => import('./scenes/cart'),
  myc: () => import('./scenes/myc'),
  contracts: () => import('./scenes/contracts'),
  cadd: () => import('./scenes/cadd'),
}

const id = new URLSearchParams(location.search).get('scene') ?? 'genome'
await Promise.all([
  document.fonts.load('600 30px "Space Grotesk Variable"'),
  document.fonts.load('500 13px "JetBrains Mono Variable"'),
  document.fonts.load('600 26px "JetBrains Mono Variable"'),
])
const stage = makeStage()
const mod = await loaders[id]()
mod.default.setup(stage)
;(window as any).duration = mod.default.duration
;(window as any).renderFrame = (t: number) => {
  mod.default.frame(t, stage) // first pass settles the camera, second lets camera-facing panels use it
  mod.default.frame(t, stage)
  stage.composer.render()
}
;(window as any).ready = true
