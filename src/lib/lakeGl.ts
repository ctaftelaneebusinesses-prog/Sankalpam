/** Landscape behind the hero: sky, ridges, mist, water and lamps in one fragment shader.
 *  Drawn at reduced resolution, because everything in it is soft. */
const FRAG = `
precision highp float; uniform vec2 res; uniform float time,day,lit;
float h1(float n){return fract(sin(n)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
const float H=.2;
vec3 lamp(vec2 p,float asp){vec3 c=vec3(0.);for(int i=0;i<18;i++){float k=float(i),on=clamp(lit*20.-k*1.05,0.,1.);if(on<=0.)continue;
  float x=h1(k*3.7+1.)*asp,y=H+.012+h1(k*9.1)*.045;vec2 d=p-vec2(x,y);d.y*=1.15;float r=dot(d,d),fl=.85+.15*sin(time*3.+k*5.);
  c+=vec3(1.,.84,.5)*on*fl*(exp(-r*52000.)*1.6+exp(-r*2600.)*.34);}return c;}
vec3 scene(vec2 p,float asp){
  float y=p.y; float dawn=smoothstep(0.,.5,day)*(1.-smoothstep(.55,1.,day));
  vec3 ng=mix(vec3(.30,.16,.62),vec3(.055,.02,.13),smoothstep(H,.85,y)), dg=mix(vec3(.98,.94,.96),vec3(.66,.56,.97),smoothstep(H+.05,1.05,y));
  vec3 c=mix(ng,dg,day); c+=vec3(.75,.3,.45)*dawn*exp(-pow((y-.34)*4.2,2.))*.55;
  float cl=fbm(vec2(p.x*1.6+time*.012,y*5.5-time*.004)); cl=smoothstep(.46,.86,cl)*smoothstep(H,.55,y);
  c=mix(c,mix(vec3(.33,.2,.58),vec3(1.,.97,1.),day)+vec3(.35,.12,.12)*dawn,cl*mix(.38,.75,day));
  vec2 g=p*vec2(120.),gi=floor(g);float st=h2(gi);vec2 gp=fract(g)-.5-(vec2(h2(gi+3.),h2(gi+9.))-.5)*.7;
  if(st>.972)c+=vec3(.95,.92,1.)*exp(-dot(gp,gp)*90.)*(.55+.45*sin(time*1.7+st*900.))*(1.-day)*(1.-cl)*smoothstep(.3,.6,y)*(st-.97)*50.;
  vec2 sp=vec2(asp*.62,mix(.12,.62,smoothstep(.0,1.,day))); float sd=length(p-sp);
  float up=smoothstep(.02,.35,day); c+=up*(vec3(1.,.93,.78)*exp(-sd*sd*26.)*mix(.6,.26,day)+vec3(1.,.8,.72)*exp(-sd*3.4)*mix(.28,.12,day)); c=max(c,vec3(1.,.985,.95)*up*smoothstep(.066,.058,sd));
  for(int i=0;i<5;i++){float k=float(i),t=k/4.; float r=H+mix(.27,.035,t)+(fbm(vec2(p.x*mix(1.1,2.6,t)+k*13.7,k*3.))-.5)*mix(.3,.085,t);
    if(i>=3)r+=(n2(vec2(p.x*95.+k*50.,k))*.6+n2(vec2(p.x*230.,k))*.4)*.016;
    float m=smoothstep(r+.0022,r-.0022,y); vec3 nc=mix(vec3(.25,.14,.52),vec3(.045,.018,.105),t), dc=mix(vec3(.74,.66,.95),vec3(.2,.1,.38),t*t);
    vec3 rc=mix(nc,dc,day)+vec3(.3,.08,.12)*dawn*(1.-t); rc*=.86+.28*fbm(vec2(p.x*9.+k*5.,y*22.));
    float mist=exp(-max(y-H,0.)*mix(9.,34.,t))*(.55+.45*fbm(vec2(p.x*2.4-time*.03+k*4.,y*9.)));
    rc=mix(rc,mix(vec3(.36,.24,.68),vec3(.97,.93,1.),day)+vec3(.2,.05,.05)*dawn,mist*mix(.85,.55,t)); c=mix(c,rc,m);}
  return c+lamp(p,asp)*(1.-.45*day);}
void main(){ vec2 uv=gl_FragCoord.xy/res; float asp=res.x/res.y; vec2 p=vec2(uv.x*asp,uv.y); vec3 c;
  if(p.y>H)c=scene(p,asp); else { float d=(H-p.y)/H, z=1./(d+.06);
    float w=(n2(vec2(p.x*5.*z,z*9.+time*.9))-.5)+(n2(vec2(p.x*14.*z,z*21.-time*1.3))-.5)*.6;
    vec2 q=vec2(p.x+w*.012*(1.+d*2.),H+(H-p.y)*1.25+w*.05*d+.004); c=scene(q,asp);
    c=mix(c,mix(vec3(.05,.02,.12),vec3(.6,.5,.86),day),.16+.4*d);
    float gl=pow(max(w+.42,0.),5.)*exp(-pow((p.x-asp*.62)*mix(5.,2.4,d),2.)); c+=vec3(1.,.93,.84)*gl*smoothstep(.05,.5,day)*2.2; c+=vec3(.55,.45,.95)*max(w,0.)*.09;
  }
  c*=1.-.22*pow(length((uv-.5)*vec2(1.,.8)),2.); c+=(h2(gl_FragCoord.xy+fract(time))-.5)*.014; gl_FragColor=vec4(c,1.); }`

export function startLake(canvas: HTMLCanvasElement, progress: { get(): number } | undefined, still: boolean, quality = 0.62, fixed?: { day: number; lit: number }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: !!fixed })
  if (!gl || !gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision) return null
  const prog = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  const [res, time, day, lit] = ['res', 'time', 'day', 'lit'].map((n) => gl.getUniformLocation(prog, n))
  let raf = 0, visible = true, p = progress?.get() ?? 0, scale = quality, slow = 0, last = 0
  const born = performance.now()
  const size = () => { const k = Math.min(devicePixelRatio || 1, 1.5) * scale; canvas.width = Math.max(1, canvas.clientWidth * k); canvas.height = Math.max(1, canvas.clientHeight * k) }
  const draw = (now = performance.now()) => {
    raf = 0
    // A device that cannot keep up gets a softer picture instead of a stuttering one.
    if (!still && last && now - last < 400) { slow = now - last > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && scale > 0.25) { scale *= 0.7; slow = 0; size() } }
    last = now
    p += ((progress?.get() ?? 0) - p) * (still ? 1 : 0.1)
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(res, canvas.width, canvas.height)
    gl.uniform1f(time, still ? 8 : (now - born) / 1000 + 8)
    gl.uniform1f(day, fixed?.day ?? Math.min(Math.max((p - 0.22) / 0.4, 0), 1)); gl.uniform1f(lit, fixed?.lit ?? Math.min(0.12 + p * 1.8, 1))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (visible && !still) raf = requestAnimationFrame(draw)
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(draw) } }
  const ro = new ResizeObserver(() => { size(); kick() })
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() })
  ro.observe(canvas); io.observe(canvas)
  return () => { visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect() }
}
