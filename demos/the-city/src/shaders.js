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
flat out float vSize, vDeep, vHigh;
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
  vDeep = s.z;
  vHigh = s.y;
  vSize = s.x + s.y + s.z - max(s.x, max(s.y, s.z)) - min(s.x, min(s.y, s.z));
  gl_Position = uVP * vec4(vW, 1);
}`)

const FS_SHADOW = glsl(`out vec4 o; void main() { o = vec4(1); }`)

const FS_SCENE = glsl(`
in vec3 vW, vN;
in vec2 vUV;
flat in vec2 vM;
flat in vec3 vAxis, vO;
flat in float vSize, vDeep, vHigh;
uniform mat4 uLightVP;
uniform vec3 uLight, uEye, uFwd;
uniform float uFog, uFogStart, uTexel, uHatch, uMist, uContrast, uHaze, uKey;
uniform vec4 uPool, uWalker;
uniform sampler2D uShadow;
uniform bool uOrtho, uRound, uFlat;
uniform float uPix, uMess, uStone, uWear;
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

// pen strokes along uv.y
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

// ruled lines across x
float rule(float x, float y, float duty, float seed) {
  float fw = max(length(vec2(dFdx(x), dFdy(x))), 1e-5);
  float p = exp2(ceil(log2(fw * uHatch * .42)));
  float u = x / p + (noise(vec2(y * .5, seed)) - .5) * .16 * (.6 + 2.2 * uMess);
  float r = h1(vec2(floor(u), seed));
  float along = noise(vec2(floor(u) * 3.3 + seed, y * .2));
  float gone = step(.8 - .14 * uMess, along);
  return step(abs(fract(u) - .5), duty * (.35 + .3 * r) * (.55 + .9 * along)) * (1. - gone);
}

// square mesh
float squares(vec2 uv, float t, float seed) {
  float a = 1. - sqrt(1. - t);
  return max(rule(uv.x, uv.y, a, seed), rule(uv.y, uv.x, a, seed + 7.));
}

