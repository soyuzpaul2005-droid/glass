import { cells, reach, span } from './mold'

/** The most pieces of glass that can flow together. */
export const MAX_SHAPES = 16

export const vertex = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`

// Rounded boxes, worked out from their size alone.
const boxes = `
uniform int uCount;
uniform vec4 uBox[${MAX_SHAPES}];   // centre, half size
uniform vec3 uForm[${MAX_SHAPES}];  // corner radius, bevel width, rise
uniform float uMerge, uProfile;

// Signed distance to a rounded box, with its gradient.
vec3 roundBox(vec2 p, vec2 b, float r) {
  vec2 w = abs(p) - (b - r);
  vec2 s = vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.);
  float g = max(w.x, w.y);
  vec2 q = max(w, 0.);
  float l = length(q);
  return vec3((g > 0. ? l : g) - r, s * (g > 0. ? q / max(l, 1e-4) : (w.x > w.y ? vec2(1., 0.) : vec2(0., 1.))));
}

// All pieces together. With uMerge above zero, neighbours flow into each other.
// "soften" rounds the corners more than they are, for shadows.
Field field(vec2 p, float soften) {
  Field f = Field(1e5, vec2(0., 1.), 1., 0., 1.);
  for (int i = 0; i < uCount; i++) {
    vec2 b = uBox[i].zw;
    vec3 d = roundBox(p - uBox[i].xy, b, min(max(uForm[i].x, soften), min(b.x, b.y)));
    float h = i == 0 ? 1. : uMerge > 0. ? clamp(.5 + .5 * (f.sd - d.x) / uMerge, 0., 1.) : step(d.x, f.sd);
    f.sd = i == 0 ? d.x : mix(f.sd, d.x, h) - uMerge * h * (1. - h);
    f.grad = mix(f.grad, d.yz, h);
    f.bevel = mix(f.bevel, uForm[i].y, h);
    f.rise = mix(f.rise, uForm[i].z, h);
    f.deep = mix(f.deep, min(b.x, b.y), h);
  }
  return f;
}

Top top(vec2 p) {
  Field f = field(p, 0.);
  float u = 1. - clamp(-f.sd / f.bevel, 0., 1.);
  float k = max(1. - pow(u, uProfile), 1e-4);
  float slope = f.rise / f.bevel * pow(k, 1. / uProfile - 1.) * pow(u, uProfile - 1.);
  return Top(f.sd, f.rise * pow(k, 1. / uProfile), f.grad * slope, u, f.bevel);
}`

// Any other outline, read from a mould (see mold.ts).
const mold = `
uniform sampler2D uMold;  // distance to the edge, height of the film, its slope
uniform vec4 uCast;       // centre, pixels per unit, how thick for its width

const float CELL = ${(span / cells).toFixed(6)};
const float HALF = ${(span / 2).toFixed(1)};

vec2 onMold(vec2 units) { return units / ${span.toFixed(1)} + .5; }

Field field(vec2 p, float soften) {
  vec2 at = (p - uCast.xy) / uCast.z;
  vec2 near = clamp(at, -HALF + CELL * 2., HALF - CELL * 2.);
  float d = texture(uMold, onMold(near)).x;
  // Measured over a wide step, the way out fades where two sides meet instead of jumping.
  vec2 o = vec2(CELL * 5., 0.);
  vec2 grad = vec2(texture(uMold, onMold(near + o)).x - texture(uMold, onMold(near - o)).x,
                   texture(uMold, onMold(near + o.yx)).x - texture(uMold, onMold(near - o.yx)).x) / (o.x * 2.);
  vec2 past = at - near;
  float beyond = length(past);
  if (beyond > 0.) grad = past / beyond;
  return Field((d + beyond) * uCast.z, grad, ${(reach * 0.9).toFixed(2)} * uCast.z, ${reach.toFixed(1)} * uCast.z * uCast.w, 1e5);
}

