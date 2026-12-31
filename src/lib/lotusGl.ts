/** A glass lotus in plain WebGL: no 3D library, so it stays light on phones. progress 0..1 opens the petals. */
const VERT = `
attribute vec2 a; uniform float ring,ang,open,len,wid,time,asp,scale; uniform mediump float mirror; uniform vec2 off,look; varying vec3 vN,vP; varying vec2 uv;
vec3 petal(vec2 q){ float u=q.x,v=q.y; float w=wid*pow(max(sin(3.14159*pow(v,.62)),0.),.8)*(1.-.25*v);
  float bend=open*(.55+.75*v)+sin(time*.8+ang*3.+ring)*.025; float x=u*w; float cup=.32*u*u*w*(1.1-v)+.0;
  vec3 p=vec3(x,cos(bend)*v*len+cup*sin(bend),sin(bend)*v*len-cup*cos(bend)+.1);
  float c=cos(ang),s=sin(ang); return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); }
vec3 view(vec3 p){ p.y*=mirror; if(mirror<0.) p.x+=sin(p.y*9.+time*1.6)*.035;
  float c=cos(look.x),s=sin(look.x); p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
  c=cos(look.y); s=sin(look.y); return vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c); }
void main(){ uv=a; vec3 p=view(petal(a)),dx=view(petal(a+vec2(.02,0.)))-p,dy=view(petal(a+vec2(0.,.01)))-p;
  vN=cross(dx,dy); vP=p; float z=5.2-p.z; gl_Position=vec4((p.x*scale/asp+off.x*z),(p.y*scale+off.y*z),z*.1,z); }`
const FRAG = `
precision mediump float; varying vec3 vN,vP; varying vec2 uv; uniform float day,mirror,core;
void main(){ vec3 V=normalize(vec3(-vP.xy,5.2-vP.z)),N=normalize(vN+vec3(1e-5)); float d=dot(N,V); if(d<0.){N=-N;d=-d;}
  float f=pow(1.-d,2.2),edge=smoothstep(.8,1.,abs(uv.x)); vec3 L=normalize(vec3(-.5,.9,.6)); float sp=pow(max(dot(reflect(-L,N),V),0.),38.),df=max(dot(N,L),0.);
  vec3 deep=mix(vec3(.25,.08,.62),vec3(.42,.2,.86),day),tip=mix(vec3(.74,.64,1.),vec3(.93,.88,1.),day);
  vec3 c=mix(deep,tip,smoothstep(.05,1.,uv.y)*.8+df*.2); c+=vec3(.12,.05,.2)*sin(uv.x*20.)*.18*(1.-uv.y);
  c=mix(c,vec3(1.),f*.5+edge*.25)+sp*.85; vec3 lime=vec3(.784,1.,.18); c=mix(c,lime,exp(-uv.y*6.5)*.75);
  float al=mix(.62,.96,max(f,edge)); if(core>.5){c=mix(lime*.72,lime,uv.y)+sp*.4;al=1.;}
  if(mirror<0.) al*=.24*(1.-uv.y*.6); gl_FragColor=vec4(c*al,al); }`

type Petal = { ring: number; ang: number; len: number; wid: number; core: number; from: number; to: number }
const ringOf = (n: number, ring: number, len: number, wid: number, from: number, to: number, core = 0): Petal[] =>
  Array.from({ length: n }, (_, i) => ({ ring, ang: ((i + (ring % 2) / 2) / n) * Math.PI * 2, len, wid, core, from, to }))
const PETALS = [...ringOf(9, 0, 1.75, 0.46, 0.2, 1.22), ...ringOf(8, 1, 1.62, 0.45, 0.12, 0.86), ...ringOf(6, 2, 1.42, 0.4, 0.05, 0.48), ...ringOf(12, 3, 0.52, 0.045, 0.1, 0.42, 1)]
const NX = 12, NY = 22

/** Frame of the flower: `lake` sits it on the water right of the headline, `solo` centres it. */
export type LotusFrame = 'lake' | 'solo'
export function startLotus(canvas: HTMLCanvasElement, progress: { get(): number } | undefined, still: boolean, frame: LotusFrame, spin = 1) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null
  const prog = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  const verts: number[] = [], idx: number[] = []
  for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) verts.push((x / NX) * 2 - 1, 0.001 + (y / NY) * 0.998)
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const i = y * (NX + 1) + x; idx.push(i, i + 1, i + NX + 1, i + 1, i + NX + 2, i + NX + 1) }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const names = ['ring', 'ang', 'open', 'len', 'wid', 'time', 'asp', 'mirror', 'scale', 'off', 'look', 'day', 'core'] as const
  const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof names)[number], WebGLUniformLocation | null>
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  let raf = 0, visible = true, mx = 0, my = 0, cx = 0, cy = 0, p = progress?.get() ?? 0.6
  const born = performance.now(), solo = frame === 'solo'
  const draw = () => {
    raf = 0
    const time = still ? 0 : (performance.now() - born) / 1000, goal = progress?.get() ?? 0.6
    p = still ? goal : p + (goal - p) * 0.08
    const intro = still ? 1 : 1 - Math.pow(1 - Math.min(time / 2.2, 1), 3), open = solo ? intro * p : intro * (0.42 + 0.58 * Math.min(p * 1.5, 1))
    cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05
    const w = canvas.width, h = canvas.height, wide = w > h * 1.05, yaw = (time * 0.12 + p * 1.6) * spin + cx * 0.5
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(u.time, time); gl.uniform1f(u.asp, w / h); gl.uniform1f(u.day, solo ? 0.7 : Math.min(Math.max((p - 0.3) / 0.4, 0), 1))
    gl.uniform1f(u.scale, (solo ? 2.5 * Math.min(1, w / h) : wide ? 2.35 : 2.35 * Math.min(1, (w / h) * 1.5)) * (0.7 + 0.3 * intro))
    gl.uniform2f(u.off, solo ? 0 : wide ? 0.44 : 0, solo ? -0.42 : wide ? -0.5 : -0.56); gl.uniform2f(u.look, yaw, 0.3 + cy * 0.12)
    const order = PETALS.map((q) => ({ q, z: Math.cos(q.ang + yaw) * (4 - q.ring) - (q.core ? 0 : 0) })).sort((m, n) => m.z - n.z)
    for (const mirror of [-1, 1]) {
      gl.uniform1f(u.mirror, mirror)
      for (const { q } of order) {
        gl.uniform1f(u.ring, q.ring); gl.uniform1f(u.ang, q.ang); gl.uniform1f(u.len, q.len); gl.uniform1f(u.wid, q.wid); gl.uniform1f(u.core, q.core)
        gl.uniform1f(u.open, q.from + (q.to - q.from) * open)
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
      }
    }
    if (visible && !still) raf = requestAnimationFrame(draw)
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw) }
  const ro = new ResizeObserver(() => {
    const k = Math.min(devicePixelRatio || 1, 1.75)
    canvas.width = Math.max(1, canvas.clientWidth * k); canvas.height = Math.max(1, canvas.clientHeight * k); kick()
  })
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() })
  const move = (e: PointerEvent) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1 }
  ro.observe(canvas); io.observe(canvas); if (!still) addEventListener('pointermove', move, { passive: true })
  return () => { visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move) }
}

