import { useEffect, useRef } from 'react'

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
 *     a procedurally rendered protein ribbon, a molecular lattice and the
 *     DNA easter egg. Everything outside the mask stays transparent, so the
 *     DOM headline underneath is the "base layer".
 *
 * Touch / no-hover devices get an auto-animating ghost pointer plus tap ripples.
 */

const N = 64 // backbone points of the ribbon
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
uniform vec3 u_pts[${N}];

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x), mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x), f.y);
}
float fbm(vec2 p){ return .5*noise(p)+.25*noise(p*2.03)+.125*noise(p*4.1); }

vec3 palette(float t){
  vec3 a=vec3(0.0,0.90,0.63), b=vec3(0.10,0.75,0.95), c=vec3(0.23,0.51,0.96), d=vec3(0.78,0.36,0.95);
  t=clamp(t,0.,1.)*3.;
  if(t<1.) return mix(a,b,t);
  if(t<2.) return mix(b,c,t-1.);
  return mix(c,d,t-2.);
}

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
  vec3 col = mix(vec3(0.0,0.04,0.05), vec3(0.0,0.17,0.15), smoothstep(1.3,0.,length(p)));

  // molecular lattice
  vec2 g = p*15.; vec2 gi=floor(g); vec2 gf=fract(g)-.5;
  vec2 off = .2*vec2(sin(gi.y*1.7+u_time*.8+gi.x*.3), cos(gi.x*1.3+u_time*.7));
  float dd = length(gf-off);
  float dotv = smoothstep(.11,.04,dd)*(.2+.8*noise(gi*.35+u_time*.3));
  col += vec3(0.0,0.9,0.63)*dotv*.5;

  // protein ribbon: nearest-to-camera tube wins
  float bestZ=-9.; vec3 rc=vec3(0.); float cov=0.; float glow=0.; vec3 gcol=vec3(0.);
  vec3 L = normalize(vec3(-.4,-.6,.7));
  for(int i=0;i<${N - 1};i++){
    vec3 A=u_pts[i]; vec3 B=u_pts[i+1];
    vec2 pa=p-A.xy; vec2 ba=B.xy-A.xy;
    float h=clamp(dot(pa,ba)/(dot(ba,ba)+1e-6),0.,1.);
    vec2 dv=pa-ba*h;
    float d=length(dv);
    float z=mix(A.z,B.z,h);
    float wid=.024+.013*z;
    float gv=exp(-d*30.)*(.45+.55*(z*.5+.5));
    if(gv>glow){ glow=gv; gcol=palette((float(i)+h)/${N - 1}.); }
    if(d<wid && z>bestZ){
      bestZ=z;
      float s=d/wid;
      vec2 nrm=normalize(vec2(-ba.y,ba.x)+1e-6);
      float side=dot(dv,nrm)/wid;
      vec3 n=normalize(vec3(side*nrm, sqrt(max(1.-side*side,0.))));
      float diff=clamp(dot(n,L),0.,1.);
      float spec=pow(clamp(dot(reflect(-L,n),vec3(0.,0.,1.)),0.,1.),22.);
      vec3 base=palette((float(i)+h)/${N - 1}.);
      float fog=.4+.6*(z*.5+.5);
      rc=base*(.22+.95*diff)*fog+spec*.55;
      cov=1.-smoothstep(.82,1.,s);
    }
  }
  col += gcol*glow*.22;
  col = mix(col, rc, cov*step(-8.,bestZ));

  // DNA easter egg
  vec2 tu=(uv-u_textRect.xy)/u_textRect.zw;
  if(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.){
    vec4 t=texture2D(u_text,tu);
    col=mix(col,t.rgb,t.a);
  }

  vec3 accent=vec3(0.0,0.9,0.63);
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
    ctx.fillStyle = i % 2 ? '#d6fff1' : '#6dffcf'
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
    const uRes = U('u_res'), uTime = U('u_time'), uPts = U('u_pts'), uRect = U('u_textRect')
    gl.uniform1i(U('u_trail'), 0)
    gl.uniform1i(U('u_text'), 1)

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
    const pts = new Float32Array(N * 3)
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
      // easter-egg rect, in uv space (top-left origin)
      const wpx = Math.min(W - 48, 680)
      const hpx = wpx * (250 / 1400)
      gl.uniform4f(uRect, 24 / W, 1 - (hpx + 28) / H, wpx / W, hpx / H)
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

    // ---------- ribbon geometry (CPU, uploaded as uniforms)
    const buildRibbon = (time: number) => {
      const aspect = W / H
      const rot = time * 0.24 + (st.mx - 0.5) * 1.1
      const cr = Math.cos(rot), sr = Math.sin(rot)
      const pulse = 1 + 0.28 * Math.sin(time * 0.6) // slow fold / unfold
      const scale = Math.min(1.1, aspect * 0.8)
      const cx = aspect > 1.3 ? 0.14 : 0
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1)
        const u = s * Math.PI * 2
        const ph = s * Math.PI * 2 * 4
        const hr = 0.078 * pulse
        const x = 0.5 * Math.sin(u + 0.4) + 0.12 * Math.sin(3 * u) + hr * Math.cos(ph)
        const y = 0.26 * Math.sin(2 * u + 1.1) + hr * Math.sin(ph)
        const z = 0.45 * Math.cos(1.5 * u + 0.3) + hr * Math.cos(ph + 1.2)
        const x2 = x * cr + z * sr
        const z2 = -x * sr + z * cr
        const f = 1 + 0.5 * z2
        pts[i * 3] = (x2 * f + cx) * scale
        pts[i * 3 + 1] = y * f * scale
        pts[i * 3 + 2] = Math.max(-1, Math.min(1, z2 / 0.6))
      }
      gl.uniform3fv(uPts, pts)
    }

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
      buildRibbon(reduced ? time * 0.25 : time)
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
