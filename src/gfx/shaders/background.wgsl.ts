export const backgroundWGSL = /* wgsl */ `
struct U {
  u0: vec4f, u1: vec4f, u2: vec4f, u3: vec4f, u4: vec4f,
  trail: array<vec4f, 8>,
};
@group(0) @binding(0) var<uniform> u: U;

struct VOut { @builtin(position) pos: vec4f, @location(0) uv: vec2f };

@vertex
fn vs(@builtin(vertex_index) i: u32) -> VOut {
  var pts = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  var o: VOut;
  o.pos = vec4f(pts[i], 0.0, 1.0);
  o.uv = pts[i] * 0.5 + 0.5;
  return o;
}

fn hash(q: vec2f) -> f32 {
  var p = fract(q * vec2f(123.34, 456.21));
  p = p + dot(p, p + 45.32);
  return fract(p.x * p.y);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let w = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2f(1.0, 0.0)), w.x), mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), w.x), w.y);
}

fn fbm(q: vec2f, oct: f32) -> f32 {
  var v = 0.0;
  var a = 0.5;
  var p = q;
  let m = mat2x2f(1.6, 1.2, -1.2, 1.6);
  for (var i = 0; i < 6; i++) {
    if (f32(i) >= oct) { break; }
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

fn pal(t: f32) -> vec3f {
  return 0.5 + 0.5 * cos(6.28318 * (vec3f(0.0, 0.33, 0.67) + t));
}

@fragment
fn fs(v: VOut) -> @location(0) vec4f {
  let aspect = u.u1.w;
  let t = u.u0.z;
  let oct = u.u0.w;
  var st = vec2f(v.uv.x * aspect, v.uv.y);

  var lr = 0.0;
  if (u.u2.w > 0.001) {
    let ld = st - u.u2.xy;
    lr = length(ld);
    let r2 = u.u2.z * u.u2.z;
    let pull = u.u2.w * r2 / (lr * lr + r2 * 0.35);
    st = st - ld * pull * 0.55;
  }

  if (u.u3.w > 0.001) {
    for (var i = 0; i < 8; i++) {
      let tp = u.trail[i];
      if (tp.z <= 0.001) { continue; }
      let d = st - tp.xy;
      let a = tp.z * exp(-dot(d, d) * 26.0) * 2.4 * u.u4.x;
      let s = sin(a);
      let c = cos(a);
      st = tp.xy + mat2x2f(c, -s, s, c) * d;
    }
  }

  let p = st * 1.6 + vec2f(0.0, u.u3.z * 0.18);
  let w = 3.6 * u.u4.x;
  let q = vec2f(fbm(p + vec2f(0.0, t * 0.04), oct), fbm(p + vec2f(5.2, 1.3) - t * 0.03, oct));
  let r = vec2f(fbm(p + w * q + vec2f(1.7, 9.2) + t * 0.06, oct), fbm(p + w * q + vec2f(8.3, 2.8) - t * 0.05, oct));
  let f = fbm(p + w * r, oct);
  let ink = smoothstep(0.42, 0.86, f);
  let hue = u.u4.y + u.u3.x * 0.11 + u.u3.y * t * 0.12;
  let iri = pal(f * 1.4 + length(r) * 0.6 + hue);

  var col = vec3f(0.027, 0.027, 0.04);
  col += vec3f(0.42, 0.27, 1.0) * 0.2 * ink;
  col += iri * (0.06 + u.u3.y * 0.16) * pow(ink, 3.0);
  let md = st - u.u1.xy;
  col += vec3f(0.5, 0.36, 1.0) * 0.05 * exp(-dot(md, md) * 10.0) * (0.5 + u.u1.z);
  if (u.u2.w > 0.001) {
    col += iri * 0.08 * u.u2.w * exp(-pow((lr - u.u2.z * 0.9) * 22.0, 2.0));
  }
  col *= 1.0 - smoothstep(0.25, 1.35, length(v.uv - 0.5) * 1.45);
  col += (hash(v.pos.xy + fract(t)) - 0.5) / 160.0;
  return vec4f(col, 1.0);
}
`;
