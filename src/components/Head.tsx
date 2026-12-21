import { useEffect, useRef } from "react";
import { art } from "../data/profile";
import { reducedMotion } from "../lib/scroll";

/**
 * The memoji head. The flat picture is wrapped onto a height map so it can turn,
 * and the irises are a separate layer so they can follow the pointer.
 * If WebGL is missing, the plain picture is shown.
 */
const W = 720;
const H = 900;
const PAD = 70;
const CW = W + PAD * 2;
const CH = H + PAD * 2;

const VERT = `
attribute vec2 a; uniform sampler2D geo; uniform vec3 rot; varying vec2 uv;
void main(){
  uv=a; vec2 px=a*vec2(${W}.,${H}.); float d=texture2D(geo,a).r;
  vec3 p=vec3(px-vec2(360.,540.),(d-.3)*300.);
  float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y),cz=cos(rot.z),sz=sin(rot.z);
  p=vec3(p.x*cy+p.z*sy,p.y,p.z*cy-p.x*sy);
  p=vec3(p.x,p.y*cx+p.z*sx,p.z*cx-p.y*sx);
  p.xy=vec2(p.x*cz-p.y*sz,p.x*sz+p.y*cz);
  float k=2600./(2600.-p.z); vec2 q=p.xy*k+vec2(360.,540.)+${PAD}.;
  gl_Position=vec4(q.x/${CW}.*2.-1.,1.-q.y/${CH}.*2.,-p.z/1200.,1.);
}`;

const FRAG = `
precision highp float; varying vec2 uv; uniform sampler2D img,geo,iris; uniform vec2 gaze; uniform vec2 lid;
void eye(inout vec3 c,float m,vec2 p,vec2 ci,vec4 o,float r,float b){
  vec2 s=(p-ci-gaze)/(96.*r/42.)+.5;
  if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){ vec4 i=texture2D(iris,s); c=mix(c,i.rgb,i.a*m); }
  float dx=(p.x-o.x-o.z*.5)/(o.z*.5); if(abs(dx)>1.12) return;
  float top=o.y-3.+42.*dx*dx, bot=o.y+o.w-1.-44.*dx*dx, y=mix(top,bot,b);
  c*=mix(1.,.8,m*smoothstep(12.,0.,p.y-max(y,top)));
  if(b>.01){
    // the painted upper lash sits just outside the opening, so hide it as the lid comes down
    float lash=smoothstep(.62,.4,dot(c,vec3(.33)))*(1.-m)*smoothstep(-20.,-14.,p.y-top)*smoothstep(1.12,1.06,abs(dx))*step(p.y,o.y+o.w*.75);
    c=mix(c,vec3(.84,.71,.58),lash*smoothstep(.1,.6,b));
    float cover=smoothstep(1.,-1.,p.y-y)*m;
    vec3 skin=mix(vec3(.84,.71,.58),vec3(.94,.82,.70),clamp((p.y-o.y)/o.w,0.,1.));
    c=mix(c,skin,cover);
    c=mix(c,vec3(.15,.11,.1),smoothstep(4.5,2.5,abs(p.y-y))*max(m,.0)*smoothstep(0.,.15,b));
  }
}
void main(){
  vec4 t=texture2D(img,uv); if(t.a<.02) discard; vec3 c=t.rgb; vec2 p=uv*vec2(${W}.,${H}.); float m=texture2D(geo,uv).g;
  if(p.y>415.&&p.y<545.){
    if(p.x<363.) eye(c,m,p,vec2(247.6,486.9),vec4(181.,442.,129.,87.),40.6,lid.x);
    else eye(c,m,p,vec2(477.8,486.6),vec4(416.,444.,128.,87.),40.2,lid.y);
  }
  gl_FragColor=vec4(c*t.a,t.a);
}`;

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = no;
    im.src = src;
  });

function program(gl: WebGLRenderingContext) {
  const p = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

export default function Head({ visible }: { visible: { current: boolean } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1) return;
    let raf = 0;
    let dead = false;
    const still = reducedMotion();
    const target = { x: 0, y: 0 };
    const look = { x: 0, y: 0 };
    const eyes = { x: 0, y: 0 };
    let lastMove = -1e9;
    let nextBlink = performance.now() + 1800;
    let blinkAt = -1e9;
    let winkAt = -1e9;

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      const reachX = Math.max(320, window.innerWidth * 0.42);
      const reachY = Math.max(260, window.innerHeight * 0.45);
      target.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / reachX));
      target.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.55)) / reachY));
      lastMove = performance.now();
    };
    const onTap = () => (winkAt = performance.now());

    void Promise.all(["head.webp", "head-geo.png", "iris.png"].map((n) => load(art(n)))).then((images) => {
      if (dead) return;
      const prog = program(gl);
      if (!prog) return;
      gl.useProgram(prog);
      const N = 90;
      const M = 112;
      const pts = new Float32Array((N + 1) * (M + 1) * 2);
      for (let j = 0, k = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
        pts[k++] = i / N;
        pts[k++] = j / M;
      }
      const idx = new Uint16Array(N * M * 6);
      for (let j = 0, k = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const a = j * (N + 1) + i;
          for (const v of [a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1]) idx[k++] = v;
        }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      images.forEach((im, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
      });
      const u = (n: string) => gl.getUniformLocation(prog, n);
      gl.uniform1i(u("img"), 0);
      gl.uniform1i(u("geo"), 1);
      gl.uniform1i(u("iris"), 2);
      const uRot = u("rot");
      const uGaze = u("gaze");
      const uLid = u("lid");
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const dpr = Math.min(1.5, (window.devicePixelRatio || 1) * 0.75);
      canvas.width = CW * dpr;
      canvas.height = CH * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const shut = (at: number, now: number, len: number) => {
        const t = (now - at) / len;
        return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t) ** 0.6;
      };
      const frame = (now: number) => {
        if (!still) raf = requestAnimationFrame(frame);
        if (!visible.current && !still) return;
        // look around on its own when nobody is pointing at anything
        if (now - lastMove > 3500) {
          target.x = Math.sin(now / 2300) * 0.55 * Math.sin(now / 5100 + 1);
          target.y = Math.sin(now / 3100) * 0.3 + 0.05;
        }
        if (now > nextBlink) {
          blinkAt = now;
          nextBlink = now + 2200 + Math.random() * 3200;
        }
        look.x += (target.x - look.x) * 0.075;
        look.y += (target.y - look.y) * 0.075;
        eyes.x += (target.x - eyes.x) * 0.2;
        eyes.y += (target.y - eyes.y) * 0.2;
        const bob = still ? 0 : Math.sin(now / 1500) * 0.012;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform3f(uRot, look.x * 0.31, look.y * 0.17 + bob, look.x * 0.045);
        gl.uniform2f(uGaze, eyes.x * 17, eyes.y * 9);
        const b = shut(blinkAt, now, 190);
        gl.uniform2f(uLid, b, Math.max(b, shut(winkAt, now, 520)));
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      };
      frame(performance.now());
      canvas.style.opacity = "1";
      if (fallbackRef.current) fallbackRef.current.style.opacity = "0";
    });

    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("click", onTap);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("click", onTap);
    };
  }, [visible]);

  return (
    <div className="head">
      <img ref={fallbackRef} src={art("memoji.webp")} alt="Damandeep's memoji: red turban, beard and round glasses" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
