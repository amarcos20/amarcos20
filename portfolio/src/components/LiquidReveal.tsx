import { useEffect, useRef } from 'react'
import genome from '../render/data/genome.json'

/**
 * Liquid cursor reveal.
 *
 * Two layers cooperate:
 *  1. A tiny 2D canvas ("trail") holds the fluid mask. A head blob follows the
 *     pointer with damping and a chain of heavier blobs lags behind it, which
 *     gives the viscous, stretchy feel. The mask fades slowly, so it settles
 *     when the pointer stops.
 *  2. A WebGL fragment shader samples that mask through a noise-warped lookup
 *     (the wavy edge), thresholds it, and paints the hidden artwork inside:
 *     the NUBI symbol over the real S. aureus genome map (CDS, GC content,
 *     GC skew) spinning in NUBI's purple-to-blue, a lattice and the DNA easter egg. Everything outside the mask stays transparent, so the
 *     DOM headline underneath is the "base layer".
 *
 * Touch / no-hover devices get an auto-animating ghost pointer plus tap ripples.
 */

const SEQ = 'ATGGCTCGTGCTACTCATTAGAATTAA'
const AMINO = ['M', 'A', 'R', 'A', 'T', 'H', 'O', 'N', '*'] // TAG read as pyrrolysine (O)