// loose hatching
float sketch(vec2 uv, float t, float seed, float base) {
  float a0 = base + (h1(vec2(seed, 1.)) - .5) * .2 * (.6 + 1.2 * uMess), ink = 0.;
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

// panel joints
float seams(vec2 uv, float seed, bool big) {
  float ink = 0.;
  for (int k = 0; k < 2; k++) {
    if (big && k == 1) break;
    float s = big ? (vSize > 100. ? 73. : 19.) : k == 0 ? 6.4 : 1.6;
    vec2 g = uv / vec2(s, s * .75) + seed;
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

// line at x = 0
float ln(float x, float fw, float hw) { return step(abs(x), max(hw, fw * .7)); }
float fwid(float x) { return max(length(vec2(dFdx(x), dFdy(x))), 1e-5); }

// water stains, x ink, y wash
vec2 drips(vec2 uv, float seed, float wear) {
  vec2 cs = vec2(2.6, 16.), fw = vec2(fwid(uv.x), fwid(uv.y));
  if (fw.x > .45) return vec2(0);
  vec2 g = uv / cs;
  float ink = 0., wash = 0.;
  for (int k = 0; k < 3; k++) {
    vec2 i = floor(g) + vec2(0, k);
    float r = h1(i + seed);
    if (r > (.05 + .4 * wear) * smoothstep(.3, .62, noise(i * vec2(.35, .6) + seed + 20.))) continue;
    vec2 d = uv - (i + vec2(.2 + .6 * h1(i + seed + 1.), .3 + .6 * h1(i + seed + 2.))) * cs;
    float L = cs.y * (.2 + .9 * h1(i + seed + 3.)) * (.5 + 1.5 * wear);
    ink = max(ink, step(abs(d.x), .13) * step(abs(d.y - .3), .34) * step(fw.x, .13));
    float down = -d.y / L;
    if (down < 0. || down > 1.) continue;
    float wob = (noise(vec2(d.y * .5, r * 90.)) - .5) * .25;
    wash = max(wash, (1. - down) * smoothstep(.5 + .9 * down, .1, abs(d.x - wob)));
    for (int j = 0; j < 5; j++) {
      if (float(j) > 1.5 + 4. * wear) break;
      float q = h1(i + seed + 4. + float(j)), reach = .3 + .7 * q;
      if (down > reach) continue;
      float dry = noise(vec2(d.y * 1.3 + float(j) * 7., r * 50.));
      ink = max(ink, ln(d.x - (q - .5) * .9 * min(1., -d.y * .7) - wob, fw.x, (.025 + .035 * wear) * (1. - down / reach) * step(fw.x, .1)) * step(.2 + .45 * down / reach, dry));
    }
  }
  return vec2(ink, wash);
}

// metal plating, x ink, y lights
vec2 plating(vec2 uv, float seed, float far, float S) {
  vec2 fw = vec2(fwid(uv.x), fwid(uv.y));
  vec2 gp = far * max(vec2(.34), fw * 1.7);
  if (max(fw.x, fw.y) > S * .07) return vec2(0);
  vec2 g = uv / S + seed * .13, i = floor(g + .5), d = (g - i) * S, c = floor(g), f = (g - c) * S;
  float rv = h1(vec2(i.x, seed)), rh = h1(vec2(seed, i.y));
  float v = ln(d.x, fw.x, gp.x);
  if (rv > .5) v = max(v, ln(d.x - .4, fw.x, 0.) * step(fw.x, .2));
  if (rv > .8) {
    v = max(v, ln(d.x - 1., fw.x, 0.));
    v = max(v, step(.4, d.x) * step(d.x, 1.) * ln(fract(uv.y / .5) - .5, fw.y / .5, 0.) * step(fw.y, .11));
  }
  float hz = step(.25, rh) * step(.3, h1(vec2(c.x, i.y) + seed)) * ln(d.y, fw.y, gp.y * .8);
  float ink = max(v, hz);
  float rc = h1(c + seed + 2.);
  if (rc > .62 && S < 20. && max(fw.x, fw.y) < .25) {
    vec2 lo = S * vec2(.12 + .3 * h1(c + 3.), .15 + .3 * h1(c + 4.)), hi = lo + S * vec2(.15 + .3 * h1(c + 5.), .1 + .25 * h1(c + 6.));
    vec2 in_ = step(lo, f) * step(f, hi);
    ink = max(ink, in_.y * max(ln(f.x - lo.x, fw.x, 0.), ln(f.x - hi.x, fw.x, 0.)));
    ink = max(ink, in_.x * max(ln(f.y - lo.y, fw.y, 0.), ln(f.y - hi.y, fw.y, 0.)));
  }
  float light = 0.;
  if (far > .4) {
    float inx = step(abs(d.x), gp.x * .55), iny = step(abs(d.y), gp.y * .45) * step(.5, hz);
    vec2 q = floor(uv / max(vec2(.38), fw * 2.2));
    light = max(inx, iny) * step(.8, h1(q + seed)) * step(.42, noise(uv * .07 + seed));
  }
  return vec2(ink, light);
}

// close-up detail
float closeup(vec2 uv, float seed, float wall) {
  float fw = max(fwid(uv.x), fwid(uv.y)), ink = 0.;
  for (int k = 0; k < 4; k++) {
    float S = k == 0 ? 17. : k == 1 ? 7. : k == 2 ? 2.7 : 1.;
    float w = smoothstep(70., 190., S / fw) * smoothstep(2600., 1100., S / fw);
    if (w <= 0.) continue;
    vec2 g = uv / S + vec2(seed * .37, seed * .21) + float(k) * 5.3, i = floor(g), f = fract(g);
    float q = h1(i + seed + float(k) * 3.);
    if (q > .8 * w * smoothstep(.42, .72, noise(i * .37 + seed + float(k) * 7.))) continue;
    float a = h1(i + seed + 11.), l = fw * .75 / S;
    vec2 lo = vec2(.08 + .3 * h1(i + 3.), .1 + .3 * h1(i + 5.)), hi = lo + vec2(.18 + .4 * h1(i + 7.), .14 + .4 * h1(i + 9.)), m = step(lo, f) * step(f, hi);
    float in_ = m.x * m.y;
    float box = max(m.y * max(step(abs(f.x - lo.x), l), step(abs(f.x - hi.x), l)), m.x * max(step(abs(f.y - lo.y), l), step(abs(f.y - hi.y), l)));
    float r = 0.;
    if (a < .2) r = max(box, in_ * step(abs(fract((f.y - lo.y) * 26.) - .5), .2) * step(f.x, hi.x - .04) * step(lo.x + .04, f.x)); // louvre
    else if (a < .4) r = in_ * step(abs(fract((f.x * .8 + f.y * .3) * 30. + noise(f * 6.) * .5) - .5), .17) * step(.3, noise(f * 9. + i)); // hatching
    else if (a < .55) r = max(box, max(step(length(f - lo - .03), l * 2.2), step(length(f - hi + .03), l * 2.2))); // cover and bolts
    else if (a < .72) r = wall * step(abs(f.x - lo.x - .02 * noise(vec2(f.y * 7., q))), l * (.6 + 1.4 * noise(vec2(f.y * 5., a)))) * step(lo.y * .5, f.y); // water run
    else if (a < .86) r = m.x * step(abs(f.y - lo.y), l) + m.y * step(abs(f.x - lo.x), l) + m.x * step(abs(f.y - lo.y - .04), l) * step(.5, noise(f * 11.));
    else r = m.x * step(abs(f.y - lo.y - .03), .02) * step(.4, fract((f.x - lo.x) * 16.)); // slots
    ink = max(ink, min(1., r));
  }
  return ink;
}

void main() {
  vec3 n = normalize(vN);
  float z = uFwd == vec3(0) ? length(vW - uEye) : dot(vW - uEye, uFwd);
  bool big = vSize > 8.;
  // no shadows on big far faces
  bool diffuse = big && (uOrtho ? vSize > 30. : z > 70.);
  float ndl = dot(n, uLight), soft = 0.;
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
    // wires
    vec3 v = uOrtho ? -uFwd : normalize(uEye - vW);
    v = normalize(v - vAxis * dot(v, vAxis));
    vec3 out_ = vW - vO;
    out_ -= vAxis * dot(out_, vAxis);
    float side = length(cross(out_, v));
    float px = uOrtho ? uPix : uPix * z;
    float run = noise(vec2(vW.x * .045 + id * 91., (vW.y + vW.z) * .045 + id * 37.));
    float w = px * (.8 + 1.4 * noise(vec2(vW.x * .3 + id * 91., (vW.y + vW.z) * .3)));
    glint = smoothstep(.58, .8, run * .6 + sqrt(1. - pow(dot(vAxis, uLight), 2.)) * .22 + shade(normalize(out_)) * .2 + (1. - fog) * .1) * step(side, px * .9);
    if (side > w) discard;
  }

  float hot = (diffuse ? 0. : lit) * step(.3, ndl + (noise(vec2(vUV.x * 1.7 + seed, vUV.y * .12)) - .5) * .08);
  // shaft of light
  vec3 off = vW - uPool.xyz, lu = normalize(cross(uLight, vec3(.13, .2, .97))), lv = cross(uLight, lu);
  float edge = max(abs(dot(off, lu)), abs(dot(off, lv)) * .8) / uPool.w;
  float beam = step(edge + (noise(vW.xz * .4 + vW.y * .3) - .5) * .03, 1.);
  hot *= beam;
  float t = lit > .5 ? mix(.5, mix(.31, .16, beam), smoothstep(.1, .55, ndl)) + uKey * (1. - beam) : .52 + uKey + .14 * step(n.y, -.5) - .14 * max(n.y, 0.) - .12 * dot(n.xz, normalize(uLight.xz));
  float mass = noise(vec2(vW.x + vW.z * .8, vW.y) * .021 + 7.) * .7 + noise(vec2(vW.z - vW.x, vW.y) * .05) * .3;
  float even = big ? .25 : 1.;
  t += lit > .5 ? 0. : (mass - .46) * uContrast * even;
  t += ((noise(vec2(vUV.x * .55 + seed, vUV.y * .03)) - .5) * .2 + (noise(vUV * .05 + seed) - .5) * .12) * even;
  // tone on lit faces
  if (hot > .5) t = uHaze * .15;
  // solid black
  if (vM.x == 0. && vSize < 4.) {
    float light = ndl * soft - .2 * (1. - soft), rib = 0.;
    if (uRound && vSize > .7 && h1(vec2(seed, 8.)) > .4) rib = cos(vUV.y * 6.2832 / max(.45, vSize * .26));
    float away = smoothstep(.42, -.12, light + rib * .3);
    t += max(0., -rib) * .2 * away;
    float grit = noise(vec2(vUV.x * 7., vUV.y * .9) + seed) * .65 + noise(vUV * vec2(26., 3.) + seed) * .35;
    if (away * smoothstep(.45, .72, t) - (grit - .5) * .5 > .62) t = 1.;
  }
  if (vM.x == 3.) t = lit > .5 ? .14 * (1. - beam) : .5;
  // steps
  bool stair = vM.x == 3.5;
  if (stair) {
    float f = fwid(vUV.y), wide = max(.026, f * .9), far = smoothstep(.22, .6, f / vDeep);
    float line = 1. - smoothstep(wide, wide * 1.4, n.y > .5 ? vDeep * .5 - abs(vUV.y) : min(abs(vUV.y), (vHigh * .5 - vUV.y) * 1.8));
    t = n.y > .5 ? mix(mix(t * .6, 1., line), t * .6 + .15, far) : mix(mix(min(t + .22, .8), 1., line), min(t + .25, .8), far);
  }
  if (vM.x == 1. || wire) t = 1.;
  t = mix(clamp(t, 0., 1.), 1. - uHaze, fog);

  float pen = 0., work = 0., glow = 0.;
  if (vM.x == 0. && fog < .6) {
    // pen work
    float prox = uOrtho ? 0. : 1. - smoothstep(6., 70., z);
    float wn = noise(vec2(vW.x + vW.z * .6, vW.y + vW.z * .3) * .06);
    work = prox * .8 + turn * (big ? .2 : .9) + smoothstep(.42, .75, t) * (big ? .15 : .7) + (1. - smoothstep(1., 5., vSize)) * .2 + (wn - .5) * .3;
    work = smoothstep(.35, .7, work) * (1. - smoothstep(.3, .5, fog));
    // 0 stone, 1 bare, 3 plating
    bool wall = vSize >= 4. && (abs(n.y) > .5 || abs(vAxis.y) > .9);
    float kn = noise(vec2(vO.x + vO.z * .7, vO.y * .5) * .008 + 11.);
    int kind = !wall ? -1 : uFlat ? 1 : uStone > .5 ? (abs(n.y) > .5 ? 1 : 0) : kn < .45 ? 1 : 3;
    // big faces moire
    if (kind == 1 || kind == 3) work *= big ? 0. : .45;
    if (kind == 0) work = min(1., work * 1.25);
    if (n.y > .7) work *= .3;
    float grime = noise(vec2(vUV.x * 1.3 + seed, vUV.y * .07)) * noise(vUV * .16 + seed * 3.);
    float d = smoothstep(.16, .45, grime) * (hot > .5 ? .5 : .85) + smoothstep(.5, .85, t) * .8;
    d *= .2 + 1.7 * uWear;
    if (big) d *= .3 + .5 * uWear;
    if (kind == 0) d = d * 1.5 + .12;
    if (kind == 1 || kind == 3) d *= uFlat ? .1 : .35;
    // pipe lines
    if (uRound && !wall) d += .55 * smoothstep(.3, -.15, ndl * soft);
    pen = streaks(vUV, d * mix(.1, 1., work) * (1. - fog * 1.6) * (n.y > .5 ? .55 : 1.), seed, .09);
    if (kind < 2 && !(uFlat && wall) && fog < .5 && t < .7 && (big || fract(seed * 3.7) > .45)) pen = max(pen, seams(vUV, floor(seed), big));
    if (fog < .5 && t < .8) {
      float fs = floor(seed);
      // water damage
      if (wall && !uFlat && abs(n.y) < .5 && (kind == 0 || uWear > .4)) {
        vec2 dr = drips(vUV, fs, kind == 0 ? .25 + .75 * uWear : uWear - .3);
        pen = max(pen, dr.x);
        t = min(.85, t + dr.y * (.1 + .16 * uWear));
      }
      if (kind == 1 && !uFlat && abs(n.y) < .5) {
        vec2 q = floor(vUV / vec2(6., 9.) + fs), f = (fract(vUV / vec2(6., 9.) + fs) - .25 - .5 * vec2(h1(q + 1.), h1(q + 2.))) * vec2(6., 9.);
        if (h1(q + fs) > .8) pen = max(pen, step(abs(f.x), .11) * step(abs(f.y), .2 + .8 * h1(q + 3.)) * step(fwid(vUV.x), .2));
      }
      if (kind == 3) {
        float far = uOrtho ? .6 * step(30., vSize) : smoothstep(45., 150., z);
        vec2 pl = plating(vUV, fs, big ? far : 0., vSize > 100. ? 73. : 14.);
        pen = max(pen, pl.x);
        glow = pl.y;
      }
      // pipe collars
      if (uRound && !wall && vSize > .7) {
        float J = max(2.2, vSize * 1.9), gy = vUV.y / J + h1(vec2(fs, 2.)), dj = (gy - floor(gy + .5)) * J, fy = fwid(vUV.y);
        if (fy < J * .08) pen = max(pen, max(ln(dj, fy, 0.), ln(dj - vSize * .14, fy, 0.) * step(.5, h1(vec2(floor(gy + .5), fs)))));
      }
    }
    float th = max(t, (big ? 0. : .45) * turn) * work;
    float style = noise(vec2(vW.x + vW.z * .7, vW.y * .6) * .012 + 3.);
    if (th > .1 && t < .9) pen = max(pen, kind == 0 ? sketch(vUV, th, seed, 0.) : style < .45 ? squares(vUV, th, seed) : sketch(vUV, th, seed, .3));
  }
  if (vM.x == 0. && !big && uHaze < .5 && fog > .22 && fog < .8) pen = max(pen, streaks(vUV, smoothstep(.22, .6, fog) * .95, seed + 5., .25));
  // lit windows
  if (glow > .5 && fog < .45) { t = 0.; pen = 0.; }
  if (vM.x == 0. && z < 1e4 && t < .92) {
    float near = closeup(vUV, floor(seed), step(abs(n.y), .5));
    pen = max(pen, near);
    if (z < 90.) pen = max(pen, streaks(vUV.yx * vec2(1., 1.), .5 * smoothstep(90., 14., z) * smoothstep(.35, .7, noise(vUV * .13 + seed)), seed + 3., .5));
  }
  if (vM.x == 0.) pen *= smoothstep(1.1, 2.4, length(vW - uWalker.xyz - vec3(0, .6, 0)) / uWalker.w);
  if (wire) pen = glint;
  float spot = float(vM.x == 2.);
  if (spot > .5) t = step(.9, fog) * (1. - uHaze);

  oGeo = vec4(wire ? vec3(0) : n, z);
  // b: 1/3 pen, .45 step, 2/3 lamp, 1 figure
  bool walker = vM.x == 1.5;
  if (walker) { t = 1.; pen = 0.; }
  oInk = vec4(t, pen, walker ? 1. : stair ? .45 : (work + 2. * spot) / 3., fog);
}`)

const VS_QUAD = glsl(`void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`)

// downsample
const FS_SHOW = glsl(`
uniform sampler2D uPic;
out vec4 o;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * 2;
  o = vec4((texelFetch(uPic, p, 0) + texelFetch(uPic, p + ivec2(1, 0), 0) + texelFetch(uPic, p + ivec2(0, 1), 0) + texelFetch(uPic, p + 1, 0)).rgb * .25, 1);
}`)

const FS_INK = glsl(`
uniform sampler2D uGeo, uInk;
uniform vec3 uPaper, uBlack, uSpot;
uniform vec2 uRes;
uniform float uLine, uDot, uMess, uHaze;
uniform vec3 uCx, uCy, uCf;
uniform vec2 uTan;
uniform bool uOrtho;
out vec4 o;

float h1(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y);
}
vec4 geo(vec2 p) { return texelFetch(uGeo, clamp(ivec2(p), ivec2(0), ivec2(uRes) - 1), 0); }
float dz(vec4 g) { return g.w <= 0. ? (uOrtho ? 4000. : 1e-5) : uOrtho ? g.w : 1. / g.w; }

