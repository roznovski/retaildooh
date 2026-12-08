// «Дотик» hero — Michelangelo's «Creation of Adam» remake: a polygonal 3D arm (Adam) reaches in from the left,
// a photographed hand (God) from the right; Play sits in the gap between the fingertips.
//
// The arm is a real sculpted model (AI image-to-3D, Meshy 7.1, quad remesh) drawn with a custom shader:
// only the quad edges are lit (the triangle diagonals are found and hidden), a dark body hides the back faces,
// a fresnel rim gives it volume and a pulse of light runs to the fingertip.
//
// The model comes without a skeleton, so it is rigged here, from its own geometry: geodesic distance from the wrist
// finds the five fingertips; geodesic distance from each tip measures that finger, its centreline and its joints;
// every vertex gets smooth skin weights along its finger. Each finger then bends on its own.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 bary; attribute vec3 emask; attribute float fid;
varying vec3 vB; varying vec3 vM; varying vec3 vN; varying vec3 vV; varying float vX; varying float vF;
void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  vN = normalize(transformedNormal); vV = -mvPosition.xyz; vB = bary; vM = emask; vX = position.x; vF = fid;
}`;
const FRAG = /* glsl */`
uniform vec3 cLine; uniform vec3 cRim; uniform vec3 cGlow; uniform vec3 cBody;
uniform float uWh; uniform float uA; uniform float uW; uniform float uGlow; uniform float uT; uniform float uPulse; uniform vec2 uX; uniform float uDbg;
varying vec3 vB; varying vec3 vM; varying vec3 vN; varying vec3 vV; varying float vX; varying float vF;
void main(){
  vec3 d = vB / max(fwidth(vB), vec3(1e-5));
  vec3 l = vM * (1.0 - smoothstep(uW * .5, uW * .5 + 1.0, d));
  float e = max(max(l.x, l.y), l.z);
  float fr = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
  float u = (vX - uX.x) / (uX.y - uX.x);                       // 0 at the cut end of the forearm, 1 at the fingertip
  float ph = fract(uT * .2) * 1.6 - .3;                         // a band of light runs toward the fingertip
  float pulse = exp(-pow((u - ph) * 9.0, 2.0)) * uPulse;
  // Play hover: a brand gradient along the arm, indigo at the forearm into green at the fingertip
  vec3 grad = mix(cLine, cGlow, smoothstep(.2, .95, u));
  vec3 line = grad * (1.0 + pulse * .35);
  line = mix(line, vec3(1.0), uWh);                              // at rest: white wireframe; Play hover brings the brand colours back
  if (uDbg > .5 && vF > .5) line = .5 + .5 * cos(6.2832 * (vF * .19 + vec3(0., .33, .67)));
  float li = e * (.78 - .38 * fr + pulse * .9 + uGlow * .45);
  vec3 col = cBody + mix(mix(cRim, cGlow * .55, smoothstep(.2, .95, u)), vec3(.62, .64, .7), uWh) * fr * .75 + line * li;
  float a = uA * smoothstep(0.0, .3, u) * (1.0 - uWh * .3);                         // the forearm dissolves into the dark
  gl_FragColor = vec4(col * a, a);
}`;

// weld by position, smooth normals, find quad diagonals (the longest edge of BOTH triangles sharing it)
function weld(src) {
  const pos = src.attributes.position, idx = src.index;
  const tri = idx ? Array.from(idx.array) : [...Array(pos.count).keys()];
  const map = new Map(), W = new Int32Array(pos.count), P = [];
  for (let i = 0; i < pos.count; i++) {
    const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
    if (!map.has(k)) { map.set(k, P.length); P.push([pos.getX(i), pos.getY(i), pos.getZ(i)]); }
    W[i] = map.get(k);
  }
  const T = []; for (let i = 0; i < tri.length; i += 3) { const a = W[tri[i]], b = W[tri[i + 1]], c = W[tri[i + 2]]; if (a !== b && b !== c && a !== c) T.push([a, b, c]); }
  const N = P.map(() => [0, 0, 0]);
  for (const [a, b, c] of T) {
    const A = P[a], B = P[b], C = P[c], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const i of [a, b, c]) { N[i][0] += n[0]; N[i][1] += n[1]; N[i][2] += n[2]; }
  }
  N.forEach(n => { const l = Math.hypot(...n) || 1; n[0] /= l; n[1] /= l; n[2] /= l; });
  return { P, T, N };
}
const dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);

// Dijkstra over mesh edges (adj: flat [neighbour, length, …] per vertex)
function geodesic(n, adj, seeds, maxD = Infinity, allow = null) {
  const D = new Float64Array(n).fill(Infinity), hv = [], hd = []; // float64: rounded distances would make the queue skip vertices
  const push = (v, d) => { hv.push(v); hd.push(d); let i = hv.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (hd[p] <= hd[i]) break; [hv[p], hv[i]] = [hv[i], hv[p]]; [hd[p], hd[i]] = [hd[i], hd[p]]; i = p; } };
  const pop = () => {
    const v = hv[0], d = hd[0], lv = hv.pop(), ld = hd.pop();
    if (hv.length) { hv[0] = lv; hd[0] = ld; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < hv.length && hd[l] < hd[m]) m = l; if (r < hv.length && hd[r] < hd[m]) m = r; if (m === i) break; [hv[m], hv[i]] = [hv[i], hv[m]]; [hd[m], hd[i]] = [hd[i], hd[m]]; i = m; } }
    return [v, d];
  };
  for (const s of seeds) { D[s] = 0; push(s, 0); }
  while (hv.length) {
    const [v, d] = pop(); if (d > D[v]) continue; if (d > maxD) break;
    const a = adj[v];
    for (let k = 0; k < a.length; k += 2) { const u = a[k]; if (allow && !allow(u)) continue; const nd = d + a[k + 1]; if (nd < D[u]) { D[u] = nd; push(u, nd); } }
  }
  return D;
}

// rig the welded mesh: returns bones (rest positions + curl axes) and per-vertex skin weights
function autoRig(P, T, wx, bw, L) {
  const n = P.length, adj = Array.from({ length: n }, () => []), seen = new Set();
  for (const [a, b, c] of T) for (const [i, j] of [[a, b], [b, c], [c, a]]) {
    const k = i < j ? i * 4194304 + j : j * 4194304 + i; if (seen.has(k)) continue; seen.add(k);
    const d = dist(P[i], P[j]); adj[i].push(j, d); adj[j].push(i, d);
  }
  // geodesic distance from the wrist section, over the hand only
  const seeds = []; for (let i = 0; i < n; i++) if (Math.abs(P[i][0] - wx) < L * .006) seeds.push(i);
  const inHand = i => P[i][0] > wx - L * .01;
  const G = geodesic(n, adj, seeds, Infinity, inHand);
  // fingertips: local maxima of G (over a 2-ring), farthest first, kept apart
  const cand = [];
  for (let v = 0; v < n; v++) {
    if (!isFinite(G[v]) || P[v][0] < wx) continue;
    let ok = true;
    const a = adj[v];
    for (let k = 0; k < a.length && ok; k += 2) { const u = a[k]; if (G[u] > G[v]) ok = false; const b = adj[u]; for (let m = 0; m < b.length && ok; m += 2) if (G[b[m]] > G[v]) ok = false; }
    if (ok) cand.push(v);
  }
  cand.sort((a, b) => G[b] - G[a]);
  const tips = [];
  for (const v of cand) { if (tips.every(t => dist(P[t], P[v]) > L * .03)) tips.push(v); if (tips.length === 5) break; }
  // the thumb is the shortest path from the wrist; the index is the one that reaches farthest forward
  const byG = tips.slice().sort((a, b) => G[a] - G[b]), thumb = byG[0];
  const fingers = tips.filter(t => t !== thumb).sort((a, b) => P[b][0] - P[a][0]);
  const index = fingers[0];
  const roles = tips.map(t => t === thumb ? 'thumb' : t === index ? 'index' : 'finger');

  // each digit: its length, membership (closest tip within its length), joints on its centreline
  const F = tips.map((t, fi) => {
    const isT = roles[fi] === 'thumb', D = geodesic(n, adj, [t], G[t] * 1.1);
    // the knuckle is where the finger stops being a tube: the ring of vertices at distance s from the tip
    // suddenly grows when it spills into the web and the palm
    const step = L * .012, H = new Float32Array(Math.ceil(G[t] * 1.1 / step) + 2);
    for (let v = 0; v < n; v++) if (isFinite(D[v])) H[Math.floor(D[v] / step)]++;
    const b0 = Math.floor(G[t] * .12 / step), b1 = Math.max(b0 + 2, Math.floor(G[t] * .3 / step));
    const base = Array.from(H.slice(b0, b1)).sort((a, b) => a - b)[Math.floor((b1 - b0) / 2)] || 1;
    let Lf = G[t] * (isT ? .7 : .54);
    for (let b = Math.floor(G[t] * .25 / step); b < H.length - 1; b++) if (H[b] > base * 1.7 && H[b + 1] > base * 1.7) { Lf = b * step; break; }
    return { tip: t, role: roles[fi], Lf, Gt: G[t], J: isT ? [0, .5, .78] : [0, .45, .74], D };
  });
  const own = new Int8Array(n).fill(-1), U = new Float32Array(n);
  for (let v = 0; v < n; v++) {
    let best = -1, bu = -1;
    F.forEach((f, fi) => { if (f.D[v] <= f.Lf * 1.12) { const u = 1 - f.D[v] / f.Lf; if (u > bu) { bu = u; best = fi; } } });
    if (best >= 0) { own[v] = best; U[v] = bu; }
  }
  F.forEach((f, fi) => {
    const ring = s => { const c = [0, 0, 0]; let m = 0; for (let v = 0; v < n; v++) if (own[v] === fi && Math.abs(f.D[v] - s) < f.Lf * .07) { c[0] += P[v][0]; c[1] += P[v][1]; c[2] += P[v][2]; m++; } return m ? c.map(x => x / m) : P[f.tip].slice(); };
    f.pts = [...f.J.map(j => ring(f.Lf * (1 - j))), ring(f.Lf * .05)];
    const a = f.pts[1].map((x, i) => x - f.pts[0][i]), b = f.pts[3].map((x, i) => x - f.pts[1][i]);
    const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    f.bendMag = Math.hypot(...c) / ((Math.hypot(...a) * Math.hypot(...b)) || 1);
    f.ax = new THREE.Vector3(...c).normalize();
    // sign: a positive turn must bring the tip closer to the knuckle (= curl)
    const piv = new THREE.Vector3(...f.pts[1]), tip = new THREE.Vector3(...f.pts[3]), k0 = new THREE.Vector3(...f.pts[0]);
    const moved = tip.clone().sub(piv).applyAxisAngle(f.ax, .2).add(piv);
    if (moved.distanceTo(k0) > tip.distanceTo(k0)) f.ax.negate();
  });
  // nearly straight fingers have no bend plane of their own: borrow the hand's common curl axis
  const A = new THREE.Vector3();
  F.forEach(f => { if (f.role !== 'thumb') A.addScaledVector(f.ax, f.bendMag); });
  A.normalize();
  F.forEach(f => { if (f.role !== 'thumb' && f.bendMag < .25) f.ax.copy(A); });

  // weights: bone 0 forearm, 1 hand, then 3 per digit
  const SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), FID = new Float32Array(n);
  for (let v = 0; v < n; v++) {
    const wh = ss(wx - bw, wx + bw, P[v][0]), w = [[0, 1 - wh], [1, wh]];
    const fi = own[v];
    if (fi >= 0) {
      const f = F[fi], u = U[v], phi = ss(-.06, .1, u), J1 = f.J[1], J2 = f.J[2];
      const b0 = 1 - ss(J1 - .07, J1 + .07, u), b2 = ss(J2 - .06, J2 + .06, u), b1 = Math.max(0, 1 - b0 - b2);
      w[1][1] = wh * (1 - phi);
      w.push([2 + fi * 3, wh * phi * b0], [3 + fi * 3, wh * phi * b1], [4 + fi * 3, wh * phi * b2]);
      FID[v] = phi > .5 ? fi + 1 : 0;
    }
    w.sort((a, b) => b[1] - a[1]);
    const top = w.slice(0, 4), s = top.reduce((a, x) => a + x[1], 0) || 1;
    top.forEach((x, k) => { SI[v * 4 + k] = x[0]; SW[v * 4 + k] = x[1] / s; });
  }
  return { F, SI, SW, FID, tips: tips.length };
}

// load + rig the arm once; every scene builds its own skeleton over the shared geometry
let armP = null;
function loadArm() {
  return armP || (armP = new Promise(res => new GLTFLoader().load('assets/3d/arm-adam.glb?v=1', g => {
    const t0 = performance.now();
    g.scene.updateMatrixWorld(true);
    const pos = [], ind = []; let base = 0;
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const c = o.geometry.clone(); c.applyMatrix4(o.matrixWorld); const a = c.attributes.position;
      for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i));
      if (c.index) for (const i of c.index.array) ind.push(i + base); else for (let i = 0; i < a.count; i++) ind.push(i + base);
      base += a.count;
    });
    if (!pos.length) return;
    const merged = new THREE.BufferGeometry(); merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); merged.setIndex(ind);
    // normalise: arm along +X (fingertip at +X), 4.8 units long
    merged.computeBoundingBox(); const bb = merged.boundingBox, ext = bb.getSize(new THREE.Vector3());
    const s = 4.8 / Math.max(ext.x, ext.y, ext.z);
    merged.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
    merged.scale(s, s, s);
    if (ext.z >= ext.x && ext.z >= ext.y) merged.rotateY(Math.PI / 2);
    else if (ext.y > ext.x) merged.rotateZ(-Math.PI / 2);
    { // the hand end is taller than the cut forearm end (the fingers droop): make sure it points to +X
      merged.computeBoundingBox(); const m = merged.boundingBox, q = merged.attributes.position, span = m.max.x - m.min.x;
      const ry = (lo, hi) => { let a = 1e9, b = -1e9; for (let i = 0; i < q.count; i++) { const x = q.getX(i); if (x >= lo && x <= hi) { a = Math.min(a, q.getY(i)); b = Math.max(b, q.getY(i)); } } return b - a; };
      if (ry(m.min.x, m.min.x + span * .2) > ry(m.max.x - span * .2, m.max.x)) merged.rotateY(Math.PI);
    }

    const { P, T, N } = weld(merged);
    let x0 = Infinity, x1 = -Infinity; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
    const L = x1 - x0, wx = x0 + L * .55, bw = L * .03;
    const R = autoRig(P, T, wx, bw, L);

    const wc = [0, 0, 0]; { let m = 0; for (const p of P) if (Math.abs(p[0] - wx) < L * .01) { wc[0] += p[0]; wc[1] += p[1]; wc[2] += p[2]; m++; } wc.forEach((v, i) => wc[i] = v / (m || 1)); }
    // quads: a diagonal is the longest edge of both triangles that share it
    const d2 = (i, j) => (P[i][0] - P[j][0]) ** 2 + (P[i][1] - P[j][1]) ** 2 + (P[i][2] - P[j][2]) ** 2;
    const key = (i, j) => i < j ? i * 4194304 + j : j * 4194304 + i;
    const longest = T.map(([a, b, c]) => { const e = [[b, c, 0], [c, a, 1], [a, b, 2]]; e.sort((x, y) => d2(y[0], y[1]) - d2(x[0], x[1])); return e[0]; });
    const owners = new Map(); T.forEach((t, ti) => { const k = key(longest[ti][0], longest[ti][1]); (owners.get(k) || owners.set(k, []).get(k)).push(ti); });
    const nt = T.length, PO = new Float32Array(nt * 9), NO = new Float32Array(nt * 9), BA = new Float32Array(nt * 9), EM = new Float32Array(nt * 9), FI = new Float32Array(nt * 3), I4 = new Uint16Array(nt * 12), W4 = new Float32Array(nt * 12);
    T.forEach((t, ti) => {
      const [i, j, opp] = longest[ti], m = [1, 1, 1]; if (owners.get(key(i, j)).length === 2) m[opp] = .12;
      t.forEach((vi, k) => {
        const o = ti * 3 + k;
        PO.set(P[vi], o * 3); NO.set(N[vi], o * 3); BA.set([k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0], o * 3); EM.set(m, o * 3);
        FI[o] = R.FID[vi]; I4.set(R.SI.subarray(vi * 4, vi * 4 + 4), o * 4); W4.set(R.SW.subarray(vi * 4, vi * 4 + 4), o * 4);
      });
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(PO, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(NO, 3));
    geo.setAttribute('bary', new THREE.BufferAttribute(BA, 3));
    geo.setAttribute('emask', new THREE.BufferAttribute(EM, 3));
    geo.setAttribute('fid', new THREE.BufferAttribute(FI, 1));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I4, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(W4, 4));

    res({ P, R, geo, x0, x1, wc, nt, ms: Math.round(performance.now() - t0) });
  })));
}

export function initHands({ canvas, hero, play, real, gsap, reduced, mobile, anchor = r => [r.left + r.width / 2, r.top + r.height / 2], stop = null, lazy = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, 0, 10);

  const rig = new THREE.Group(); scene.add(rig);   // moves the whole arm (intro / reach / scroll / cursor)
  const arm = new THREE.Group(); rig.add(arm);     // fixed orientation
  const st = { aimA: 0, reach: 0, treach: 0, mx: 0, my: 0, tx: 0, ty: 0, p: 0, tp: 0, t: 0, ready: false, intro: 0 };
  const LOOK = { rz: -.17, ry: .32, rx: .06 };     // forearm rises to the top-left; a quarter-turn shows the hand's volume

  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true,
    uniforms: {
      cLine: { value: new THREE.Color(0x7b84ff) }, cRim: { value: new THREE.Color(0x4d52c9) }, cGlow: { value: new THREE.Color(0x8fdc5c) }, cBody: { value: new THREE.Color(0x050816) },
      uWh: { value: 1 }, uA: { value: 0 }, uW: { value: .6 * renderer.getPixelRatio() }, uGlow: { value: 0 }, uT: { value: 0 }, uPulse: { value: reduced ? 0 : 1 },
      uX: { value: new THREE.Vector2(0, 1) }, uDbg: { value: 0 }
    }
  });

  const tipOff = new THREE.Vector3();
  let hand = null, fore = null, digits = [];
  loadArm().then(A => {
    const { P, R, geo, x0, x1, wc, nt, ms } = A;
    // skeleton (rest rotations are identity, so each bone's local axis = model-space axis)
    const bones = [];
    const mk = (pos, parent) => { const b = new THREE.Bone(); const pw = parent ? parent.userData.w : [0, 0, 0]; b.position.set(pos[0] - pw[0], pos[1] - pw[1], pos[2] - pw[2]); b.userData.w = pos; if (parent) parent.add(b); bones.push(b); return b; };
    fore = mk([x0, wc[1], wc[2]], null); hand = mk(wc, fore);
    digits = R.F.map(f => { let par = hand; const js = [0, 1, 2].map(i => (par = mk(f.pts[i], par))); return { role: f.role, ax: f.ax, js }; });

    mat.uniforms.uX.value.set(x0, x1);

    const body = new THREE.SkinnedMesh(geo, mat); body.frustumCulled = false;
    body.add(fore); body.updateMatrixWorld(true); body.bind(new THREE.Skeleton(bones));
    arm.add(body);
    arm.rotation.set(LOOK.rx, LOOK.ry, LOOK.rz, 'ZYX');
    // placement anchor: the index fingertip
    const idx = R.F.findIndex(f => f.role === 'index'), tp = idx >= 0 ? P[R.F[idx].tip] : P.reduce((a, p) => p[0] > a[0] ? p : a);
    tipOff.set(...tp).applyEuler(arm.rotation);
    st.dbg = { tips: R.tips, roles: R.F.map(f => f.role), bend: R.F.map(f => +f.bendMag.toFixed(2)), verts: P.length, tris: nt, ms };
    st.ready = true; size();
  });

  // per-digit motion: a slow wave runs through the fingers, each on its own phase; the thumb drifts on its own
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), ZA = new THREE.Vector3(0, 0, 1), _ax = new THREE.Vector3();
  function pose(t, reach) {
    if (!hand) return;
    const live = reduced ? 0 : 1;
    // aim: turn the wrist about the view axis (in the hand's parent space) so the index points at Play
    _ax.set(0, 0, 1).applyQuaternion(fore.getWorldQuaternion(_q2).invert()).normalize();
    hand.quaternion.setFromAxisAngle(_ax, st.aimA).multiply(_q.setFromAxisAngle(ZA, live * Math.sin(t * .7) * .02));
    let k = 0;
    digits.forEach(d => {
      let c;
      if (d.role === 'thumb') c = live * (Math.sin(t * .8 + 2.1) * .07) - reach * .05;
      else if (d.role === 'index') c = -.12 - live * (Math.sin(t * 1.1) * .5 + .5) * .06 - reach * .12; // the index stays straight, pointing at Play
      else { c = live * Math.sin(t * 1.1 - (++k) * .9) * .12 + reach * .08; }
      const sc = d.role === 'thumb' ? [.4, 1, .8] : [1, .9, .7];
      d.js.forEach((b, i) => b.quaternion.copy(_q.setFromAxisAngle(d.ax, c * sc[i])));
    });
  }

  // feedback: compare the index line (knuckle → last joint) with the line knuckle → Play centre, on screen
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  function aim(dt) {
    const d = digits.find(x => x.role === 'index'); if (!d) return;
    rig.updateMatrixWorld(true);
    d.js[0].getWorldPosition(_a).project(cam); d.js[2].getWorldPosition(_b).project(cam);
    const fr = canvas.getBoundingClientRect(), W = fr.width, H = fr.height, [qx, qy] = anchor(play.getBoundingClientRect());
    const ax = (_a.x + 1) / 2 * W, ay = (1 - _a.y) / 2 * H, bx = (_b.x + 1) / 2 * W, by = (1 - _b.y) / 2 * H;
    const tx = qx - fr.left, ty = qy - fr.top;
    let e = Math.atan2(-(ty - ay), tx - ax) - Math.atan2(-(by - ay), bx - ax);
    e = Math.atan2(Math.sin(e), Math.cos(e));
    st.aimA = THREE.MathUtils.clamp(st.aimA + e * Math.min(1, dt * 8), -.6, .6);
  }

  // the arm's resting placement, in view units (recomputed on resize)
  const home = new THREE.Vector3(), homeT = new THREE.Vector3(), aimW = new THREE.Vector3(); let homeSet = false;
  function size() {
    const fr = canvas.getBoundingClientRect(), w = fr.width || innerWidth, h = fr.height || innerHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    // a fixed (viewport) canvas must measure the target as it sits with the page unscrolled, or a refresh mid-page throws the arm off-screen
    const sy = getComputedStyle(canvas).position === 'fixed' ? scrollY : 0;
    const [qx, qy0] = anchor(play.getBoundingClientRect()), qy = qy0 + sy, cx = (qx - fr.left) / w * 2 - 1, cy = -((qy - fr.top) / h * 2 - 1);
    const v = new THREE.Vector3(cx, cy, .5).unproject(cam).sub(cam.position).normalize();
    aimW.copy(cam.position).add(v.multiplyScalar(-cam.position.z / v.z));
    const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z, halfW = halfH * cam.aspect;
    arm.scale.setScalar(mobile ? .4 : Math.min(1.35, halfW / 3.8));
    const sc = arm.scale.x; // fingertip stops just left of the Play button, at its height
    homeT.set(aimW.x - tipOff.x * sc - (stop ?? (mobile ? .17 : .46)), aimW.y - tipOff.y * sc, 0);
    // the first placement (and the one once the model is in) lands at once; later re-measures glide, so a late layout change never makes the arm jump
    if (!homeSet || !st.shown) { home.copy(homeT); homeSet = !!st.ready; }
  }
  addEventListener('resize', size); size();
  // layout can change without a window resize (scrollbar returning after the loader, late fonts): watch the canvas itself
  if ('ResizeObserver' in window) new ResizeObserver(() => size()).observe(canvas);
  document.fonts?.ready.then(size); addEventListener('load', size);

  if (!reduced && !mobile) addEventListener('pointermove', e => { st.tx = e.clientX / innerWidth * 2 - 1; st.ty = e.clientY / innerHeight * 2 - 1; });
  play.addEventListener('pointerenter', () => st.treach = 1);
  play.addEventListener('pointerleave', () => st.treach = 0);
  play.addEventListener('focus', () => st.treach = 1);
  play.addEventListener('blur', () => st.treach = 0);

  st.vis = !lazy;
  if (lazy) new IntersectionObserver(([e]) => { st.vis = e.isIntersecting; if (st.vis) size(); }, { rootMargin: '120px' }).observe(canvas);
  let last = performance.now();
  gsap.ticker.add(() => {
    if (!st.vis) { last = performance.now(); return; }
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; st.t += dt;
    const k = 1 - Math.exp(-dt * 4);
    st.mx += (st.tx - st.mx) * k; st.my += (st.ty - st.my) * k;
    st.reach += (st.treach - st.reach) * (1 - Math.exp(-dt * 3));
    st.p += (st.tp - st.p) * (1 - Math.exp(-dt * 7));
    const t = st.t, breathe = reduced ? 0 : Math.sin(t * .9) * .5 + .5;
    home.lerp(homeT, 1 - Math.exp(-dt * 4)); if (st.intro > .02) st.shown = true;
    const intro = st.intro, out = ss(0, .7, st.p);
    const strive = reduced ? 0 : Math.pow(Math.sin(t * .55) * .5 + .5, 2); // a slow reach toward the button and back
    const apart = 1 - st.reach; // 1 at rest, 0 while Play is hovered
    const gap = (1 - intro) * 3.2 + out * 3.4 + apart * .26 - strive * .14;
    rig.position.set(home.x - gap + st.mx * .12, home.y + gap * .08 - st.my * .1, 0);
    rig.rotation.set(-st.my * .1, st.mx * .18, st.reach * .02);
    pose(st.T ?? t, st.reach);
    if (hand && st.ready) aim(dt);
    const u = mat.uniforms;
    u.uA.value = intro * (1 - out); u.uGlow.value = st.reach; u.uWh.value = 1 - st.reach; u.uT.value = t;
    const vis = u.uA.value > .002;
    if (st.ready && (vis || st.drawn)) renderer.render(scene, cam);
    st.drawn = vis;
    if (real) {
      const rx = (1 - intro) * 40 + out * 34 + apart * 2.8 - breathe * .5, ry = (1 - intro) * 3 + out * 3 + apart * .3;
      real.style.transform = `translate3d(${(rx + st.mx * -1.2).toFixed(2)}vw,${(ry + st.my * -1).toFixed(2)}vh,0) rotate(0deg)`;
      real.style.opacity = (intro * (1 - out)).toFixed(3);
    }
  });

  return {
    st, cam, arm, size, mat, LOOK, pose, get digits() { return digits; },
    play() { if (reduced) { st.intro = 1; return; } gsap.to(st, { intro: 1, duration: 2.4, ease: 'expo.out' }); },
    show() { st.intro = 1; },
    bindScroll(ScrollTrigger) { ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: s => { st.tp = s.progress; }, onRefresh: size }); }
  };
}