const VERT = `
attribute vec2 a;
varying vec2 v_uv;
void main(){ v_uv = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform sampler2D u_trail;
uniform sampler2D u_text;
uniform vec4 u_textRect;
uniform sampler2D u_ring;
uniform sampler2D u_logo;
uniform sampler2D u_photo;
uniform sampler2D u_depth;
uniform vec2 u_tilt;
uniform vec3 u_photoP; // centre.xy, half-height (photo is 3:4)
uniform vec3 u_logoP; // centre.xy, half-height
uniform float u_logoAr;
uniform vec3 u_ringP; // centre.xy, half-size
uniform float u_rot;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y);
}
float fbm(vec2 p){ return .5*noise(p)+.25*noise(p*2.03)+.125*noise(p*4.1); }

void main(){
  float aspect = u_res.x/u_res.y;
  vec2 uv = v_uv;
  vec2 q = uv*vec2(aspect,1.);

  // ---- liquid mask: warp the lookup with drifting noise for wavy edges
  vec2 w = vec2(fbm(q*4.+vec2(u_time*.20,0.)), fbm(q*4.+vec2(5.2,1.3-u_time*.17))) - .35;
  float m = texture2D(u_trail, uv + w*.11).r;
  float alpha = smoothstep(.40,.47,m);
  float rim = smoothstep(.28,.42,m)*(1.-smoothstep(.44,.58,m));
  if(alpha<.002 && rim<.002){ gl_FragColor=vec4(0.); return; }

  // ---- hidden artwork
  vec2 p = (uv-.5)*vec2(aspect,1.);
  vec3 col = mix(vec3(0.025,0.01,0.07), vec3(0.10,0.045,0.23), smoothstep(1.3,0.,length(p)));

  // molecular lattice
  vec2 g = p*15.; vec2 gi=floor(g); vec2 gf=fract(g)-.5;
  vec2 off = .2*vec2(sin(gi.y*1.7+u_time*.8+gi.x*.3), cos(gi.x*1.3+u_time*.7));
  float dd = length(gf-off);
  float dotv = smoothstep(.11,.04,dd)*(.2+.8*noise(gi*.35+u_time*.3));
  col += vec3(0.62,0.40,1.0)*dotv*.5;

  // genome map: polar texture, slowly rotating, with parallax toward the lattice
  {
    vec2 d = p - u_ringP.xy;
    float ca = cos(u_rot), sa = sin(u_rot);
    vec2 r = vec2(ca*d.x + sa*d.y, -sa*d.x + ca*d.y) / u_ringP.z;
    vec2 tuv = r*.5 + .5;
    if(tuv.x>0. && tuv.x<1. && tuv.y>0. && tuv.y<1.){
      vec4 rt = texture2D(u_ring, tuv);
      col = mix(col, rt.rgb*.8, rt.a*.7) + rt.rgb*rt.a*.18;
    }
    float rr = length(d)/u_ringP.z;
    col += vec3(.55,.3,1.) * .06 * smoothstep(1.05,.4,rr);
  }

  // portrait: background-free cut-out, rendered as voxel-like tiles with a depth map for parallax
  {
    vec2 d = p - u_photoP.xy;
    vec2 hs = vec2(u_photoP.z*.75, u_photoP.z);
    vec2 t = d/(hs*2.) + .5;
    if(t.x>0. && t.x<1. && t.y>0. && t.y<1.){
      float z0 = texture2D(u_depth, t).r;
      float fb = smoothstep(1., .80, t.y) * smoothstep(0., .06, t.x);
      col += vec3(.55,.3,.95) * .30 * smoothstep(.05,.7,z0) * fb;              // glow behind the figure
      vec2 ts = t - u_tilt*(z0-.35)*.05;                                   // depth-based parallax
      vec2 pc = vec2(96.,128.);
      vec2 cell = floor(ts*pc);
      vec2 tc = (cell + .5)/pc;
      if(tc.x>0. && tc.x<1. && tc.y>0. && tc.y<1.){
        vec4 ph = texture2D(u_photo, tc);
        if(ph.a > .5){
          float zc = texture2D(u_depth, tc).r;
          float l = dot(ph.rgb, vec3(.299,.587,.114));
          vec3 duo = mix(vec3(.10,.04,.30), vec3(.92,.78,1.), clamp(l*1.5,0.,1.));
          vec3 g = mix(ph.rgb*1.45, duo, .30) * vec3(1.03,.97,1.1);
          vec2 cf = fract(ts*pc);
          float e = smoothstep(0.,.14,min(min(cf.x,1.-cf.x),min(cf.y,1.-cf.y)));
          g *= .8 + .2*e;
          g += vec3(.55,.35,1.) * .22 * (1.-e) * zc;                       // lit edges of the tiles
          g += vec3(.5,.3,.95) * .10 * (zc-.5) * (1. + u_tilt.x);          // simple directional light
          col = mix(col, g, fb);
        }
      }
    }
  }

  // NUBI symbol, large, on top of the ring
  {
    vec2 d = p - u_logoP.xy;
    vec2 lu = vec2(d.x/(u_logoP.z*2.*u_logoAr) + .5, d.y/(u_logoP.z*2.) + .5);
    if(lu.x>0. && lu.x<1. && lu.y>0. && lu.y<1.){
      vec4 lg = texture2D(u_logo, lu);
      col = mix(col, lg.rgb*1.08, lg.a) + lg.rgb*lg.a*.22;
    }
  }

  // DNA easter egg
  vec2 tu=(uv-u_textRect.xy)/u_textRect.zw;
  if(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.){
    vec4 t=texture2D(u_text,tu);
    col=mix(col,t.rgb,t.a);
  }

  vec3 accent=mix(vec3(0.78,0.35,0.92), vec3(0.38,0.55,0.98), uv.x);
  gl_FragColor = vec4(col*alpha + accent*rim*.85, max(alpha, rim*.9));
}`

interface Body { x: number; y: number; px: number; py: number; rate: number; scale: number }

function buildTextCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 1400
  c.height = 250
  const ctx = c.getContext('2d')!
  const mono = '"JetBrains Mono Variable", ui-monospace, monospace'
  ctx.font = `600 80px ${mono}`
  const cw = ctx.measureText('A').width
  const codons = SEQ.match(/.{3}/g)!
  codons.forEach((codon, i) => {
    const x = 10 + i * 3 * cw
    ctx.font = `600 80px ${mono}`
    ctx.fillStyle = i % 2 ? '#ecdcff' : '#c9a6ff'
    ctx.fillText(codon, x, 90)
    ctx.font = `500 56px ${mono}`
    ctx.fillStyle = '#8db4ff'
    const lw = ctx.measureText(AMINO[i]).width
    ctx.fillText(AMINO[i], x + 1.5 * cw - lw / 2, 170)
  })
  ctx.font = `400 28px ${mono}`
  ctx.fillStyle = '#8b949e'
  ctx.fillText('translate it · read TAG as pyrrolysine', 10, 230)
  return c
}