vec3 spot3(vec2 p, float z) { return vec3((p / uRes * 2. - 1.) * uTan * z, z); }
// occlusion
float shut(vec2 p, vec4 g, float R) {
  vec3 n = vec3(dot(g.xyz, uCx), dot(g.xyz, uCy), dot(g.xyz, uCf)), P = spot3(p, g.w);
  float rp = clamp(R * uRes.y / (2. * uTan.y * g.w), 3., uRes.y * .1), s = 0.;
  for (int k = 0; k < 16; k++) {
    float a = float(k) * 2.4;
    vec2 q = p + rp * sqrt((float(k) + .5) / 16.) * vec2(cos(a), sin(a));
    vec4 h = geo(q);
    if (h.w <= 0. || dot(h.xyz, h.xyz) < .25) continue;
    vec3 v = spot3(q, h.w) - P;
    float l = length(v) + 1e-4;
    s += max(0., dot(v, n) / l - .1) * smoothstep(R * 1.7, R * .3, l);
  }
  return clamp(s / 16. * 2.4, 0., 1.);
}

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
    e = max(e, step(uOrtho ? mix(.2, 7., fog) : mix(.004, .05, fog) * d, bend));
    if (c.w > 0. && a.w > 0. && b.w > 0. && fog < .55) e = max(e, step(.25, 1. - min(dot(c.xyz, a.xyz), dot(c.xyz, b.xyz))));
  }
  return e;
}

