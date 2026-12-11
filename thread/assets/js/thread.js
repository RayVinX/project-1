/* SAWN thread: one gold ribbon of fine filaments that re-forms for seven chapters.
   Plain WebGL2 points, no dependencies. API: window.SAWN_THREAD.
   Gold light on the wine ground; wine ink wherever the page is painted bone or gold. */
(function () {
  'use strict';
  var PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
  var FIL = 40;                          // filaments across the ribbon width
  var GAP = 0.04;                        // share of each ring quarter left empty at either end
  var SPAN = (1 - 2 * GAP) * PI / 2;     // angle covered by one arc of the cycle ring
  var DENSITY = 5.5;                     // overall brightness of the thread
  var ZN = 4.2, ZL = 26;                 // tunnel: nearest depth and length of the tube
  var TUN = 2, STR = 3, RING = 4, RISE = 5, SEAL = 6, LAST = 6; // chapter numbers
  // The seal's centre: the calligraphy of the SAWN logo, 112 x 58 cells, one bit each.
  var GLYPH_W = 112, GLYPH_H = 58, GLYPH = 'AAAAAAAAAAAABwAAAAAAAAAAAAAAAAAPgAAAAAAAAAAAAAAAAB+AAAAAAAAAAAAAAAAAIYAAAAAAAAAAAAAAAAAhgAAAAAAAAAAAAAAAAHmAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAeAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAA4AAAAAAAAAABgAAAAAHAAAAAAAAAAAPAAAAABwAAAA/gAAAAB+AAAAAeAAAAP/AAAAAH8AAAAHgAAAD/+AAAAAfgAAABwAAAAf/8AAAAA8AGAAAAAAAH//wAAAABgAcAAAAAAA/j/AAAAAAADwAAAAAAHgB8AADAAAAPgAAAAAA4ADwAAQAAAB+AAAAAAHAAGAAGAAAAH4AAAAAAwAA4AAwAAAAPgD4ABAGAAHAAOAAAAA+AfwAIAwAB4ABwAAAADwD/gBwGAAPAAMAAAAAHAf+APAwAD4ABgAAAAAcD/4B8GAA/gAOAAAAABgP/wP4wAf4ABwAAAAAOBg/D/+AH/AAOAAAAAAwHB8/////4ABwAAAAADA+H/z///+AAPAAAAAAYD//+P///wAA4AAAAADgP//gf//8AAHgAAAAAcA//8A///AAAcAAAAADgD//AG//gAADwAAAAAcAH/wAwHAAAAOAAAAADgAP+AGAAAAAB4AAAAAcAAAwAwAAAAAHgAAAAHgAAGAGAAAAAAeAAAAA8AAA4AwAAAAAD4AAAAPgAAHACAAAAAAPgAAAB8AAA4AQAAAAAA/AAAAfgAAPACAAAAAAD8AAAD8AAB4AQAAAAAAP4AAA/AAAfAAAAAAAAA/wAAf4AAD4AAAAAAAAD/wAP+AAA/AAAAAAAAAH/8f/wAAP4AAAAAAAAAf///8AAD/AAAAAAAAAA////AAA/wAAAAAAAAAB///wAAf8AAAAAAAAAAD//4AAH/AAAAAAAAAAAD/8AAD/wAAAAAAAAAAAB8AAH/4AAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

  var VERT = [
    '#version 300 es',
    'precision highp float;',
    'layout(location=0) in vec4 a_seed;', // u along the length, v across (-1..1), two randoms
    'layout(location=1) in vec4 a_a;',    // xyz + brightness in the current chapter
    'layout(location=2) in vec4 a_b;',    // the same in the next chapter
    'uniform mat3 u_ma, u_mb;',           // per-form rotation and scale
    'uniform vec2 u_off;',                // per-form x offset, A and B
    'uniform vec4 u_proj;',               // scale x, scale y, offset x, point size
    'uniform vec4 u_mix;',                // morph, intro, time, alpha
    'uniform vec4 u_focus;',              // brightness of the four groups
    'uniform vec4 u_cyc;',                // ring flow A, ring flow B, focus weight, ring weight
    'uniform vec4 u_tun;',                // tunnel weight A, B, travel down the tube, flythrough on/off
    'uniform vec4 u_thr;',                // thrown offset x, y, pass (0 light, 1 ink), any ink region
    'uniform vec4 u_band;',               // viewport width, height, ink band top, bottom (CSS px)
    'uniform vec3 u_pool;',               // ink pool centre x, y and radius (CSS px)
    'out vec4 v_col;',
    'const float PI = 3.14159265;',
    'const vec3 GOLD = vec3(.839, .698, .486), BONE = vec3(.953, .925, .886);',
    'const vec3 WINE = vec3(.133, .02, .043), LEES = vec3(.42, .07, .13);',
    'vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }',
    'void main() {',
    '  float u = a_seed.x, v = a_seed.y, r1 = a_seed.z, r2 = a_seed.w, T = u_mix.z;',
    '  float q = fract(u * 4.);',
    // cycle flow: slide each particle along its own arc, wrapping inside its quarter
    '  vec3 A = a_a.xyz, B = a_b.xyz;',
    '  A.xy = rot(A.xy, (q - fract(q + u_cyc.x)) * ' + SPAN.toFixed(5) + ');',
    '  B.xy = rot(B.xy, (q - fract(q + u_cyc.y)) * ' + SPAN.toFixed(5) + ');',
    // tunnel: the tube slides rigidly toward the viewer and wraps at the far end
    '  float hu = fract(u * 7.) < .16 ? (floor(u * 7.) + .5) / 7. : u;', // hoops stay whole
    '  float tz = ' + ZN.toFixed(1) + ' - fract(hu + u_tun.z) * ' + ZL.toFixed(1) + ';',
    '  A.z = mix(A.z, tz, u_tun.x); B.z = mix(B.z, tz, u_tun.y);',
    '  A = u_ma * A; B = u_mb * B; A.x += u_off.x; B.x += u_off.y;',
    // morph: the thread pays out along its length (staggered delay), on a bowed path,
    // with turbulence that peaks mid-way and is zero when settled
    '  float t = clamp(u_mix.x * 2.5 - 1.5 * (.85 * u + .15 * r1), 0., 1.);',
    '  float e = t * t * (3. - 2. * t), arc = sin(PI * e), fly = 1.;',
    '  vec3 d = B - A;',
    '  float sd = u_proj.z < 0. ? -1. : 1.;', // mirror the bow in RTL so stray particles lean the same way
    '  vec3 p = mix(A, B, e) + arc * .2 * vec3(-d.y * sd, d.x * sd, .5 * length(d));',
    '  p += arc * .06 * vec3(sin(p.y * 4. + T + r1 * 6.3), sin(p.z * 4. + T * 1.3 + r2 * 6.3), sin(p.x * 4. + T * .7 + r1 * 9.));',
    // flythrough: no morph. The form rushes past the camera, the next one arrives from depth.
    '  if (u_tun.w > .5) {',
    '    float k = clamp(u_mix.x * 1.12 - .12 * r1, 0., 1.), ka = min(1., k * 2.), kb = clamp(k * 2. - 1., 0., 1.);',
    '    e = step(.5, k); fly = mix(1., smoothstep(0., .4, kb), e);',
    '    p = k < .5 ? A + vec3(0., 0., 5.6 * ka * ka) : B - vec3(0., 0., 11. * (1. - kb) * (1. - kb));',
    '  }',
    // intro: scattered wide, assembling with an ease-out
    '  float it = clamp(u_mix.y * 1.5 - .5 * r2, 0., 1.); it = 1. - pow(1. - it, 3.);',
    '  vec3 sc = vec3(cos(r1 * 6.283), sin(r1 * 6.283), r2 * 2. - 1.) * (1.5 + 2. * r2);',
    '  p = mix(p * 1.4 + sc, p, it);',
    '  float cen = mix(u_tun.x, u_tun.y, e);', // 1 inside the tunnel: centred on the screen, not thrown
    '  p.xy += u_thr.xy * (1. - cen);',
    // metallic sheen: a streak wandering across the width, a band travelling along the length
    '  float streak = exp(-3. * pow(v - .7 * sin(u * 12.57 + T * .25), 2.));',
    '  float band = exp(-pow((fract(u * 4. - T * .05) - .5) * 5., 2.));',
    '  float fil = .6 + .4 * fract(sin(v * 91.17) * 43758.5);',
    '  float near = clamp(.5 + p.z * .55, 0., 1.);',
    '  float lum = (.3 + .55 * streak + .35 * band) * fil * mix(.6, 1., near);',
    '  vec3 col = mix(GOLD * .7, GOLD, near);',
    '  col = mix(col, BONE, near * near * (.25 + .75 * streak) * .85);',
    // focus (practice and method) and the soft ends of the ring arcs
    '  int g = int(min(3., floor(u * 4.)));',
    '  lum *= mix(1., u_focus[g], u_cyc.z);',
    '  float qf = fract(q + u_cyc.x + u_cyc.y);',
    '  lum *= mix(1., smoothstep(0., .06, qf) * (1. - smoothstep(.94, 1., qf)), u_cyc.w);',
    '  lum *= mix(a_a.w, a_b.w, e) * it * u_mix.w * fly;',
    '  float w = 1. - p.z / 4.5;',        // perspective divide, camera 4.5 units away
    '  lum *= smoothstep(.05, .32, w) * mix(1., 2.6 / (1. + w * w), cen);', // nothing pops at the lens; depth dims the tube
    '  vec2 ndc = vec2(p.x * u_proj.x / w + u_proj.z * (1. - cen), p.y * u_proj.y / w);',
    // ink: inside the painted band or the flooded pool the thread is drawn in wine, in its own pass
    '  vec2 s = vec2(ndc.x * .5 + .5, .5 - ndc.y * .5) * u_band.xy;',
    '  float ink = u_thr.w * max(step(u_band.z, s.y) * step(s.y, u_band.w), step(distance(s, u_pool.xy), u_pool.z));',
    '  if (w < .02 || abs(ink - u_thr.z) > .5) { gl_Position = vec4(2., 2., 2., 1.); v_col = vec4(0.); return; }',
    '  if (u_thr.z > .5) { float a = min(1., lum * 3.2); v_col = vec4(mix(WINE, LEES, streak * near) * a, a); }',
    '  else v_col = vec4(col * lum, lum);',
    '  gl_Position = vec4(ndc * w, 0., w);',
    '  gl_PointSize = min(u_proj.w / w, 40.);',
    '}'
  ].join('\n');

  var FRAG = [
    '#version 300 es',
    'precision mediump float;',
    'in vec4 v_col; out vec4 o;',
    'void main() {',                      // round soft sprite, premultiplied
    '  float d = length(gl_PointCoord - .5) * 2.;',
    '  o = v_col * (1. - smoothstep(0., 1., d));',
    '}'
  ].join('\n');

  // Seeded PRNG (mulberry32): every load builds the same thread.
  function prng(a) {
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash(n) { var s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  function sstep(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  // Gather the filaments of a narrow band onto n lanes so they still read as lines.
  function lanes(v, n) { return (Math.min(n - 1, Math.floor((v + 1) / 2 * n)) + 0.5) / n * 2 - 1; }
  function put(o, x, y, z, w) { o[0] = x; o[1] = y; o[2] = z; o[3] = w; }

  // The set cells of the calligraphy bitmap, as [column, row] pairs.
  var INKED = (function () {
    var out = [], bin, i;
    try { bin = atob(GLYPH); } catch (e) { return out; }
    for (i = 0; i < GLYPH_W * GLYPH_H; i++) if (bin.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1) out.push(i % GLYPH_W, Math.floor(i / GLYPH_W));
    return out;
  })();

  // The seven forms. u: along the ribbon 0..1, v: across it -1..1, o: [x, y, z, brightness].
  // Every form but the tunnel fits a box about 2 units wide and 2 tall, centred on the origin.
  var S0 = 0.14 * PI, S1 = 2.86 * PI, SK = 0.2;
  var SG0 = S0 + SK * Math.cos(S0), SG1 = S1 + SK * Math.cos(S1);
  var FORMS = [
    // 0 Mark. One and a half turns of a helical band seen from the front: the two back
    // half-turns are the top and bottom strokes of the S, the front half-turn its diagonal.
    // Height advances faster on the front (th + k cos th), and the band twists gently.
    function (u, v, o) {
      var th = S0 + (S1 - S0) * u, c = Math.cos(th), s = -Math.sin(th);
      var y = 0.78 * (1 - 2 * (th + SK * Math.cos(th) - SG0) / (SG1 - SG0));
      var tw = 0.3 * Math.sin(th), w = v * 0.22, r = 0.82 + Math.sin(tw) * w;
      put(o, r * c, y + Math.cos(tw) * w, r * s, 1);
    },
    // 1 Convergence. Each filament is its own loose, wavy strand on the start side; the
    // spread k closes to zero by 60% of the length and the rest runs as one tight cord.
    function (u, v, o) {
      var k = 1 - sstep(0.02, 0.6, u), a = hash(v * 7.1) * TAU, b = hash(v * 3.3) * TAU, c = (1 - k) * 0.012;
      put(o, -1 + 2 * u,
        k * (v * 0.9 + 0.08 * Math.sin(u * 7 + a)) + c * Math.sin(u * 80 + v * PI),
        k * 0.5 * Math.cos(b + u * 5) + c * Math.cos(u * 80 + v * PI),
        0.06 + 0.5 * k);
    },
    // 2 Tunnel. The cord opens into a tube around the camera axis: twelve filaments spiral
    // down its wall and seven hoops gate it, so the travel can be felt.
    function (u, v, o) {
      var hoop = (u * 7) % 1 < 0.16, uu = hoop ? (Math.floor(u * 7) + 0.5) / 7 : u;
      var a = hoop ? v * PI + hash(u * 913.1) : lanes(v, 12) * PI + u * 9, r = hoop ? 1.42 : 1.5 + 0.06 * hash(v * 5.7);
      put(o, r * Math.cos(a), r * Math.sin(a), ZN - uu * ZL, hoop ? 2.4 : 1.8);
    },
    // 3 Four strands. Each quarter of the length is an upright ribbon twisted about its
    // own axis (two and a half half-turns), columns 0.5 apart.
    function (u, v, o) {
      var g = Math.min(3, Math.floor(u * 4)), q = u * 4 - g, tw = q * PI * 2.5 + g * 0.9, w = lanes(v, 20) * 0.17;
      put(o, (g - 1.5) * 0.5 + Math.cos(tw) * w, -1 + 2 * q, Math.sin(tw) * w, 0.8);
    },
    // 4 Cycle. A thin conical band on a circle of radius 1: four clockwise arcs starting
    // at the top, each inset by GAP at both ends. The tilt comes from the pose matrix.
    function (u, v, o) {
      var g = Math.min(3, Math.floor(u * 4)), q = u * 4 - g, l = lanes(v, 10);
      var a = PI / 2 - (g + GAP + q * (1 - 2 * GAP)) * PI / 2, r = 0.93 + l * 0.07;
      put(o, r * Math.cos(a), r * Math.sin(a), l * 0.05, 0.4);
    },
    // 5 Ascent. Three growth curves y = y0 + h q^p from the low start side; height h and
    // exponent p both rise per group so each is steeper than the last.
    function (u, v, o) {
      var g = Math.min(2, Math.floor(u * 3)), q = u * 3 - g, tw = q * PI * 1.5 + g, w = lanes(v, 8) * 0.075;
      put(o, -1 + 2 * q,
        -0.92 + 0.1 * g + (0.5 + 0.58 * g) * Math.pow(q, 1.3 + 0.5 * g) + Math.cos(tw) * w,
        (g - 1) * 0.3 + Math.sin(tw) * w, 0.3);
    },
    // 6 Seal. One closed band facing the viewer; a third of the particles leave it to
    // set the SAWN calligraphy inside the ring, the way a name sits in a wax seal.
    function (u, v, o) {
      var n = INKED.length >> 1, k, a, r;
      if (n && hash(u * 311.7 + v * 74.3) < 0.34) {
        k = Math.floor(hash(u * 127.3 + v * 19.9) * n) * 2;
        // two randoms per axis: a soft-edged grain around each cell, so the lettering has no steps
        put(o, ((INKED[k] + hash(u * 71.1 + v) + hash(u * 13.7 - v * 5.1) - 0.5) / GLYPH_W - 0.5) * 1.06,
          (0.5 - (INKED[k + 1] + hash(v * 53.7 + u) + hash(v * 29.3 - u * 7.7) - 0.5) / GLYPH_H) * 1.06 * GLYPH_H / GLYPH_W + 0.02, 0.1, 1.5);
        return;
      }
      a = u * TAU; r = 0.86 + v * 0.12;
      put(o, r * Math.cos(a), r * Math.sin(a), 0.08 * (1 - v * v), 0.9);
    }
  ];

  // ---- state ----
  var gl = null, cv = null, prog = null, vao = null, bufs = [], U = {}, ro = null;
  var count = 0, raf = 0, bound = -1, lost = false, reduced = false, portrait = false, fresh = true;
  var last = 0, time = 0, intro = 1, flow = 0;
  var cs = 0, target = 0, vel = 0;                // smoothed chapter float, its target, velocity
  var dir = 1, dirT = 1;                          // 1 = LTR, -1 = RTL
  var px = 0, py = 0, pxT = 0, pyT = 0;           // pointer, eased
  var foc = new Float32Array([1, 1, 1, 1]), focT = new Float32Array([1, 1, 1, 1]);
  var MA = new Float32Array(9), MB = new Float32Array(9), OFF = new Float32Array(2);
  var sx = 1, sy = 1, ox = 0, size = 2, alpha = 0.2, unit = 300, vw = 1, vh = 1;
  var held = false, spin = [0, 0, 0, 0], toss = [0, 0, 0, 0]; // angle x, y + velocities; offset x, y + velocities
  var tun = 0;                                    // travel down the tunnel, 0..1
  var ink = [0, 0, 0, 0, 0];                      // band top, bottom; pool x, y, radius (CSS px)

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); gl.deleteShader(s);
  }

  // Program, seed buffer and one position buffer per chapter. Also used after a context restore.
  function build() {
    prog = gl.createProgram();
    shader(gl.VERTEX_SHADER, VERT); shader(gl.FRAGMENT_SHADER, FRAG);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    ['u_ma', 'u_mb', 'u_off', 'u_proj', 'u_mix', 'u_focus', 'u_cyc', 'u_tun', 'u_thr', 'u_band', 'u_pool']
      .forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

    var rnd = prng(0x5a17), rows = count / FIL, seed = new Float32Array(count * 4), i, f, n;
    for (i = 0; i < count; i++) {
      n = i % FIL;
      seed[i * 4] = (Math.floor(i / FIL) + hash(n + 9.5) + rnd() * 0.25) % rows / rows; // even spacing, per-filament phase
      seed[i * 4 + 1] = (n + 0.5 + (hash(n + 0.5) - 0.5) * 0.5) / FIL * 2 - 1; // slightly uneven weave
      seed[i * 4 + 2] = rnd(); seed[i * 4 + 3] = rnd();
    }
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    bufs = [];
    var pos = new Float32Array(count * 4), o = [0, 0, 0, 0], J = 0.004;
    for (f = -1; f <= LAST; f++) {
      if (f >= 0) for (i = 0; i < count; i++) {
        FORMS[f](seed[i * 4], seed[i * 4 + 1], o);
        pos[i * 4] = o[0] + (rnd() - 0.5) * J; pos[i * 4 + 1] = o[1] + (rnd() - 0.5) * J;
        pos[i * 4 + 2] = o[2] + (rnd() - 0.5) * J; pos[i * 4 + 3] = o[3];
      }
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, f < 0 ? seed : pos, gl.STATIC_DRAW);
      bufs.push(b);                       // bufs[0] = seeds, bufs[1 + chapter] = positions
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[0]);
    for (i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.useProgram(prog);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    bound = -1;
    return true;
  }

  function free() {
    if (!gl) return;
    bufs.forEach(function (b) { gl.deleteBuffer(b); });
    gl.deleteProgram(prog); gl.deleteVertexArray(vao);
    bufs = []; prog = vao = null;
  }

  // Rotation (pitch a, yaw b, roll c) times scale s, column-major: Rx(a) Ry(b) Rz(c).
  function mat(m, a, b, c, s) {
    var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    m[0] = s * cb * cc; m[1] = s * (ca * sc + sa * sb * cc); m[2] = s * (sa * sc - ca * sb * cc);
    m[3] = -s * cb * sc; m[4] = s * (ca * cc - sa * sb * sc); m[5] = s * (sa * cc + ca * sb * sc);
    m[6] = s * sb; m[7] = -s * sa * cb; m[8] = s * ca * cb;
  }

  // Pose of one chapter: parallax (6 degrees at most), the spin it was thrown with, and
  // the form's own slow motion.
  function pose(ch, m, j) {
    var a = py * 6 * DEG, b = px * 6 * DEG, c = 0, s = 1, kx = 1;
    OFF[j] = 0;
    if (ch === TUN) { a *= 0.5; b *= 0.5; c = time * 0.02; }  // look around inside the tube; it is never thrown
    else { a += spin[0]; b += spin[1]; }
    if (ch === 0) { a += 0.12; b += 14 * DEG * Math.sin(time * 0.3); s = 1 + 0.012 * Math.sin(time * 0.9); }
    else if (ch === 1 || ch === RISE) {
      b += (1 - dir) * PI / 2;            // these two read start-to-end: turn them for RTL
      // on landscape, narrow them and nudge them to the end side so the loose ends clear the text
      if (!portrait) { kx = ch === 1 ? 0.89 : 0.9; OFF[j] = (ch === 1 ? 0.11 : 0.06) * dir; }
    }
    else if (ch === RING) a -= 0.45;                         // ring leans back, near edge toward the viewer
    else if (ch === SEAL) b += 9 * DEG * Math.sin(time * 0.35); // the seal sways; its lettering never turns over
    mat(m, a, b, c, s);
    m[0] *= kx; m[1] *= kx; m[2] *= kx;
  }

  function weight(k, i, t) { return i === k ? 1 - t : i + 1 === k ? t : 0; }

  function draw() {
    if (!gl || lost) return;
    var i = Math.min(LAST - 1, Math.floor(cs)), t = sstep(0.25, 0.75, cs - i); // hold, then morph at the boundary
    if (i !== bound) {                    // re-bind the pair only when the chapter changes
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i + 1]); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i + 2]); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
      bound = i;
    }
    pose(i, MA, 0); pose(i + 1, MB, 1);
    var wr = weight(RING, i, t);
    var inked = ink[1] > ink[0] || ink[4] > 0, flooded = ink[4] > 1e4;
    gl.uniformMatrix3fv(U.u_ma, false, MA); gl.uniformMatrix3fv(U.u_mb, false, MB); gl.uniform2fv(U.u_off, OFF);
    gl.uniform4f(U.u_proj, sx, sy, ox * dir, size);
    gl.uniform4f(U.u_mix, t, intro, time, alpha);
    gl.uniform4fv(U.u_focus, foc);
    gl.uniform4f(U.u_cyc, i === RING ? flow : 0, i === RING - 1 ? flow : 0, weight(STR, i, t) + wr, wr);
    gl.uniform4f(U.u_tun, i === TUN ? 1 : 0, i === TUN - 1 ? 1 : 0, tun * 0.8 + time * 0.004, i === RING ? 1 : 0);
    gl.uniform4f(U.u_band, vw, vh, ink[0], ink[1]);
    gl.uniform3f(U.u_pool, ink[2], ink[3], ink[4]);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!flooded) {                       // gold light, additive
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform4f(U.u_thr, toss[0], toss[1], 0, inked ? 1 : 0);
      gl.drawArrays(gl.POINTS, 0, count);
    }
    if (inked) {                          // wine ink, laid over
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform4f(U.u_thr, toss[0], toss[1], 1, 1);
      gl.drawArrays(gl.POINTS, 0, count);
    }
  }

  function ease(dt, tau) { return 1 - Math.exp(-dt / tau); }
  // One step of an underdamped spring on s = [x, y, vx, vy]: the tether that yanks the thread back.
  function spring(s, k, c, dt) {
    s[2] += (-k * s[0] - c * s[2]) * dt; s[3] += (-k * s[1] - c * s[3]) * dt;
    s[0] += s[2] * dt; s[1] += s[3] * dt;
  }

  function step(dt) {
    time += dt;
    intro = Math.min(1, intro + dt / 1.2);
    // critically damped follow of the scroll target (settles in about 250ms)
    var om = 14, x = om * dt, ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    var ch = cs - target, tmp = (vel + om * ch) * dt;
    vel = (vel - om * tmp) * ex;
    cs = Math.min(LAST, Math.max(0, target + (ch + tmp) * ex));
    var k = ease(dt, 0.1), j;
    for (j = 0; j < 4; j++) foc[j] += (focT[j] - foc[j]) * k;      // about 300ms
    dir += (dirT - dir) * ease(dt, 0.2);                            // about 600ms
    k = ease(dt, 0.15); px += (pxT - px) * k; py += (pyT - py) * k;
    if (!held) { spring(spin, 7, 1.3, dt); spring(toss, 46, 3.4, dt); }
    var i = Math.min(LAST - 1, Math.floor(cs));
    flow = (flow + dt * 0.04 * weight(RING, i, sstep(0.25, 0.75, cs - i))) % 1; // flows only as the ring
  }

  function frame(now) {
    raf = 0;
    if (!reduced) { step(last ? Math.min(0.05, (now - last) / 1000) : 0); last = now; }
    fresh = false;
    draw();
    if (!reduced) kick();
  }
  // One frame. The animated scene re-arms itself; the reduced scene draws once and goes idle.
  function kick() { if (gl && !lost && !raf && !document.hidden) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }

  function onVis() { if (document.hidden) stop(); else kick(); }
  function onLost(e) { e.preventDefault(); lost = true; stop(); bufs = []; prog = vao = null; } // GL objects died with the context
  function onRestored() { lost = false; if (build()) { resize(); kick(); } }

  function resize() {
    if (!gl || lost) return;
    var w = cv.clientWidth || 1, h = cv.clientHeight || 1;
    var dpr = Math.min(window.devicePixelRatio || 1, w < 860 ? 1.5 : 2);
    var bw = Math.max(1, Math.round(w * dpr)), bh = Math.max(1, Math.round(h * dpr));
    var changed = cv.width !== bw || cv.height !== bh;
    if (changed) { cv.width = bw; cv.height = bh; }
    gl.viewport(0, 0, bw, bh);
    portrait = w < h; vw = w; vh = h;
    // pixels per model unit: landscape fills about 68% of the height inside the end half,
    // portrait about 80% of the width, centred and dimmed because text sits on top
    unit = portrait ? Math.min(0.4 * w, 0.3 * h) : Math.min(0.34 * h, 0.23 * w);
    sx = 2 * unit / w; sy = 2 * unit / h; ox = portrait ? 0 : 0.49;
    size = Math.max(1.5, (1.8 + 0.9 * dpr) * Math.sqrt(unit / 306));
    // keep the same summed brightness whatever the particle count, scale and point size
    alpha = Math.min(0.9, DENSITY * unit * unit * dpr * dpr / (count * size * size)) * (portrait ? 0.6 : 1);
    if (reduced) kick(); else if (changed && raf) draw(); // redraw at once: resizing clears the canvas
  }

  function mount(canvas, opts) {
    try {
      if (gl) destroy();
      var g = canvas && canvas.getContext && canvas.getContext('webgl2',
        { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
      if (!g) return false;
      gl = g; cv = canvas; opts = opts || {};
      var w = cv.clientWidth, n = w >= 1024 ? 90000 : w >= 600 ? 45000 : 24000;
      count = Math.round(n / FIL / 12) * 12 * FIL; // rows divide evenly into four and into three groups
      lost = false;
      if (!build()) { free(); gl = cv = null; return false; }
    } catch (e) { gl = cv = null; return false; }
    reduced = !!opts.reduced; dir = dirT = opts.rtl ? -1 : 1;
    cs = target = vel = time = flow = last = px = py = pxT = pyT = tun = 0;
    held = false; spin = [0, 0, 0, 0]; toss = [0, 0, 0, 0]; ink = [0, 0, 0, 0, 0];
    intro = reduced ? 1 : 0; fresh = true; setFocus(-1); foc.set(focT);
    document.addEventListener('visibilitychange', onVis);
    cv.addEventListener('webglcontextlost', onLost);
    cv.addEventListener('webglcontextrestored', onRestored);
    if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(resize); ro.observe(cv); }
    resize(); kick();
    return true;
  }

  function destroy() {
    if (!gl) return;
    stop();
    document.removeEventListener('visibilitychange', onVis);
    cv.removeEventListener('webglcontextlost', onLost);
    cv.removeEventListener('webglcontextrestored', onRestored);
    if (ro) { ro.disconnect(); ro = null; }
    free();
    gl = cv = null;
  }

  function setScroll(c) {
    if (!gl || !(c >= 0)) return;
    c = Math.min(LAST, c);
    if (reduced) { c = Math.round(c); if (c !== cs) { cs = target = c; kick(); } return; }
    target = c;
    if (fresh) cs = c;                    // first value before the first frame: no travel
  }

  function setFocus(i) {
    for (var j = 0; j < 4; j++) focT[j] = i >= 0 && i < 4 ? (j === i ? 1.3 : 0.35) : 1;
    if (gl && reduced) { foc.set(focT); kick(); }
  }

  function setPointer(nx, ny) {
    if (!gl || reduced) return;
    pxT = Math.max(-1, Math.min(1, +nx || 0)); pyT = Math.max(-1, Math.min(1, +ny || 0));
  }

  function setRtl(on) {
    if (!gl) return;
    dirT = on ? -1 : 1;
    if (reduced) { dir = dirT; kick(); }
  }

  // Travel down the tunnel, 0..1 (the page scrubs it with the scroll position).
  function setTunnel(p) { tun = +p || 0; }

  // Where the page is painted light, in CSS pixels of the viewport: a band (top, bottom)
  // and a pool (centre, radius). A radius above 10000 means the whole viewport is flooded.
  function setInk(y0, y1, x, y, r) {
    ink[0] = +y0 || 0; ink[1] = +y1 || 0; ink[2] = +x || 0; ink[3] = +y || 0; ink[4] = +r || 0;
    if (gl && reduced) kick();
  }

  // Grab, drag, throw. hit() says whether a viewport point is on the thread.
  function lim(v, m) { return Math.max(-m, Math.min(m, v)); }
  function hit(x, y) {
    if (!gl || reduced || lost || Math.abs(cs - TUN) < 0.7) return false;
    var dx = x - (ox * dir * 0.5 + 0.5) * vw, dy = y - vh / 2;
    return dx * dx + dy * dy < 1.2 * unit * unit;
  }
  function grab() { if (gl && !reduced) { held = true; spin[2] = spin[3] = toss[2] = toss[3] = 0; } }
  function drag(dx, dy) {
    if (!held) return;
    spin[0] += dy / unit * 1.1; spin[1] += dx / unit * 1.1;
    toss[0] = lim(toss[0] + dx / unit * 0.3, 0.5); toss[1] = lim(toss[1] - dy / unit * 0.3, 0.5);
  }
  function release(vx, vy) {              // pointer velocity in CSS px per second
    if (!gl || reduced) return;
    held = false;
    spin[2] = lim(vy / unit * 1.1, 16); spin[3] = lim(vx / unit * 1.1, 16);
    toss[2] = lim(vx / unit * 0.3, 5); toss[3] = lim(-vy / unit * 0.3, 5);
  }

  if (typeof window !== 'undefined') {
    window.SAWN_THREAD = {
      mount: mount, setScroll: setScroll, setFocus: setFocus, setPointer: setPointer,
      setRtl: setRtl, setTunnel: setTunnel, setInk: setInk, hit: hit, grab: grab, drag: drag, release: release,
      resize: resize, destroy: destroy
    };
  }
})();