/** Real S. aureus CI/BAC/25/13/W chromosome (CP071102.1), in greens only. */
const nubi = (frac: number, l = 62) => `hsl(${295 - 70 * frac}, 75%, ${l}%)`
function buildRingCanvas(): HTMLCanvasElement {
  const S = 1024, C = S / 2
  const c = document.createElement('canvas')
  c.width = c.height = S
  const x = c.getContext('2d')!
  const d = genome.CP071102
  const L = d.length
  const ang = (pos: number) => (pos / L) * Math.PI * 2 - Math.PI / 2
  const arc = (a0: number, a1: number, r0: number, r1: number, color: string) => {
    x.beginPath(); x.arc(C, C, r1, a0, a1); x.arc(C, C, r0, a1, a0, true); x.closePath(); x.fillStyle = color; x.fill()
  }
  const disc = x.createRadialGradient(C, C, 0, C, C, 480)
  disc.addColorStop(0, 'rgba(170,110,255,.10)'); disc.addColorStop(1, 'rgba(170,110,255,.03)')
  x.fillStyle = disc; x.beginPath(); x.arc(C, C, 480, 0, 7); x.fill()
  // guide circles + Mb ticks
  x.strokeStyle = 'rgba(170,130,255,.2)'; x.lineWidth = 1.5
  for (const r of [452, 388, 340, 300, 260, 220, 160]) { x.beginPath(); x.arc(C, C, r, 0, 7); x.stroke() }
  x.strokeStyle = 'rgba(214,255,241,.55)'; x.lineWidth = 2
  for (let i = 0; i < 28; i++) { const a = ang((i / 10) * 1e6); if (i * 1e5 > L) break; x.beginPath(); x.moveTo(C + Math.cos(a) * 478, C + Math.sin(a) * 478); x.lineTo(C + Math.cos(a) * (i % 5 ? 486 : 498), C + Math.sin(a) * (i % 5 ? 486 : 498)); x.stroke() }
  for (const [type, s, e, strand] of d.features as [string, number, number, number][]) {
    const a0 = ang(s), a1 = Math.max(a0 + 0.0035, ang(e))
    if (type === 'CDS') arc(a0, a1, strand > 0 ? 430 : 392, strand > 0 ? 470 : 428, strand > 0 ? nubi(s / L) : nubi(s / L, 46))
    else arc(a0, a1 + 0.01, 386, 474, '#e8fff6')
  }
  const n = d.gc.length, mean = d.gc.reduce((a, b) => a + b, 0) / n
  for (let i = 0; i < n; i++) {
    const a0 = ang((i / n) * L), a1 = ang(((i + 1) / n) * L) + 0.004
    const dv = Math.max(-0.28, Math.min(0.28, (d.gc[i] - mean) * 7)) * 120
    arc(a0, a1, Math.min(300, 300 + dv), Math.max(300, 300 + dv), nubi(i / n, 72))
    const sk = Math.max(-0.5, Math.min(0.5, d.skew[i] * 2.2)) * 120
    arc(a0, a1, Math.min(220, 220 + sk), Math.max(220, 220 + sk), sk >= 0 ? nubi(i / n, 68) : nubi(i / n, 40))
  }
  return c
}