void main() {
  vec2 p = gl_FragCoord.xy;
  p += (vec2(noise(p / 46.), noise(p / 46. + 40.)) - .5) * 2.6 * (.6 + 1.6 * uMess);
  vec4 g = geo(p), m = texelFetch(uInk, clamp(ivec2(p), ivec2(0), ivec2(uRes) - 1), 0);
  bool sky = g.w <= 0., stair = g.w > 0. && m.z > .4 && m.z < .5;
  if (stair) m.z = 0.;
  float fog = sky ? 1. : m.w;
  float near = sky ? 0. : clamp(1. - fog * 1.6, 0., 1.);
  float tone = sky ? 1. - uHaze : m.x;
  bool body = !sky && m.z > .9;
  float dim = 0.;
  if (!sky && !uOrtho && !body && !stair && m.z < .5 && tone < .95 && dot(g.xyz, g.xyz) > .25) {
    dim = (shut(p, g, 5.) * .6 + shut(p, g, 34.) * .5) * (1. - fog);
    tone = min(max(tone, .88), tone + dim * .7);
  }
  float e = 0.;
  if (!sky && !stair) {
    vec2 p0 = gl_FragCoord.xy;
    // skip where tone changes
    float rr = uLine * 2. + 2., contrast = 0.;
    for (int k = 0; k < 2; k++) {
      vec2 s = k == 0 ? vec2(rr, 0) : vec2(0, rr);
      contrast = max(contrast, abs(texelFetch(uInk, clamp(ivec2(p - s), ivec2(0), ivec2(uRes) - 1), 0).x - texelFetch(uInk, clamp(ivec2(p + s), ivec2(0), ivec2(uRes) - 1), 0).x));
    }
    vec2 grain = vec2(h1(floor(p0 / 2.)), h1(floor(p0 / 2.) + 9.)) - .5;
    float heavy = step(.64, noise(p0 / 75. + 31.)) * step(.3, tone) * step(.2, m.z);
    // broken strokes
    for (int k = 0; k < 3; k++) {
      if (k == 2 && uMess < .5) break;
      float fk = float(k), sc = 110. + 40. * fk;
      vec2 off = k == 0 ? vec2(0) : (vec2(noise(p0 / sc + 7. * fk), noise(p0 / sc + 70. * fk)) - .5) * (8. + 6. * uMess);
      float lift = noise(p0 / (42. + 24. * fk) + 13. * fk) * .75 + noise(p0 / 9. + 5. * fk) * .25;
      float keep = k == 0 ? .12 + .2 * smoothstep(.12, .5, contrast) + .12 * (1. - tone) - .1 * heavy : .57 - .09 * uMess;
      if (lift < keep) continue;
      float press = smoothstep(keep, keep + .22, lift);
      float w = uLine * (.3 + .5 * near) * (k == 0 ? (.35 + .95 * press) * (1. + 1.1 * heavy) : .4);
      e = max(e, edge(p + off + grain * (1.6 + 3.6 * heavy), w, fog));
    }
    // edge ticks
    if (fog < .5 && m.z > .2 && noise(p0 / 60. + 21.) > .66) {
      float a = .5 + 1.4 * floor(noise(p0 / 240. + 3.) * 3.);
      float u = dot(p0, vec2(cos(a), sin(a))) / (uLine * 2.4) + noise(p0 / 26.) * .9;
      float len = noise(vec2(floor(u) * 5.1, 2.) + p0 / 300.);
      if (abs(fract(u) - .5) < .14 && edge(p + grain * 1.6, uLine * (1.4 + 3.2 * len), fog) > .5) e = 1.;
    }
  }
  if (fog > .5 && !sky) e *= step(fog * 2.2 - 1.1, noise(p / 9.));

  bool spot = !sky && m.z > .5 && !body;
  // dot screen
  vec2 q = mat2(.7071, .7071, -.7071, .7071) * gl_FragCoord.xy / uDot;
  float dots = (cos(q.x * 6.2832) + cos(q.y * 6.2832)) * .25 + .5;
  bool worked = false;
  if (dim > .16 && fog < .45) {
    vec2 h = gl_FragCoord.xy / (uLine * 7.);
    float u = h.x * .82 + h.y * .57 + noise(h * .16) * 1.4, v = h.x * -.7 + h.y * .72 + noise(h * .13 + 9.) * 1.4;
    worked = abs(fract(u) - .5) < (dim - .1) * .42 * step(.25, noise(vec2(floor(u) * 3.7, v * .25))) || (dim > .42 && abs(fract(v) - .5) < (dim - .36) * .4);
  }
  bool ink = worked || tone > .9 || (!sky && m.y > .5) || (!spot && tone > .1 && dots < tone * (1. - .75 * clamp(m.z * 3., 0., 1.)));
  vec3 light = spot ? uSpot : uPaper;
  vec3 col = ink ? uBlack : light;
  // wires, white over black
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
    float own = wire(g) ? m.y : 0.;
    col = own > .05 && dark > 6.5 && dots > 1. - .62 * own ? uPaper : uBlack;
  }
  if (e > .5 && !sky && !spot) {
    // ledge highlights
    vec4 l = geo(p - vec2(3, 0)), r = geo(p + vec2(3, 0));
    bool level = l.w > 0. && r.w > 0. && dot(l.xyz, r.xyz) > .92 && abs(dz(l) - dz(r)) < (uOrtho ? .6 : .012 * dz(g));
    bool caught = noise(vec2(p.x / 120., p.y / 10.) + 3.) > .64;
    col = tone > .42 && level && caught ? light : uBlack;
  }
  // figure, white margin
  if (!body) {
    float by = 0., murk = tone;
    for (int k = 0; k < 24; k++) {
      vec2 d = vec2(cos(float(k) * .5236), sin(float(k) * .5236)) * uLine * (k < 12 ? 5.2 : 2.4);
      if (texelFetch(uInk, clamp(ivec2(gl_FragCoord.xy + d), ivec2(0), ivec2(uRes) - 1), 0).z > .9 && geo(gl_FragCoord.xy + d).w > 0.) by = 1.;
    }
    if (by > .5) col = uPaper;
  } else if (body) col = uBlack;
  o = vec4(col, 1);
}`)
