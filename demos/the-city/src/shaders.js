const glsl = s => '#version 300 es\nprecision highp float;\n' + s

const VS = glsl(`
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec3 iX;
layout(location=3) in vec3 iY;
layout(location=4) in vec3 iZ;
layout(location=5) in vec3 iO;
layout(location=6) in vec2 iM;
uniform mat4 uVP;
uniform bool uRound;
out vec3 vW, vN;
out vec2 vUV;
flat out vec2 vM;
flat out vec3 vAxis, vO;
flat out float vSize;
void main() {
  vec3 s = vec3(length(iX), length(iY), length(iZ));
  vec3 q = aPos * s;
  vW = iO + iX * aPos.x + iY * aPos.y + iZ * aPos.z;
  vN = normalize(iX / (s.x * s.x) * aNor.x + iY / (s.y * s.y) * aNor.y + iZ / (s.z * s.z) * aNor.z);
  vec3 a = abs(aNor);
  if (a.y > .5) vUV = q.xz;
  else if (uRound) vUV = vec2(atan(aPos.z, aPos.x) * s.x * .5, q.y);
  else vUV = a.x > .5 ? q.zy : q.xy;
  vM = iM;
  vAxis = iY / s.y;
  vO = iO;
  vSize = s.x + s.y + s.z - max(s.x, max(s.y, s.z)) - min(s.x, min(s.y, s.z));
  gl_Position = uVP * vec4(vW, 1);
}`)

const FS_SHADOW = glsl(`out vec4 o; void main() { o = vec4(1); }`)

