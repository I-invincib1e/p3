const simplex3 = /* glsl */ `
vec3 mod289(vec3 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

export const sculptureVert = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform vec3 uPointer;
uniform float uPointerStrength;
uniform float uPoke;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vDisp;
${simplex3}
float disp(vec3 p){
  float n = snoise(p * 0.9 + vec3(0.0, uTime * 0.18, 0.0)) * 0.38;
  n += snoise(p * 2.2 - vec3(uTime * 0.22)) * 0.09;
  vec3 w = p + n * 0.8;
  n += snoise(w * 1.6 + uTime * 0.1) * 0.08;
  float d = distance(p, uPointer);
  n -= uPointerStrength * exp(-d * d * 2.5) * 0.35;
  n += uPoke * sin(d * 12.0 - uTime * 10.0) * exp(-d * 1.2) * 0.06;
  return n * uAmp;
}
void main(){
  vec3 p = position;
  vec3 nrm = normalize(normal);
  vec3 ref = abs(nrm.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(nrm, ref));
  vec3 bit = normalize(cross(nrm, tangent));
  float e = 0.012;
  float d0 = disp(p);
  vec3 P = p + nrm * d0;
  vec3 pt = p + tangent * e; pt += normalize(pt) * disp(pt);
  vec3 pb = p + bit * e; pb += normalize(pb) * disp(pb);
  vec3 N = normalize(cross(pt - P, pb - P));
  if (dot(N, nrm) < 0.0) N = -N;
  vDisp = d0;
  vec4 wp = modelMatrix * vec4(P, 1.0);
  vWorldPos = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * N);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const sculptureFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uLight;
uniform float uIri;
uniform float uHue;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vDisp;
vec3 pal(float t){ return 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + t)); }
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = max(dot(N, V), 0.0);
  float fres = pow(1.0 - ndv, 2.2);
  vec3 R = reflect(-V, N);
  float band = pow(max(0.0, sin(R.y * 5.0 + R.x * 1.5 + uTime * 0.25)), 6.0);
  float band2 = pow(max(0.0, sin(R.x * 3.0 - R.z * 2.0 + 1.3)), 12.0);
  vec3 env = vec3(0.015, 0.014, 0.022) + vec3(0.85, 0.83, 0.92) * band * 0.55 + vec3(0.6, 0.5, 1.0) * band2 * 0.35;
  env += vec3(0.25, 0.15, 0.6) * clamp(-R.y, 0.0, 1.0) * 0.6;
  vec3 iri = pal(fres * 1.2 + vDisp * 2.5 + uHue + uTime * 0.03);
  vec3 L = normalize(uLight - vWorldPos);
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(reflect(-L, N), V), 0.0), 60.0);
  vec3 col = env * mix(vec3(1.0), iri, 0.55 * uIri);
  col += iri * fres * 0.75 * uIri;
  col += vec3(0.55, 0.4, 1.0) * diff * 0.12;
  col += vec3(1.0) * spec * 1.1;
  col = col / (1.0 + col * 0.6);
  gl_FragColor = vec4(pow(col, vec3(0.92)), 1.0);
}
`;

export const particlesVert = /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform float uVel;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3 uPointer;
varying float vAlpha;
varying float vSeed;
void main(){
  vec3 p = position;
  float t = uTime * (0.05 + aSeed * 0.08);
  p.x += sin(t + aSeed * 40.0) * 0.25;
  p.y += cos(t * 1.3 + aSeed * 20.0) * 0.25;
  p.z += sin(t * 0.7 + aSeed * 10.0) * 0.2;
  vec3 d = p - uPointer;
  float dist = length(d);
  p += normalize(d + 0.0001) * uVel * exp(-dist * dist * 0.35) * 1.4;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.4 + aSeed) * uPixelRatio * (4.0 / -mv.z);
  vAlpha = 0.25 + 0.75 * fract(aSeed * 13.7);
  vSeed = aSeed;
}
`;

export const particlesFrag = /* glsl */ `
uniform float uTime;
varying float vAlpha;
varying float vSeed;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = clamp(1.0 - d * 2.0, 0.0, 1.0);
  a = a * a * vAlpha * (0.6 + 0.4 * sin(uTime * 2.0 + vSeed * 60.0));
  vec3 col = mix(vec3(0.91, 0.9, 0.95), vec3(0.62, 0.48, 1.0), step(0.6, vSeed));
  gl_FragColor = vec4(col, a * 0.8);
}
`;
