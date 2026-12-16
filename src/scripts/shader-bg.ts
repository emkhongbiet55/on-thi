// Nền động bằng WebGL: dải màu tím – xanh băng – hồng chảy chậm như lụa,
// sáng nhẹ quanh con trỏ. Vẽ ở độ phân giải thấp (dải màu mờ nên không cần nét)
// và tối đa ~30 khung/giây để không tốn pin. Không có WebGL → giữ nền aurora CSS.

const FRAG = `
precision mediump float;
uniform vec2 r;
uniform float t;
uniform vec2 m;
uniform float light;

float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * n(p); p = p * 2.02 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  vec2 p = (gl_FragCoord.xy - 0.5 * r) / min(r.x, r.y);
  float T = t * 0.035;
  vec2 q = vec2(fbm(p * 1.3 + T), fbm(p * 1.3 - T + 5.2));
  vec2 w = vec2(fbm(p * 1.5 + 2.0 * q + vec2(1.7, 9.2) + T * 1.3), fbm(p * 1.5 + 2.0 * q + vec2(8.3, 2.8) - T));
  float f = fbm(p * 1.1 + 2.6 * w);

  vec3 violet = vec3(0.486, 0.361, 1.0);
  vec3 ice = vec3(0.133, 0.827, 0.933);
  vec3 rose = vec3(1.0, 0.302, 0.553);
  vec3 c = mix(violet, ice, clamp(w.x * 1.5 - 0.35, 0.0, 1.0));
  c = mix(c, rose, clamp(q.y * q.y * 1.8 - 0.45, 0.0, 1.0) * 0.75);

  float glow = smoothstep(0.3, 0.95, f);
  float top = smoothstep(-0.15, 1.0, uv.y) * 0.85 + 0.15;
  float md = length((uv - m) * vec2(r.x / r.y, 1.0));
  float ml = exp(-md * md * 5.0);

  vec3 col;
  if (light > 0.5) {
    col = mix(vec3(0.961, 0.965, 0.984), c, glow * 0.30 * top + ml * 0.10);
  } else {
    col = mix(vec3(0.027, 0.027, 0.047), c, glow * 0.62 * top + ml * 0.16);
  }
  col += (h(gl_FragCoord.xy + t) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

import { MOTION_EVENT, motionOff } from '../lib/motion';

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

export function startShaderBackground(canvas: HTMLCanvasElement): void {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uR = gl.getUniformLocation(prog, 'r');
  const uT = gl.getUniformLocation(prog, 't');
  const uM = gl.getUniformLocation(prog, 'm');
  const uL = gl.getUniformLocation(prog, 'light');

  const SCALE = 0.42; // vẽ thưa rồi để trình duyệt phóng lên: rẻ mà vẫn mịn
  const resize = () => {
    const w = Math.max(1, Math.round(innerWidth * SCALE));
    const hgt = Math.max(1, Math.round(innerHeight * SCALE));
    if (canvas.width !== w || canvas.height !== hgt) {
      canvas.width = w;
      canvas.height = hgt;
      gl.viewport(0, 0, w, hgt);
    }
  };
  resize();
  addEventListener('resize', resize, { passive: true });

  const mouse = { x: 0.7, y: 0.75, tx: 0.7, ty: 0.75 };
  addEventListener(
    'pointermove',
    (e) => {
      mouse.tx = e.clientX / innerWidth;
      mouse.ty = 1 - e.clientY / innerHeight;
    },
    { passive: true },
  );

  const reduce = { get matches() { return motionOff(); } };
  const start = performance.now() - 40_000; // bắt đầu giữa chừng cho hình đẹp ngay
  let last = 0;
  let raf = 0;

  const draw = (now: number) => {
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    gl.uniform2f(uR, canvas.width, canvas.height);
    gl.uniform1f(uT, (now - start) / 1000);
    gl.uniform2f(uM, mouse.x, mouse.y);
    gl.uniform1f(uL, document.documentElement.dataset.theme === 'light' ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - last < 33) return;
    last = now;
    draw(now);
  };

  const run = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) return;
    if (reduce.matches) draw(performance.now());
    else raf = requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', run);
  addEventListener(MOTION_EVENT, run);
  // đổi giao diện sáng/tối khi đang giảm chuyển động: vẽ lại một khung
  new MutationObserver(() => reduce.matches && draw(performance.now())).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  draw(performance.now());
  document.documentElement.classList.add('has-gl');
  run();
}
