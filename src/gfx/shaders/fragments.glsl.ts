export const common = /* glsl */ `
float ss(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p, float oct){
  float v = 0.0; float a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++){ if (float(i) >= oct) break; v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
vec3 pal(float t){ return 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + t)); }
`;

export const fullscreenVert = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const backgroundFrag = /* glsl */ `
precision highp float;
uniform vec4 u0; uniform vec4 u1; uniform vec4 u2; uniform vec4 u3; uniform vec4 u4;
uniform vec4 uTrail[8];
varying vec2 vUv;
${common}
void main(){
  float aspect = u1.w; float t = u0.z; float oct = u0.w;
  vec2 st = vec2(vUv.x * aspect, vUv.y);
  vec2 ld = st - u2.xy; float lr = length(ld);
  float pull = u2.w * u2.z * u2.z / (lr * lr + u2.z * u2.z * 0.35);
  st -= ld * pull * 0.55;
  for (int i = 0; i < 8; i++){
    vec4 tp = uTrail[i]; vec2 d = st - tp.xy;
    float a = tp.z * exp(-dot(d, d) * 26.0) * 2.4 * u4.x;
    float s = sin(a); float c = cos(a);
    st = tp.xy + mat2(c, -s, s, c) * d;
  }
  vec2 p = st * 1.6 + vec2(0.0, u3.z * 0.18);
  float w = 3.6 * u4.x;
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.04), oct), fbm(p + vec2(5.2, 1.3) - t * 0.03, oct));
  vec2 r = vec2(fbm(p + w * q + vec2(1.7, 9.2) + t * 0.06, oct), fbm(p + w * q + vec2(8.3, 2.8) - t * 0.05, oct));
  float f = fbm(p + w * r, oct);
  float ink = ss(0.42, 0.86, f);
  float hue = u4.y + u3.x * 0.11 + u3.y * t * 0.12;
  vec3 iri = pal(f * 1.4 + length(r) * 0.6 + hue);
  vec3 col = vec3(0.027, 0.027, 0.04);
  col += vec3(0.42, 0.27, 1.0) * 0.2 * ink;
  col += iri * (0.06 + u3.y * 0.16) * pow(ink, 3.0);
  vec2 md = st - u1.xy;
  col += vec3(0.5, 0.36, 1.0) * 0.05 * exp(-dot(md, md) * 10.0) * (0.5 + u1.z);
  col += iri * 0.08 * u2.w * exp(-pow((lr - u2.z * 0.9) * 22.0, 2.0));
  col *= ss(1.35, 0.25, length(vUv - 0.5) * 1.45);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export const previewFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uMode; uniform float uReveal;
uniform float uHover; uniform vec2 uMouse; uniform sampler2D uTex; uniform float uHasTex;
varying vec2 vUv;
${common}
vec3 voice(vec2 p, float t){
  float r = length(p); float a = atan(p.y, p.x);
  float rings = 0.0;
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    float rr = fract(t * 0.18 + fi * 0.2) * 1.4;
    float wob = 0.03 * sin(a * (3.0 + fi) + t * 2.0) * (1.0 - rr);
    rings += ss(0.012, 0.0, abs(r - rr - wob)) * (1.0 - rr / 1.4);
  }
  float wave = 0.0;
  float amp = 0.18 * exp(-p.x * p.x * 3.0) * (0.6 + 0.4 * sin(t * 3.0));
  float y = amp * sin(p.x * 18.0 + t * 4.0) * sin(p.x * 3.0 - t);
  wave = ss(0.01, 0.0, abs(p.y - y));
  return vec3(0.85, 0.83, 0.95) * wave + vec3(0.55, 0.4, 1.0) * rings * 0.8;
}
vec3 code(vec2 p, float t){
  vec2 g = p * vec2(14.0, 22.0); g.y += t * 1.6 * (0.6 + hash(vec2(floor(g.x), 3.0)));
  vec2 id = floor(g); vec2 f = fract(g);
  float on = step(0.55, hash(id)) * step(hash(id + 7.0), 0.8);
  float len = hash(id * 1.7);
  float glyph = on * step(abs(f.y - 0.5), 0.18) * step(f.x, 0.2 + len * 0.7);
  float pulse = 0.4 + 0.6 * step(0.92, hash(id + floor(t * 2.0)));
  vec3 c = mix(vec3(0.5, 0.88, 1.0), vec3(0.68, 0.58, 1.0), hash(vec2(id.x, 1.0)));
  return c * glyph * pulse * 0.9;
}
vec3 neural(vec2 p, float t){
  float r = length(p);
  vec3 col = vec3(1.0, 0.62, 0.8) * 0.06 / (r + 0.05);
  for (int i = 0; i < 7; i++){
    float fi = float(i);
    float rad = 0.22 + fi * 0.09; float sp = 0.3 + hash(vec2(fi, 2.0)) * 0.6;
    float ang = t * sp * (mod(fi, 2.0) * 2.0 - 1.0) + fi * 2.1;
    vec2 node = vec2(cos(ang), sin(ang)) * rad;
    col += vec3(0.7, 0.55, 1.0) * 0.004 / (dot(p - node, p - node) + 0.0006);
    col += vec3(0.6, 0.5, 0.9) * ss(0.004, 0.0, abs(r - rad)) * 0.25;
    vec2 pa = p; vec2 ba = node;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    col += vec3(1.0, 0.6, 0.85) * ss(0.004, 0.0, length(pa - ba * h)) * 0.35 * (0.5 + 0.5 * sin(t * 3.0 + fi));
  }
  return col;
}
vec3 liquid(vec2 p, float t){
  vec2 q = vec2(fbm(p * 2.0 + t * 0.1, 5.0), fbm(p * 2.0 + vec2(5.2, 1.3) - t * 0.08, 5.0));
  float f = fbm(p * 2.0 + 4.0 * q + t * 0.05, 5.0);
  vec3 iri = pal(f * 2.0 + length(q) + t * 0.05);
  float band = pow(abs(sin(f * 12.0 + t)), 8.0);
  return mix(vec3(0.05, 0.05, 0.08), iri * 0.8, ss(0.35, 0.8, f)) + band * 0.35;
}
void main(){
  vec2 uv = vUv; float aspect = uRes.x / uRes.y;
  vec2 m = uMouse;
  vec2 dm = (uv - m) * vec2(aspect, 1.0);
  float lens = uHover * 0.08 * exp(-dot(dm, dm) * 9.0);
  uv -= (uv - m) * lens;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = uTime;
  vec3 col;
  if (uMode < 0.5) col = voice(p, t);
  else if (uMode < 1.5) col = code(p, t);
  else if (uMode < 2.5) col = neural(p, t);
  else col = liquid(p, t);
  if (uHasTex > 0.5){
    vec3 tex = texture2D(uTex, uv).rgb;
    col = tex * (0.85 + uHover * 0.15) + col * 0.25;
  }
  col += vec3(0.03, 0.025, 0.05);
  col *= 1.0 + uHover * 0.25;
  float n = fbm(vUv * 5.0 + 3.0, 4.0);
  float edge = ss(0.06, 0.0, abs(n - uReveal + 0.05));
  float mask = step(n, uReveal);
  col = col * mask + vec3(0.6, 0.45, 1.0) * edge * (1.0 - step(1.05, uReveal)) * 1.6;
  col *= ss(1.2, 0.35, length(vUv - 0.5) * 1.6);
  gl_FragColor = vec4(col, 1.0);
}
`;
