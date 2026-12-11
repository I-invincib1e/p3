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
  float lr = 0.0;
  if (u2.w > 0.001){
    vec2 ld = st - u2.xy; lr = length(ld);
    float r2 = u2.z * u2.z;
    float pull = u2.w * r2 / (lr * lr + r2 * 0.35);
    st -= ld * pull * 0.55;
  }
  if (u3.w > 0.001){
    for (int i = 0; i < 8; i++){
      vec4 tp = uTrail[i];
      if (tp.z <= 0.001) continue;
      vec2 d = st - tp.xy;
      float a = tp.z * exp(-dot(d, d) * 26.0) * 2.4 * u4.x;
      float s = sin(a); float c = cos(a);
      st = tp.xy + mat2(c, -s, s, c) * d;
    }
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
  if (u2.w > 0.001){
    col += iri * 0.08 * u2.w * exp(-pow((lr - u2.z * 0.9) * 22.0, 2.0));
  }
  col *= ss(1.35, 0.25, length(vUv - 0.5) * 1.45);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 160.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

// 0: Vent — Sculptural Acoustic Ribbons & Solar-Violet Harmonics
const previewVoiceFn = /* glsl */ `
vec3 abstractStudy(vec2 p, float t){
  float r = length(p);
  float a = atan(p.y, p.x);
  vec2 q = vec2(fbm(p * 1.8 + vec2(t * 0.08, -t * 0.05), 4.0), fbm(p * 1.8 + vec2(4.1, 2.3), 4.0));
  vec3 bg = mix(vec3(0.035, 0.032, 0.055), vec3(0.14, 0.09, 0.24), ss(0.25, 0.85, q.x));
  float ribbons = 0.0;
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float freq = 2.6 + fi * 0.65;
    float amp = (0.14 + fi * 0.025) * exp(-p.x * p.x * 1.15);
    float y = amp * sin(p.x * freq + t * (0.8 + fi * 0.14) + fi * 1.1) * cos(p.x * 1.4 - t * 0.4 + q.y * 2.0);
    float d = abs(p.y - y);
    ribbons += ss(0.018, 0.0, d) * (0.45 + 0.55 * (1.0 - fi / 6.0));
    ribbons += 0.0022 / (d + 0.004) * 0.18;
  }
  float rings = 0.0;
  for (int j = 0; j < 4; j++){
    float fj = float(j);
    float rad = 0.2 + fj * 0.19 + 0.04 * sin(t * 0.6 + fj * 1.7 + a * 2.0);
    rings += ss(0.008, 0.0, abs(r - rad)) * (0.55 - fj * 0.1);
  }
  vec3 gold = vec3(0.92, 0.72, 0.46);
  vec3 violet = vec3(0.73, 0.61, 1.0);
  vec3 plat = vec3(0.94, 0.92, 0.89);
  return bg + mix(violet, plat, ss(0.2, 1.2, ribbons)) * ribbons * 0.62 + gold * rings * 0.55;
}
`;

// 1: Nox — Sculptural Signal Interference & Cyan-Platinum Relay Lattice
const previewRelayFn = /* glsl */ `
vec3 abstractStudy(vec2 p, float t){
  vec2 wp = p + 0.14 * vec2(sin(p.y * 3.5 + t * 0.5), cos(p.x * 3.5 - t * 0.4));
  float f1 = fbm(wp * 2.4 + t * 0.06, 4.0);
  float f2 = fbm(wp * 4.2 - t * 0.08 + f1 * 2.0, 4.0);
  float contour = abs(fract(f2 * 6.0 + t * 0.08) - 0.5);
  float lines = ss(0.055, 0.0, contour);
  float sweep = ss(0.025, 0.0, abs(sin((p.x * 1.1 + p.y * 0.7) * 5.0 - t * 0.9 + f1 * 3.2)));
  float glow = exp(-length(p - vec2(0.18 * sin(t * 0.4), 0.12 * cos(t * 0.3))) * 2.6);
  vec3 base = mix(vec3(0.03, 0.04, 0.065), vec3(0.08, 0.16, 0.22), f1);
  vec3 cyan = vec3(0.56, 0.86, 0.94);
  vec3 silver = vec3(0.84, 0.82, 0.96);
  return base + cyan * lines * 0.55 + silver * sweep * 0.35 + cyan * glow * 0.28;
}
`;

// 2: CodeSaathi — Architectural Light Planes & Monolith Strata
const previewStrataFn = /* glsl */ `
vec3 abstractStudy(vec2 p, float t){
  float ang = 0.42;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 rp = rot * p;
  float warp = fbm(rp * 1.9 + vec2(t * 0.05, -t * 0.04), 5.0);
  float bands = sin(rp.x * 11.0 + warp * 5.5 + t * 0.35);
  float razor = pow(max(0.0, 1.0 - abs(bands)), 6.0);
  float gridX = ss(0.014, 0.0, abs(fract(rp.x * 4.0 + 0.5) - 0.5));
  float gridY = ss(0.014, 0.0, abs(fract(rp.y * 4.0 + 0.5) - 0.5));
  float lattice = (gridX + gridY) * 0.14 * ss(0.9, 0.1, length(p));
  vec3 obsidian = vec3(0.04, 0.038, 0.058);
  vec3 warmPlat = vec3(0.93, 0.89, 0.83);
  vec3 violet = vec3(0.71, 0.58, 0.98);
  vec3 col = mix(obsidian, vec3(0.15, 0.13, 0.22), ss(0.25, 0.78, warp));
  col += mix(violet, warmPlat, ss(0.35, 0.75, warp)) * razor * 0.65;
  col += warmPlat * lattice;
  return col;
}
`;

// 3: CORTANA — Ethereal Orbital Neural Prism & Caustics
const previewNeuralFn = /* glsl */ `
vec3 abstractStudy(vec2 p, float t){
  float r = length(p);
  float f = fbm(p * 2.2 + vec2(cos(t * 0.09), sin(t * 0.07)), 5.0);
  vec3 col = mix(vec3(0.04, 0.03, 0.06), vec3(0.18, 0.1, 0.25), f);
  col += vec3(0.82, 0.62, 0.96) * 0.05 / (r + 0.08);
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    float rad = 0.16 + fi * 0.095;
    float ang = t * (0.24 + fi * 0.06) * (mod(fi, 2.0) * 2.0 - 1.0) + fi * 1.9;
    vec2 node = vec2(cos(ang), sin(ang) * 0.72) * rad;
    col += vec3(0.94, 0.88, 0.96) * 0.0032 / (dot(p - node, p - node) + 0.0012);
    float ring = abs(length(vec2(p.x, p.y / 0.72)) - rad);
    col += vec3(0.72, 0.6, 1.0) * ss(0.005, 0.0, ring) * 0.28;
  }
  float caustic = pow(abs(sin(f * 10.0 - t * 0.5 + r * 4.0)), 7.0);
  col += vec3(0.95, 0.74, 0.86) * caustic * 0.34;
  return col;
}
`;

// 4: Shader Laboratory — Iridescent Liquid Obsidian-Chrome Flow
const previewLiquidFn = /* glsl */ `
vec3 abstractStudy(vec2 p, float t){
  vec2 q = vec2(fbm(p * 1.9 + t * 0.09, 5.0), fbm(p * 1.9 + vec2(5.2, 1.3) - t * 0.07, 5.0));
  vec2 r = vec2(fbm(p * 2.1 + 3.2 * q + vec2(1.7, 9.2) + t * 0.05, 5.0), fbm(p * 2.1 + 3.2 * q + vec2(8.3, 2.8) - t * 0.05, 5.0));
  float f = fbm(p * 2.0 + 3.4 * r, 5.0);
  vec3 iri = pal(f * 1.7 + length(q) * 0.8 + t * 0.04);
  float specular = pow(abs(sin(f * 13.0 + t * 0.7)), 9.0);
  vec3 chrome = mix(vec3(0.05, 0.048, 0.08), iri * 0.78, ss(0.32, 0.82, f));
  return chrome + vec3(0.94, 0.91, 0.98) * specular * 0.42;
}
`;

const PREVIEW_MODE_FNS = [
  previewVoiceFn,
  previewRelayFn,
  previewStrataFn,
  previewNeuralFn,
  previewLiquidFn,
] as const;

const specializedPreviewCache = new Map<number, string>();

/**
 * Compiles a specialized single-mode fragment shader for `ShaderPreview` cards
 * (modes 0..4), avoiding the 5x compile & register overhead of an uber-shader.
 * Uniform branches also skip hover lensing when unhovered and post-reveal dissolve fbm.
 */
export function buildPreviewFrag(mode: number): string {
  const clamped = Math.max(0, Math.min(PREVIEW_MODE_FNS.length - 1, Math.round(mode)));
  const cached = specializedPreviewCache.get(clamped);
  if (cached) return cached;

  const src = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform float uMode; uniform float uReveal;
uniform float uHover; uniform vec2 uMouse; uniform sampler2D uTex; uniform float uHasTex;
varying vec2 vUv;
${common}
${PREVIEW_MODE_FNS[clamped]}
void main(){
  vec2 uv = vUv; float aspect = uRes.x / max(uRes.y, 1.0);
  if (uHover > 0.001){
    vec2 m = uMouse;
    vec2 dm = (uv - m) * vec2(aspect, 1.0);
    float lens = uHover * 0.09 * exp(-dot(dm, dm) * 7.5);
    uv -= (uv - m) * lens;
  }
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec3 col = abstractStudy(p, uTime);

  if (uHasTex > 0.5){
    vec3 tex = texture2D(uTex, uv).rgb;
    col = tex * (0.85 + uHover * 0.15) + col * 0.25;
  }

  col += vec3(0.025, 0.022, 0.042);
  col *= 1.0 + uHover * 0.22;
  if (uReveal < 1.1){
    float n = fbm(vUv * 4.5 + 2.4, 4.0);
    float edge = ss(0.06, 0.0, abs(n - uReveal + 0.05));
    float mask = step(n, uReveal);
    col = col * mask + vec3(0.72, 0.6, 1.0) * edge * (1.0 - step(1.05, uReveal)) * 1.4;
  }
  col *= ss(1.3, 0.28, length(vUv - 0.5) * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
`;
  specializedPreviewCache.set(clamped, src);
  return src;
}

export const previewFrag = buildPreviewFrag(0);