const FS_SCENE = glsl(`
in vec3 vW, vN;
in vec2 vUV;
flat in vec2 vM;
flat in vec3 vAxis, vO;
flat in float vSize;
uniform mat4 uLightVP;
uniform vec3 uLight, uEye, uFwd;
uniform float uFog, uFogStart, uTexel, uHatch, uMist, uContrast;
uniform sampler2D uShadow;
uniform bool uOrtho, uRound;
uniform float uPix, uMess;
layout(location=0) out vec4 oGeo;
layout(location=1) out vec4 oInk;

float h1(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y);
}

float shadeAt(vec3 n, vec3 off) {
  vec4 c = uLightVP * vec4(vW + off + n * uTexel * 2., 1);
  vec3 p = c.xyz * .5 + .5;
  if (any(lessThan(p, vec3(0))) || any(greaterThan(p, vec3(1)))) return 1.;
  return texture(uShadow, p.xy).r < p.z - .0006 ? 0. : 1.;
}
float shade(vec3 n) { return shadeAt(n, vec3(0)); }

// sparse pen strokes running along uv.y; d is how crowded they are
float streaks(vec2 uv, float d, float seed, float len) {
  if (d < .02) return 0.;
  float fw = max(length(vec2(dFdx(uv.x), dFdy(uv.x))), 1e-5);
  float p = exp2(ceil(log2(fw * uHatch)));
  float px = fw / p;
  float x = uv.x / p + (noise(vec2(uv.y * .3, seed)) - .5) * .4 * (.6 + 1.8 * uMess);
  float i = floor(x), r = h1(vec2(i, seed + 3.));
  float along = noise(vec2(i * 7.7 + seed, uv.y * len + r * 40.));
  float on = smoothstep(1. - d, 1.02 - d, along * .7 + r * .3);
  return step(abs(fract(x) - .5), px * (.45 + 1.5 * r * d) * on);
}

// ruled lines across x; duty is the inked share of each gap
float rule(float x, float y, float duty, float seed) {
  float fw = max(length(vec2(dFdx(x), dFdy(x))), 1e-5);
  float p = exp2(ceil(log2(fw * uHatch * .42)));
  float u = x / p + (noise(vec2(y * .5, seed)) - .5) * .16 * (.6 + 2.2 * uMess);
  float r = h1(vec2(floor(u), seed));
  float along = noise(vec2(floor(u) * 3.3 + seed, y * .2));
  float gone = step(.8 - .14 * uMess, along);
  return step(abs(fract(u) - .5), duty * (.35 + .3 * r) * (.55 + .9 * along)) * (1. - gone);
}

// fine square mesh following the surface
float squares(vec2 uv, float t, float seed) {
  float a = 1. - sqrt(1. - t);
  return max(rule(uv.x, uv.y, a, seed), rule(uv.y, uv.x, a, seed + 7.));
}

// loose pen hatching: more layers at new angles as tone deepens
float sketch(vec2 uv, float t, float seed) {
  float a0 = .3 + (h1(vec2(seed, 1.)) - .5) * .2 * (.6 + 1.2 * uMess), ink = 0.;
  for (int k = 0; k < 3; k++) {
    float th = k == 0 ? .1 : k == 1 ? .38 : .62;
    if (t < th) break;
    float a = a0 + (k == 0 ? 0. : k == 1 ? .4 : -.32), c = cos(a), sn = sin(a);
    float patchy = noise(uv * .22 + seed + float(k) * 9.);
    float d = clamp((t - th) / .3, 0., 1.) * (.55 + .6 * patchy);
    ink = max(ink, streaks(vec2(c * uv.x + sn * uv.y, c * uv.y - sn * uv.x), .35 + .65 * d, seed + float(k) * 13., .6));
  }
  return ink;
}

// big: a vast plain face carries only a few long joints, far apart, or it starts to look like brickwork
float seams(vec2 uv, float seed, bool big) {
  float ink = 0.;
  for (int k = 0; k < 2; k++) {
    if (big && k == 1) break;
    float s = big ? 19. : k == 0 ? 6.4 : 1.6;
    vec2 g = uv / vec2(s, s * .75) + seed;
    // panel joints are drawn freehand: they wander, thin out and stop short
    g += (vec2(noise(uv.yx * .4 + seed), noise(uv * .4 + seed + 5.)) - .5) * .05 * (.6 + 1.6 * uMess);
    vec2 fw = vec2(length(vec2(dFdx(g.x), dFdy(g.x))), length(vec2(dFdx(g.y), dFdy(g.y))));
    if (max(fw.x, fw.y) > .07) continue;
    vec2 i = floor(g), f = fract(g);
    if (k == 1 && h1(floor(uv / 6.4 + seed)) < .62) continue;
    float pa = noise(vec2(i.x * 3.1 + seed, g.y * 1.9)), pb = noise(vec2(g.x * 1.9, i.y * 3.1 + seed + 4.));
    float a = step(f.x, fw.x * (.4 + 2.2 * pa)) * step(big ? .62 : .35, h1(i + seed)) * step(.36, pa);
    float b = step(f.y, fw.y * (.4 + 2.2 * pb)) * step(big ? .58 : .25, h1(i.yx + seed + 9.)) * step(.36, pb);
    ink = max(ink, max(a, b));
  }
  return ink;
}

void main() {
  vec3 n = normalize(vN);
  float z = uFwd == vec3(0) ? length(vW - uEye) : dot(vW - uEye, uFwd);
  bool big = vSize > 8.;
  // across a vast, distant face the light has spread out: nothing casts a shadow on it
  bool diffuse = big && (uOrtho ? vSize > 30. : z > 70.);
  float ndl = dot(n, uLight), soft = 0.;
  // shadows get a soft edge, because that turning edge is where the pen works hardest
  if (ndl > .1 && diffuse) soft = 1.;
  else if (ndl > .1) {
    vec3 tu = normalize(cross(n, abs(n.y) > .9 ? vec3(1, 0, 0) : vec3(0, 1, 0))), tv = cross(n, tu);
    float r = uTexel * 5.;
    soft = (shade(n) * 2. + shadeAt(n, tu * r) + shadeAt(n, -tu * r) + shadeAt(n, tv * r) + shadeAt(n, -tv * r)) / 6.;
  }
  float lit = step(.5, soft), turn = 4. * soft * (1. - soft);
  float seed = vM.y;
  bool wire = vM.x >= 4.;
  float id = fract(vM.x), glint = 0.;
  float fog = 1. - exp(-pow(max(z - uFogStart, 0.) / uFog, 1.4));
  fog = max(fog, smoothstep(uMist + 45., uMist - 25., vW.y + (noise(vW.xz * .02) - .5) * 40.));

  if (wire) {
    // however fat the cable, only a pen-width line down its middle is inked
    vec3 v = uOrtho ? -uFwd : normalize(uEye - vW);
    v = normalize(v - vAxis * dot(v, vAxis));
    vec3 out_ = vW - vO;
    out_ -= vAxis * dot(out_, vAxis);
    float side = length(cross(out_, v));
    float px = uOrtho ? uPix : uPix * z;
    // light runs along a wire in stretches: where it lies across the light, where the lamp
    // reaches it, and otherwise by the wire's own rhythm, never by where it is on the page
    float run = noise(vec2(vW.x * .045 + id * 91., (vW.y + vW.z) * .045 + id * 37.));
    float w = px * (.8 + 1.4 * noise(vec2(vW.x * .3 + id * 91., (vW.y + vW.z) * .3)));
    // only the very middle of the line carries light, and it comes and goes gradually
    glint = smoothstep(.58, .8, run * .6 + sqrt(1. - pow(dot(vAxis, uLight), 2.)) * .22 + shade(normalize(out_)) * .2 + (1. - fog) * .1) * step(side, px * .9);
    if (side > w) discard;
  }

  float hot = (diffuse ? 0. : lit) * step(.3, ndl + (noise(vec2(vUV.x * 1.7 + seed, vUV.y * .12)) - .5) * .08);
  float t = lit > .5 ? mix(.4, .08, smoothstep(.1, .3, ndl)) : .4 + .16 * step(n.y, -.5) - .2 * max(n.y, 0.) - .12 * dot(n.xz, normalize(uLight.xz));
  float mass = noise(vec2(vW.x + vW.z * .8, vW.y) * .021 + 7.) * .7 + noise(vec2(vW.z - vW.x, vW.y) * .05) * .3;
  t += lit > .5 ? 0. : (mass - .46) * uContrast;
  // tone laid down in soft vertical bands
  t += (noise(vec2(vUV.x * .55 + seed, vUV.y * .03)) - .5) * .2 + (noise(vUV * .05 + seed) - .5) * .12;
  if (hot > .5) t = 0.;
  // ink is shadow, never decoration, and it obeys the same light as everything else: a part
  // only goes solid black on its dark side and only where the scene around it is already deep
  // in shade. In a light area the same part is just toned. The black's edge breaks into dry
  // streaks, and ribbed pipes take it as bands that widen into the dark
  if (vM.x == 0. && vSize < 4.) {
    float light = ndl * soft - .2 * (1. - soft), rib = 0.;
    if (uRound && vSize > .7 && h1(vec2(seed, 8.)) > .4) rib = cos(vUV.y * 6.2832 / max(.45, vSize * .26));
    float away = smoothstep(.42, -.12, light + rib * .3);
    t += max(0., -rib) * .2 * away;
    float grit = noise(vec2(vUV.x * 7., vUV.y * .9) + seed) * .65 + noise(vUV * vec2(26., 3.) + seed) * .35;
    if (away * smoothstep(.45, .72, t) - (grit - .5) * .5 > .62) t = 1.;
  }
  if (vM.x == 3.) t = lit > .5 ? 0. : .5;
  if (vM.x == 1. || wire) t = 1.;
  t = mix(clamp(t, 0., 1.), 1., fog);

  float pen = 0., work = 0.;
  if (vM.x == 0. && fog < .6) {
    // how hard the pen is working here. It is not a property of the surface: it rises smoothly
    // toward the eye, along the turning edge of every shadow and into pooled darkness, and
    // falls away in between, straight across whatever parts happen to lie there
    float prox = uOrtho ? 0. : 1. - smoothstep(6., 70., z);
    float wn = noise(vec2(vW.x + vW.z * .6, vW.y + vW.z * .3) * .06);
    work = prox * .8 + turn * .9 + smoothstep(.42, .75, t) * .7 + (1. - smoothstep(1., 5., vSize)) * .2 + (wn - .5) * .3;
    work = smoothstep(.35, .7, work) * (1. - smoothstep(.3, .5, fog));
    float grime = noise(vec2(vUV.x * 1.3 + seed, vUV.y * .07)) * noise(vUV * .16 + seed * 3.);
    float d = smoothstep(.16, .45, grime) * (hot > .5 ? .5 : .85) + smoothstep(.5, .85, t) * .8;
    pen = streaks(vUV, d * mix(.1, 1., work) * (1. - fog * 1.6) * (n.y > .5 ? .55 : 1.), seed, .09);
    if (fog < .5 && t < .7 && (big || fract(seed * 3.7) > .45)) pen = max(pen, seams(vUV, floor(seed), big));
    // one hand over the whole page: the kind of hatching changes by region, not part by part
    float th = max(t, .45 * turn) * work;
    float style = noise(vec2(vW.x + vW.z * .7, vW.y * .6) * .012 + 3.);
    if (th > .1 && t < .9) pen = max(pen, style < .45 ? squares(vUV, th, seed) : sketch(vUV, th, seed));
  }
  if (wire) pen = glint;
  float spot = float(vM.x == 2.);
  if (spot > .5) t = step(.9, fog);

  oGeo = vec4(wire ? vec3(0) : n, z);
  // b: how much of the tone the pen has taken over from the dot screen here (0..1/3), or 2/3 for a lamp
  oInk = vec4(t, pen, (work + 2. * spot) / 3., fog);
}`)

