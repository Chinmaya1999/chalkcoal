import { useEffect, useRef, useState } from 'react';

// The product photo seen through water: it floods as the washes begin and drains at wash 100,
// leaving the untouched photo. Plain WebGL, one full-screen triangle.
const VERT = 'attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const FRAG = `
precision highp float;
uniform sampler2D img; uniform vec2 cover; uniform float time, level, aspect;
varying vec2 v;
vec2 hash(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float caustic(vec2 p){
  vec2 i = p;
  float c = 0.;
  for (int n = 1; n < 4; n++) {
    float t = time * (.35 + .1 * float(n));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + t) / .6), p.y / (cos(i.y + t) / .6)));
  }
  return pow(clamp(1.35 - sqrt(c / 3.), 0., 1.), 5.);
}
vec3 bubbles(vec2 uv, float scale, float speed){
  vec2 g = vec2(uv.x * aspect, uv.y - time * speed) * scale;
  vec2 id = floor(g), h = hash(id);
  vec2 d = fract(g) - .5 - (h - .5) * .55;
  d.x += sin(time * 2. + h.y * 6.3) * .06;
  float r = .05 + h.x * .11, l = length(d);
  float ring = smoothstep(r, r - .03, l) * (.25 + .75 * smoothstep(r - .08, r, l));
  float spark = smoothstep(r * .3, 0., length(d + vec2(r * .35, -r * .35)));
  return vec3(ring * .5 + spark) * step(.45, h.y);
}
void main(){
  float surface = level + sin(v.x * 9. + time * 2.1) * .012 + sin(v.x * 23. - time * 3.3) * .005;
  float wet = smoothstep(.006, -.006, v.y - surface);
  vec2 ripple = vec2(sin(v.y * 26. + time * 2.3) + sin(v.x * 11. + v.y * 9. - time * 1.7),
                     cos(v.x * 22. + time * 1.9) + sin(v.y * 13. + time * 1.3)) * .0042;
  vec2 uv = (v + ripple * wet - .5) * cover + .5;
  vec3 col = texture2D(img, uv).rgb;
  vec3 under = col * vec3(.76, .88, .94);
  under += caustic(vec2(v.x * aspect, v.y) * 7.) * (.035 + col * .3); // light plays on the water, black stays deep
  under += bubbles(v, 12., .09) * .42 + bubbles(v + .37, 24., .16) * .28;
  under *= .93 + .1 * smoothstep(0., level + .01, v.y);
  col = mix(col, under, wet);
  col += smoothstep(.009, 0., abs(v.y - surface)) * .55 * step(.001, level) * step(level, 1.02);
  gl_FragColor = vec4(col, 1.);
}`;

export default function WaterPhoto({ src, alt, state }) {
  const canvas = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    const gl = c?.getContext('webgl', { antialias: false });
    if (!gl) return setFailed(true);
    let raf = 0, dead = false, visible = true, ratio = 1, p = state.n / 100, last = performance.now(), time = 0;
    const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFailed(true);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['cover', 'time', 'level', 'aspect'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr);
      gl.viewport(0, 0, c.width, c.height);
    };
    const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (!visible) return;
      time += dt;
      p += (state.n / 100 - p) * (1 - Math.exp(-dt * 6));
      const box = c.width / c.height || 1;
      gl.uniform2f(u.cover, Math.min(1, box / ratio), Math.min(1, ratio / box));
      gl.uniform1f(u.aspect, box);
      gl.uniform1f(u.time, time);
      // floods over the first washes, drains on the last ones
      gl.uniform1f(u.level, smooth(0.015, 0.16, p) * (1 - smooth(0.86, 0.99, p)) * 1.08 - 0.03);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (dead) return;
      ratio = img.width / img.height;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      size();
      raf = requestAnimationFrame(frame);
    };
    img.onerror = () => setFailed(true);
    img.src = src;

    const ro = new ResizeObserver(size);
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(c);
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [src, state]);

  if (failed) return <img src={src} alt={alt} />;
  return <canvas ref={canvas} role="img" aria-label={alt} />;
}
