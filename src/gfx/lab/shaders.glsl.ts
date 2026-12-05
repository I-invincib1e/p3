import { common } from '@/gfx/shaders/fragments.glsl';

export const liquidFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uPress;
uniform float uTurb; uniform float uDistort; uniform float uHue; uniform float uIri; uniform float uOct;
varying vec2 vUv;
${common}
void main(){
  float aspect = uRes.x / uRes.y;
  vec2 st = vec2(vUv.x * aspect, vUv.y);
  vec2 m = vec2(uMouse.x * aspect, uMouse.y);
  vec2 dm = st - m; float dl = length(dm);
  st -= dm * (0.22 + uPress * 0.35) * exp(-dl * dl * 9.0) * uDistort;
  st += normalize(dm + 1e-4) * sin(dl * 46.0 - uTime * 7.0) * 0.006 * uPress * exp(-dl * 5.0);
  vec2 p = st * 2.0; float t = uTime; float w = 1.5 + 3.5 * uTurb;
  vec2 q = vec2(fbm(p + t * 0.05, uOct), fbm(p + vec2(5.2, 1.3) - t * 0.04, uOct));
  vec2 r = vec2(fbm(p + w * q + vec2(1.7, 9.2) + t * 0.07, uOct), fbm(p + w * q + vec2(8.3, 2.8) - t * 0.06, uOct));
  float e = 0.008;
  float h = fbm(p + w * r, uOct);
  float hx = fbm(p + w * r + vec2(e, 0.0), uOct);
  float hy = fbm(p + w * r + vec2(0.0, e), uOct);
  vec3 n = normalize(vec3((h - hx) * 18.0, (h - hy) * 18.0, 0.22));
  vec3 L = normalize(vec3(m - st, 0.7));
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 48.0);
  float env = 0.5 + 0.5 * sin(n.x * 7.0 + n.y * 5.0 + t * 0.3);
  vec3 chrome = vec3(0.05, 0.05, 0.07) + vec3(0.78, 0.77, 0.86) * pow(env, 3.0) * 0.7;
  vec3 iri = pal(h * 2.4 + n.x * 0.8 + n.y * 0.3 + uHue);
  float fres = pow(1.0 - n.z, 1.5);
  vec3 col = mix(chrome, chrome * 0.35 + iri * (0.55 + fres), uIri) * (0.3 + h * 1.1);
  col += spec * vec3(1.0, 0.98, 1.0);
  col *= ss(1.3, 0.3, length(vUv - 0.5) * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
`;

export const horizonFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uHole;
uniform float uMass; uniform float uLens; uniform float uOrbit; uniform float uDisk; uniform float uHue;
varying vec2 vUv;
${common}
vec3 sky(vec2 p){
  vec3 c = vec3(0.0);
  for (int i = 0; i < 3; i++){
    float s = 22.0 + float(i) * 26.0;
    vec2 g = p * s + float(i) * 13.1; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
    float h = hash(id);
    if (h > 0.9){
      vec2 o = vec2(hash(id + 1.3), hash(id + 2.7)) - 0.5;
      c += mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.85, 0.7), hash(id + 5.0)) * ss(0.09, 0.0, length(f - o * 0.7)) * (h - 0.9) * 9.0;
    }
  }
  float n = fbm(p * 1.4 + 3.0, 4.0);
  c += pal(n * 0.5 + uHue + 0.55) * 0.1 * ss(0.45, 0.9, n);
  return c;
}
vec4 disk(vec2 d, float rs, float t){
  vec2 q = vec2(d.x, d.y / 0.26);
  float rr = length(q); float ang = atan(q.y, q.x);
  float band = ss(rs * 2.6, rs * 3.4, rr) * ss(rs * 11.0, rs * 4.5, rr);
  float sw = fbm(vec2(ang * 2.0 + t * uOrbit * 1.4 / (rr * 6.0 + 0.2), rr * 26.0), 4.0);
  float beam = 1.0 + 0.85 * (-q.x / (rr + 1e-4));
  vec3 hot = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.92, 0.85), ss(rs * 9.0, rs * 3.0, rr));
  hot = mix(hot, pal(uHue + rr * 2.0), 0.25);
  return vec4(hot * (0.4 + sw * 1.3) * beam * uDisk, band);
}
void main(){
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 d = p - uHole; float r = length(d);
  float rs = 0.045 * uMass;
  float thetaE2 = rs * rs * 9.0 * uLens;
  vec2 src = p - d / (r * r + 1e-5) * thetaE2;
  vec2 sd = src - uHole;
  float t = uTime;
  vec3 col = sky(src * 1.1 + vec2(t * 0.004, 0.0));
  vec2 star = uHole + vec2(cos(t * uOrbit * 0.5), sin(t * uOrbit * 0.5) * 0.3) * rs * 16.0;
  vec2 ds = src - star;
  col += vec3(0.85, 0.9, 1.0) * 0.00035 / (dot(ds, ds) + 0.00002);
  vec4 back = disk(sd, rs, t);
  col = mix(col, back.rgb, back.a * 0.9);
  float shadow = ss(rs * 2.45, rs * 2.75, r);
  col *= shadow;
  col += vec3(1.0, 0.86, 0.7) * exp(-pow((r - rs * 2.6) / (rs * 0.09), 2.0)) * 0.9 * uDisk;
  if (d.y < 0.0){
    vec4 front = disk(d, rs, t);
    col = mix(col, front.rgb, front.a * ss(0.0, -rs * 0.6, d.y) * 0.95);
  }
  col *= ss(1.4, 0.3, length(vUv - 0.5) * 1.5);
  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 200.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export const recursionFrag = /* glsl */ `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uCenter; uniform float uZoom;
uniform float uIter; uniform float uHue; uniform float uCycle; uniform float uJulia; uniform vec2 uC;
varying vec2 vUv;
${common}
void main(){
  float aspect = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 z; vec2 c;
  if (uJulia > 0.5){ z = p * 3.0 / uZoom; c = uC; }
  else { c = uCenter + p * 2.8 / uZoom; z = vec2(0.0); }
  float it = 0.0; float m2 = 0.0; float trap = 1e9;
  for (int i = 0; i < 600; i++){
    if (float(i) >= uIter) break;
    z = vec2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
    m2 = dot(z, z);
    trap = min(trap, abs(z.y) + abs(z.x) * 0.15);
    if (m2 > 256.0) break;
    it += 1.0;
  }
  vec3 col;
  if (it >= uIter){
    col = vec3(0.015, 0.014, 0.024) + vec3(0.5, 0.4, 1.0) * 0.06 * ss(0.3, 0.0, trap);
  } else {
    float sm = it - log2(log2(m2)) + 4.0;
    float k = sqrt(max(sm, 0.0)) * uCycle * 0.35 + uHue + uTime * 0.015;
    vec3 iri = pal(k);
    float glow = ss(0.0, 1.0, sm / min(uIter, 120.0));
    col = mix(vec3(0.02, 0.02, 0.035), iri, 0.12 + 0.88 * pow(glow, 0.8));
    col += vec3(1.0) * pow(glow, 6.0) * 0.4;
  }
  col *= ss(1.4, 0.35, length(vUv - 0.5) * 1.5);
  gl_FragColor = vec4(col, 1.0);
}
`;