const VS_QUAD = glsl(`void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`)

const FS_INK = glsl(`
uniform sampler2D uGeo, uInk;
uniform vec3 uPaper, uBlack, uSpot;
uniform vec2 uRes;
uniform float uLine, uDot, uMess;
uniform bool uOrtho;
out vec4 o;

float h1(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y);
}
vec4 geo(vec2 p) { return texelFetch(uGeo, clamp(ivec2(p), ivec2(0), ivec2(uRes) - 1), 0); }
float dz(vec4 g) { return g.w <= 0. ? (uOrtho ? 4000. : 1e-5) : uOrtho ? g.w : 1. / g.w; }

bool wire(vec4 g) { return g.w > 0. && dot(g.xyz, g.xyz) < .25; }

float edge(vec2 p, float r, float fog) {
  p = floor(p);
  r = max(1., floor(r + .5));
  vec4 c = geo(p);
  float d = dz(c), e = 0.;
  for (int k = 0; k < 2; k++) {
    vec2 s = k == 0 ? vec2(r, 0) : vec2(0, r);
    vec4 a = geo(p - s), b = geo(p + s);
    if (wire(a) || wire(b) || wire(c)) continue;
    float bend = abs(dz(a) + dz(b) - 2. * d);
    e = max(e, step(uOrtho ? mix(.35, 7., fog) : mix(.012, .06, fog) * d, bend));
    if (c.w > 0. && a.w > 0. && b.w > 0. && fog < .55) e = max(e, step(.25, 1. - min(dot(c.xyz, a.xyz), dot(c.xyz, b.xyz))));
  }
  return e;
}

void main() {
  vec2 p = gl_FragCoord.xy;
  p += (vec2(noise(p / 46.), noise(p / 46. + 40.)) - .5) * 2.6 * (.6 + 1.6 * uMess);
  vec4 g = geo(p), m = texelFetch(uInk, clamp(ivec2(p), ivec2(0), ivec2(uRes) - 1), 0);
  bool sky = g.w <= 0.;
  float fog = sky ? 1. : m.w;
  float near = sky ? 0. : clamp(1. - fog * 1.6, 0., 1.);
  float tone = sky ? 1. : m.x;
  float e = 0.;
  if (!sky) {
    vec2 p0 = gl_FragCoord.xy;
    // where the tone already changes across an edge the eye finds it unaided, so the pen skips it
    float rr = uLine * 2. + 2., contrast = 0.;
    for (int k = 0; k < 2; k++) {
      vec2 s = k == 0 ? vec2(rr, 0) : vec2(0, rr);
      contrast = max(contrast, abs(texelFetch(uInk, clamp(ivec2(p - s), ivec2(0), ivec2(uRes) - 1), 0).x - texelFetch(uInk, clamp(ivec2(p + s), ivec2(0), ivec2(uRes) - 1), 0).x));
    }
    // a dry nib: the stroke's sides are ragged, never ruled
    vec2 grain = vec2(h1(floor(p0 / 2.)), h1(floor(p0 / 2.) + 9.)) - .5;
    // now and then the pen leans in and the line goes thick and rough
    float heavy = step(.64, noise(p0 / 75. + 31.)) * step(.3, tone) * step(.2, m.z);
    // an outline is a few separate strokes, each lifting off the page in its own places,
    // pressing harder mid-stroke, and none landing quite where the last one did
    for (int k = 0; k < 3; k++) {
      if (k == 2 && uMess < .5) break;
      float fk = float(k), sc = 110. + 40. * fk;
      vec2 off = k == 0 ? vec2(0) : (vec2(noise(p0 / sc + 7. * fk), noise(p0 / sc + 70. * fk)) - .5) * (8. + 6. * uMess);
      float lift = noise(p0 / (42. + 24. * fk) + 13. * fk) * .75 + noise(p0 / 9. + 5. * fk) * .25;
      float keep = k == 0 ? .3 + .3 * smoothstep(.12, .5, contrast) + .12 * (1. - tone) - .1 * heavy : .57 - .09 * uMess;
      if (lift < keep) continue;
      float press = smoothstep(keep, keep + .22, lift);
      float w = uLine * (.3 + .5 * near) * (k == 0 ? (.35 + .95 * press) * (1. + 1.1 * heavy) : .4);
      e = max(e, edge(p + off + grain * (1.6 + 3.6 * heavy), w, fog));
    }
    // short hatch ticks hugging an edge where the pen dwells
    if (fog < .5 && m.z > .2 && noise(p0 / 60. + 21.) > .66) {
      float a = .5 + 1.4 * floor(noise(p0 / 240. + 3.) * 3.);
      float u = dot(p0, vec2(cos(a), sin(a))) / (uLine * 2.4) + noise(p0 / 26.) * .9;
      float len = noise(vec2(floor(u) * 5.1, 2.) + p0 / 300.);
      if (abs(fract(u) - .5) < .14 && edge(p + grain * 1.6, uLine * (1.4 + 3.2 * len), fog) > .5) e = 1.;
    }
  }
  if (fog > .5 && !sky) e *= step(fog * 2.2 - 1.1, noise(p / 9.));

  bool spot = !sky && m.z > .5;
  // screentone: one regular dot screen laid flat on the page
  vec2 q = mat2(.7071, .7071, -.7071, .7071) * gl_FragCoord.xy / uDot;
  float dots = (cos(q.x * 6.2832) + cos(q.y * 6.2832)) * .25 + .5;
  bool ink = tone > .9 || (!sky && m.y > .5) || (!spot && tone > .1 && dots < tone * (1. - .75 * clamp(m.z * 3., 0., 1.)));
  vec3 light = spot ? uSpot : uPaper;
  vec3 col = ink ? uBlack : light;
  // a wire is a bare ink line. Where it crosses darkness its lit stretches are scratched
  // back out of the black instead, grainy like the screen they are cut through
  float on = 0., glint = 0., dark = 0.;
  for (int k = 0; k < 5; k++) {
    vec2 at = p + (k == 0 ? vec2(0) : k == 1 ? vec2(1, 0) : k == 2 ? vec2(-1, 0) : k == 3 ? vec2(0, 1) : vec2(0, -1));
    if (!wire(geo(at))) continue;
    on = 1.;
    glint = max(glint, texelFetch(uInk, clamp(ivec2(at), ivec2(0), ivec2(uRes) - 1), 0).y);
  }
  if (on > .5) {
    for (int k = 0; k < 8; k++) {
      float a = float(k) * .7854;
      vec2 at = p + vec2(cos(a), sin(a)) * uLine * (k % 2 == 0 ? 5. : 9.);
      vec4 gg = geo(at), mm = texelFetch(uInk, clamp(ivec2(at), ivec2(0), ivec2(uRes) - 1), 0);
      dark += gg.w <= 0. || wire(gg) || mm.x > .72 ? 1. : 0.;
    }
    // never a solid stroke: only the dots of the screen show through, fewer where the light is weak
    float own = wire(g) ? m.y : 0.;
    col = own > .05 && dark > 6.5 && dots > 1. - .62 * own ? uPaper : uBlack;
  }
  if (e > .5 && !sky && !spot) {
    // outlines are black ink, so in the dark they are simply lost. The exception is a ledge:
    // a level edge can catch the light, but only along part of its run
    vec4 l = geo(p - vec2(3, 0)), r = geo(p + vec2(3, 0));
    bool level = l.w > 0. && r.w > 0. && dot(l.xyz, r.xyz) > .92 && abs(dz(l) - dz(r)) < (uOrtho ? .6 : .012 * dz(g));
    bool caught = noise(vec2(p.x / 120., p.y / 10.) + 3.) > .64;
    col = tone > .42 && level && caught ? light : uBlack;
  }
  o = vec4(col, 1);
}`)