// Reads the mould with a smooth filter, so large icons show no cells.
Top top(vec2 p) {
  vec2 at = onMold(clamp((p - uCast.xy) / uCast.z, -HALF, HALF)) * ${cells.toFixed(1)} - .5;
  vec2 i = floor(at), f = at - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6.;
  vec2 g0 = (1. - f) * (1. - f) * (1. - f) / 6. + w1, g1 = 1. - g0;
  vec2 a = (i - .5 + w1 / g0) / ${cells.toFixed(1)}, b = (i + 1.5 + w3 / g1) / ${cells.toFixed(1)};
  vec4 m = (texture(uMold, a) * g0.x + texture(uMold, vec2(b.x, a.y)) * g1.x) * g0.y
         + (texture(uMold, vec2(a.x, b.y)) * g0.x + texture(uMold, b) * g1.x) * g1.y;
  float height = sqrt(2. * max(m.y, 1e-4));
  vec2 fall = -m.zw / height;
  float steep = length(fall);
  return Top(m.x * uCast.z, height * uCast.z * uCast.w, fall * uCast.w, steep / sqrt(1. + steep * steep), ${reach.toFixed(1)} * uCast.z);
}`

/**
 * Looks straight down at pieces of glass floating above a sheet of paper.
 *
 * Every pixel follows one ray: it bends as it enters the curved top, crosses the
 * glass, bends again as it leaves the flat bottom, and lands somewhere on the
 * paper. What can't get out is trapped inside and shows the room instead, which
 * is why the rim of real glass looks dark. All distances are CSS pixels.
 */
const fragment = (shape: string) => `#version 300 es
precision highp float;

uniform sampler2D uPaper;
uniform vec2 uPaperSize, uOffset;
uniform float uDpr, uTop;
uniform int uGrid;
uniform float uGap, uIor, uFrost, uShadow, uFine;
uniform vec3 uLight;
out vec4 color;

// The outline at some point: distance, the way out, the size of the curved edge, and how deep
// the shape goes at most.
struct Field { float sd; vec2 grad; float bevel; float rise; float deep; };
// The surface under the eye: distance, height, how it falls outwards, 0 in the middle to 1 at
// the rim, and the width of the curve.
struct Top { float sd; float height; vec2 fall; float rim; float bevel; };
${shape}

// Share of light a surface reflects. ratio = index before / index after.
float fresnel(float cosIn, float ratio) {
  float s = ratio * ratio * (1. - cosIn * cosIn);
  if (s >= 1.) return 1.;
  float cosOut = sqrt(1. - s);
  float a = (ratio * cosIn - cosOut) / (ratio * cosIn + cosOut);
  float b = (cosIn - ratio * cosOut) / (cosIn + ratio * cosOut);
  return .5 * (a * a + b * b);
}

// A grey photo studio: a long curved strip light low on the lit side, a thinner one
// across from it, a calm ceiling and dark walls.
float room(vec3 d) {
  float ceiling = mix(.12, .4, smoothstep(0., 1., d.z));
  float around = dot(normalize(d.xy + 1e-5), normalize(uLight.xy));
  float strip = smoothstep(.2, .95, around) * smoothstep(.12, .3, d.z) * smoothstep(.62, .4, d.z);
  float edge = smoothstep(.72, 1., -around) * smoothstep(.0, .12, d.z) * smoothstep(.42, .2, d.z);
  return ceiling + strip * 9. + edge * 4.5;
}

// Light reaching the paper: a soft shadow with a dark rim, and the bright patch
// where the curved edge focuses the light.
float lit(vec2 p) {
  Field here = field(p, 0.);
  float lift = uGap / (1. + uGap / 60.);
  vec2 throwTo = -uLight.xy / uLight.z * (lift + here.rise * .4);
  float soft = 6. * uFine + lift * .75;
  Field f = field(p - throwTo, here.bevel * .8 + soft * 1.4);
  float cover = smoothstep(soft, -soft, f.sd);
  float rim = exp(-pow((f.sd + soft * .35) / (soft * .8), 2.));
  float contact = exp(-abs(here.sd) / (5. * uFine));
  // Half way through, the nearest edge switches sides. Fade out before that shows.
  float side = max(dot(f.grad, normalize(throwTo + 1e-4)), 0.) * smoothstep(1., .4, -f.sd / f.deep);
  float focus = exp(-pow((f.sd + f.bevel * .55 + soft * .6) / (f.bevel * .28 + soft * .4), 2.)) * side * side;
  return 1. - uShadow * (cover * .035 + rim * .11 + contact * .09) + uShadow * focus * .3;
}