export default function LiquidReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const host = canvas.parentElement!
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
    if (!gl) return // no WebGL: the editorial base layer simply stays visible

    const coarse = window.matchMedia('(pointer: coarse)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // ---------- GL setup
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const U = (n: string) => gl.getUniformLocation(prog, n)
    const uTilt = U('u_tilt')
    const uRes = U('u_res'), uTime = U('u_time'), uRingP = U('u_ringP'), uLogoP = U('u_logoP'), uPhotoP = U('u_photoP'), uLogoAr = U('u_logoAr'), uRot = U('u_rot'), uRect = U('u_textRect')
    gl.uniform1i(U('u_trail'), 0)
    gl.uniform1i(U('u_text'), 1)
gl.uniform1i(U('u_ring'), 2)
gl.uniform1i(U('u_logo'), 3)
gl.uniform1i(U('u_photo'), 4)
gl.uniform1i(U('u_depth'), 5)

    const makeTex = (unit: number) => {
      const t = gl.createTexture()!
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return t
    }
    const trailTex = makeTex(0)
    const textTex = makeTex(1)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]))

    // genome map, drawn once into a 2D canvas (all greens) and uploaded as a mipmapped texture
    const ringTex = gl.createTexture()!
    {
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, ringTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buildRingCanvas())
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    }

    // NUBI symbol (transparent PNG), uploaded when it has loaded
    const logoTex = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE3)
    gl.bindTexture(gl.TEXTURE_2D, logoTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]))
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    // NUBI symbol, centred in a tall atlas so it sits level with the portrait
    const AW = 480, AH = 1060
    gl.uniform1f(uLogoAr, AW / AH)
    const files = ['nubi-lg.png']
    Promise.all(files.map((f) => new Promise<HTMLImageElement>((res) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(im); im.src = `${import.meta.env.BASE_URL}${f}`
    }))).then((imgs) => {
      if (disposed) return
      const c = document.createElement('canvas'); c.width = AW; c.height = AH
      const x = c.getContext('2d')!
      const fit = (im: HTMLImageElement, cx: number, cy: number, bw: number, bh: number) => {
        if (!im.naturalWidth) return
        const k = Math.min(bw / im.naturalWidth, bh / im.naturalHeight)
        x.drawImage(im, cx - (im.naturalWidth * k) / 2, cy - (im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k)
      }
      fit(imgs[0], AW / 2, AH / 2, 460, 560)
      gl.activeTexture(gl.TEXTURE3)
      gl.bindTexture(gl.TEXTURE_2D, logoTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    })

    // portrait cut-out (unit 4) and its depth map (unit 5)
    const mkTex = (unit: number, px: number[], src: string) => {
      const tex = gl.createTexture()!
      gl.activeTexture(unit)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px))
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      const im = new Image()
      im.onload = () => {
        if (disposed) return
        gl.activeTexture(unit)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
      }
      im.src = `${import.meta.env.BASE_URL}${src}`
      return tex
    }
    const photoTex = mkTex(gl.TEXTURE4, [0, 0, 0, 0], 'afonso-cut.png')
    const depthTex = mkTex(gl.TEXTURE5, [0, 0, 0, 255], 'afonso-depth.png')

    const tilt = { x: 0, y: 0 }
    let disposed = false
    const uploadText = () => {
      if (disposed) return
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, textTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buildTextCanvas())
    }
    document.fonts.load('600 80px "JetBrains Mono Variable"').then(uploadText, uploadText)

    // ---------- trail (fluid mask) canvas
    const trail = document.createElement('canvas')
    const tctx = trail.getContext('2d', { willReadFrequently: false })!
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 96
    {
      const sctx = sprite.getContext('2d')!
      const g = sctx.createRadialGradient(48, 48, 0, 48, 48, 48)
      g.addColorStop(0, 'rgba(255,255,255,1)')
      g.addColorStop(0.25, 'rgba(255,255,255,.6)')
      g.addColorStop(0.5, 'rgba(255,255,255,.25)')
      g.addColorStop(0.75, 'rgba(255,255,255,.07)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      sctx.fillStyle = g
      sctx.fillRect(0, 0, 96, 96)
    }

    // ---------- state
    let W = 1, H = 1, qual = 1, tw = 224, th = 126
    const st = {
      tx: 0, ty: 0, // target (css px, host space)
      inside: false, everMoved: false, lastMove: -1e9,
      ripples: [] as { x: number; y: number; t0: number }[],
      mx: 0.5,
    }
    const head: Body = { x: 0, y: 0, px: 0, py: 0, rate: 11, scale: 1 }
    const chain: Body[] = [7, 5, 3.4, 2.3, 1.5].map((rate, i) => ({
      x: 0, y: 0, px: 0, py: 0, rate, scale: 0.9 - i * 0.1,
    }))
    const bodies = [head, ...chain]

    const resize = () => {
      const r = host.getBoundingClientRect()
      W = Math.max(1, r.width)
      H = Math.max(1, r.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const s = dpr * qual
      canvas.width = Math.round(W * s)
      canvas.height = Math.round(H * s)
      gl.viewport(0, 0, canvas.width, canvas.height)
      tw = 224
      th = Math.max(48, Math.round((tw * H) / W))
      trail.width = tw
      trail.height = th
      tctx.fillStyle = '#000'
      tctx.fillRect(0, 0, tw, th)
      if (!st.everMoved) {
        st.tx = head.x = head.px = W * 0.5
        st.ty = head.y = head.py = H * 0.5
        bodies.forEach((b) => { b.x = b.px = head.x; b.y = b.py = head.y })
      }
      const aspect = W / H
      gl.uniform3f(uRingP, aspect > 1.2 ? aspect * 0.2 : 0, 0.02, Math.min(0.56, Math.max(0.36, aspect * 0.7)))
      // layout in hero units (height = 1): [NUBI + partner logos] [portrait]
      const wide = aspect > 1.2
      const ar = 480 / 1060
      let hh: number, px: number, lx: number
      if (wide) {
        hh = Math.min(0.37, aspect * 0.26)
        px = 0
        lx = Math.max(px - hh * 0.75 - hh * ar - 0.05, -aspect / 2 + hh * ar + 0.02)
      } else {
        hh = (aspect * 0.94 - 0.03) / (1.5 + 2 * ar)
        const total = 2 * hh * 0.75 + 2 * hh * ar + 0.03
        lx = -total / 2 + hh * ar
        px = -total / 2 + 2 * hh * ar + 0.03 + hh * 0.75
      }
      gl.uniform3f(uPhotoP, px, 0.01, hh)
      gl.uniform3f(uLogoP, lx, 0.01, hh)
      // easter-egg rect, in uv space (top-left origin)
      const wpx = Math.min(W - 48, 680)
      const hpx = wpx * (250 / 1400)
      gl.uniform4f(uRect, wide ? 1 - (24 + wpx) / W : 24 / W, 1 - (hpx + 28) / H, wpx / W, hpx / H)
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()

    // ---------- input
    const onPointer = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      const x = e.clientX - r.left, y = e.clientY - r.top
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height
      st.inside = inside
      if (!inside) return
      st.tx = x
      st.ty = y
      st.lastMove = performance.now()
      if (!st.everMoved) {
        st.everMoved = true
        head.x = head.px = x; head.y = head.py = y
      }
      st.mx = x / r.width
      if (e.type === 'pointerdown') st.ripples.push({ x, y, t0: performance.now() })
    }
    const onLeave = () => { st.inside = false }
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    // ---------- visibility
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(host)

    // ---------- fluid stamping
    const stamp = (x: number, y: number, radius: number, alpha: number) => {
      const sx = (x / W) * tw, sy = (y / H) * th
      tctx.globalAlpha = Math.min(1, alpha)
      tctx.drawImage(sprite, sx - radius, sy - radius, radius * 2, radius * 2)
    }

    // ---------- main loop
    let raf = 0
    let last = performance.now()
    const t0 = last
    let slow = 0

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible) { last = now; return }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const time = (now - t0) / 1000

      // adaptive resolution: keep ~60fps on weak GPUs
      slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 1)
      if (slow > 40 && qual > 0.45) { qual *= 0.8; slow = 0; resize() }

      // who drives the pointer?
      const idle = now - st.lastMove
      const auto = !reduced && (coarse ? idle > 2200 : !st.everMoved && now - t0 < 2800)
      let active = false
      let strength = 1
      if (auto) {
        const a = time * 0.9
        st.tx = W * (0.5 + 0.32 * Math.sin(a * 0.7) + 0.08 * Math.sin(a * 1.9))
        st.ty = H * (0.5 + 0.24 * Math.sin(a * 0.93 + 1.0))
        active = true
        strength = coarse ? 0.75 : 1
      } else if (st.inside && (!coarse || idle < 2200)) {
        active = true
      }

      // head follows target with damping, chain lags behind (viscosity)
      const prev = bodies.map((b) => ({ x: b.x, y: b.y }))
      head.x += (st.tx - head.x) * (1 - Math.exp(-dt * head.rate))
      head.y += (st.ty - head.y) * (1 - Math.exp(-dt * head.rate))
      let leader: Body = head
      for (const b of chain) {
        b.x += (leader.x - b.x) * (1 - Math.exp(-dt * b.rate))
        b.y += (leader.y - b.y) * (1 - Math.exp(-dt * b.rate))
        leader = b
      }

      // fade the mask: slow settling
      tctx.globalCompositeOperation = 'source-over'
      tctx.globalAlpha = 1
      tctx.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt / 1.5)})`
      tctx.fillRect(0, 0, tw, th)

      if (active) {
        tctx.globalCompositeOperation = 'lighter'
        const speed = Math.hypot(head.x - prev[0].x, head.y - prev[0].y) / Math.max(dt, 1e-3) / H
        const boost = 1 + 0.5 * Math.min(1, speed / 1.2)
        const base = th * 0.115 * strength
        bodies.forEach((b, i) => {
          const rad = base * b.scale * (i === 0 ? boost : 1)
          const dx = b.x - prev[i].x, dy = b.y - prev[i].y
          const dist = Math.hypot(dx, dy) * (tw / W)
          const n = Math.max(1, Math.min(18, Math.ceil(dist / (rad * 0.35))))
          for (let k = 1; k <= n; k++) {
            const f = k / n
            stamp(prev[i].x + dx * f, prev[i].y + dy * f, rad * 1.5, (i === 0 ? 0.13 : 0.09) / Math.sqrt(n))
          }
        })
        tctx.globalCompositeOperation = 'source-over'
      }

      // dev only: ?reveal=all opens the whole mask to inspect the hidden layer
      if (import.meta.env.DEV && location.search.includes('reveal=all')) { tctx.globalCompositeOperation = 'source-over'; tctx.globalAlpha = 1; tctx.fillStyle = '#fff'; tctx.fillRect(0, 0, tw, th) }

      // tap ripples
      if (st.ripples.length) {
        tctx.globalCompositeOperation = 'lighter'
        st.ripples = st.ripples.filter((r) => now - r.t0 < 900)
        for (const r of st.ripples) {
          const p = (now - r.t0) / 900
          stamp(r.x, r.y, th * (0.1 + 0.55 * (1 - (1 - p) * (1 - p))), 0.2 * (1 - p))
        }
        tctx.globalCompositeOperation = 'source-over'
      }
      tctx.globalAlpha = 1

      // upload + draw
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, trailTex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, reduced ? time * 0.25 : time)
      tilt.x += ((st.tx / W - 0.5) * 2 - tilt.x) * (1 - Math.exp(-dt * 3))
      tilt.y += ((st.ty / H - 0.5) * 2 - tilt.y) * (1 - Math.exp(-dt * 3))
      gl.uniform2f(uTilt, tilt.x, tilt.y)
      gl.uniform1f(uRot, (reduced ? time * 0.25 : time) * 0.07)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('pointerleave', onLeave)
      gl.deleteTexture(trailTex)
      gl.deleteTexture(textTex)
      gl.deleteTexture(ringTex)
      gl.deleteTexture(logoTex)
      gl.deleteTexture(photoTex)
      gl.deleteTexture(depthTex)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}