// What is printed at a point. "spread" is how many points of the paper one pixel sees.
vec3 paper(vec2 p, float spread) {
  vec2 uv = (p + uOffset) / uPaperSize;
  float wide = log2(max(spread * .5, 1.));
  if (uFrost < .05) return pow(textureLod(uPaper, uv, wide).rgb, vec3(2.2));
  vec3 sum = vec3(0.);
  float lod = max(log2(uFrost * uDpr), wide);
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 2.39996;
    vec2 o = vec2(cos(a), sin(a)) * sqrt((float(i) + .5) / 16.) * uFrost * 1.5;
    sum += textureLod(uPaper, uv + o / uPaperSize, lod).rgb;
  }
  return pow(sum / 16., vec3(2.2));
}

vec4 shade(vec2 p) {
  Top t = top(p);
  if (t.sd > 0.) {
    float light = max(lit(p), 0.);
    if (light <= 1.) return vec4(0., 0., 0., 1. - pow(light, 1. / 2.2));
    // Where the glass gathers light the paper gets brighter, so lay white over it.
    vec3 plain = paper(p, 1.);
    vec3 before = pow(plain, vec3(1. / 2.2)), after = pow(min(plain * light, 1.), vec3(1. / 2.2));
    return vec4(clamp((after.g - before.g) / max(1. - before.g, .02), 0., 1.));
  }

  vec3 n = normalize(vec3(t.fall, 1.));
  vec3 down = vec3(0., 0., -1.);
  vec3 inside = refract(down, n, 1. / uIor);
  vec2 leave = inside.xy * uIor;
  vec2 travel = inside.xy / -inside.z * t.height + leave / sqrt(max(1. - dot(leave, leave), .04)) * uGap;
  vec2 at = p + travel;

  float front = fresnel(n.z, 1. / uIor);
  float trapped = fresnel(-inside.z, uIor);

  // Rays that leave at a shallow angle miss the paper and see the dim room.
  float miss = smoothstep(.15, 1., dot(leave, leave));
  // The curve first pulls neighbouring rays together, then towards the rim throws them far
  // apart. They also land at a slant there, so each pixel sees a wide patch.
  float turn = (uGap + t.height) * (uIor - 1.) / t.bevel * pow(max(1. - t.rim * t.rim, .01), -1.5) * smoothstep(0., .2, t.rim);
  float spread = abs(1. - turn) / max(1. - dot(leave, leave), .05);
  vec3 through = paper(at, spread) * min(lit(at), 1.25) * mix(.985, .4, miss);
  float held = room(vec3(inside.xy, -inside.z)) * .5;

  vec3 c = mix(through, vec3(held), trapped) * (1. - front) + front * room(reflect(down, n));

  // Light that came in on the lit side gathers along the far edge.
  float far = max(dot(t.fall / max(length(t.fall), 1e-4), -normalize(uLight.xy)), 0.);
  c += far * far * smoothstep(1., .82, t.rim) * smoothstep(.3, .8, t.rim) * .35;

  return vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uTop - gl_FragCoord.y);
  vec4 sum = vec4(0.);
  for (int j = 0; j < uGrid; j++) {
    for (int i = 0; i < uGrid; i++) {
      vec2 o = (vec2(i, j) + .5) / float(uGrid) - .5;
      sum += shade((px + o) / uDpr);
    }
  }
  color = sum / float(uGrid * uGrid);
}`

export const fragments = { boxes: fragment(boxes), mold: fragment(mold) }
