import * as THREE from 'three';
import { ICONS } from './icons.js?v=8';
import { initHands } from './hands.js?v=57';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isMobile = matchMedia('(max-width: 860px)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGSAP = typeof window.gsap !== 'undefined';
const COARSE = matchMedia('(pointer: coarse)').matches;
document.documentElement.classList.add('js');
document.documentElement.classList.add('hero-particles');

/* ═════════════ 0. ICONS (Hugeicons) ═════════════ */
const icon = k => ICONS[k] || '';
const fillIcons = (root = document) => $$('.hi[data-i]', root).forEach(el => { if (!el.innerHTML) el.innerHTML = icon(el.dataset.i); });
fillIcons();

/* ═════════════ 1. PARTICLE WORLD (three.js) ═════════════ */
// Retail DOOH emblem (from the brand mark, 52×52 units)
const EMBLEM = [
  { d: 'M52 26C52 40.3594 40.3594 52 26 52C11.6406 52 0 40.3594 0 26C0 11.6406 11.6406 0 26 0C40.3594 0 52 11.6406 52 26ZM49 26C49 38.7025 38.7025 49 26 49C13.2975 49 3 38.7025 3 26C3 13.2975 13.2975 3 26 3C38.7025 3 49 13.2975 49 26Z', eo: true, z: -.28 },
  { d: 'M26 15C29.4942 15 32.6079 16.6292 34.6228 19.1695C35.6413 18.8584 36.6926 18.6104 37.7752 18.4242C35.2834 14.5592 30.9406 12 26 12C18.268 12 12 18.268 12 26C12 30.9415 14.5601 35.285 18.4263 37.7766C18.6636 36.6625 18.922 35.6289 19.2142 34.6582C16.6484 32.6444 15 29.5147 15 26C15 19.9249 19.9249 15 26 15Z', z: .22 },
  { d: 'M26 6C34.2122 6 41.2683 10.9495 44.3481 18.0282C43.2177 17.9833 42.1121 17.9919 41.0329 18.0547C38.1805 12.6691 32.5188 9 26 9C16.6112 9 9 16.6112 9 26C9 32.5051 12.6538 38.1569 18.021 41.015C17.9577 42.3002 18.0357 43.4469 18.2774 44.4545C11.0659 41.4332 6 34.3082 6 26C6 14.9543 14.9543 6 26 6Z', z: 0 },
  { d: 'M26 19C27.7935 19 29.4294 19.6745 30.668 20.7837C29.7126 21.2828 28.7948 21.8505 27.9164 22.4881C27.3474 22.1769 26.6943 22 26 22C23.7909 22 22 23.7909 22 26C22 26.6972 22.1784 27.3528 22.492 27.9235C21.8701 28.7702 21.313 29.6586 20.8147 30.6255L20.7895 30.6745C19.6769 29.4352 19 27.7966 19 26C19 22.134 22.134 19 26 19Z', z: .4 },
  { d: 'M44.782 21.0525C37.456 20.643 31.5755 22.6273 27.2374 27.0171C23.9909 30.2995 22.4482 33.1232 21.2944 38.7165C20.1627 45.5534 22.576 45.9725 23.7633 45.9945C30.5094 46.1193 35.9661 44.1201 40.0546 39.9833C44.3927 35.5935 46.3523 29.644 45.9482 22.2311C45.9121 21.5952 45.4111 21.0875 44.782 21.0525ZM38.3068 38.2154C35.0643 41.4965 30.8264 43.2528 25.534 43.4758L33.0374 35.8832C33.5203 35.3955 33.5203 34.6031 33.0374 34.1153C32.5544 33.6276 31.7726 33.6276 31.2896 34.1153L23.7863 41.7079C24.0064 36.3526 25.7426 32.0644 28.9851 28.7833C32.5807 25.146 37.4001 23.3814 43.5237 23.5046C43.6453 29.7006 41.9025 34.5781 38.3068 38.2154Z', eo: true, z: .62 }
];
function sampleEmblem() {
  const S = 10, c = document.createElement('canvas'); c.width = c.height = 52 * S;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  return EMBLEM.map(L => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.fillStyle = '#fff'; ctx.fill(new Path2D(L.d), L.eo ? 'evenodd' : 'nonzero');
    const data = ctx.getImageData(0, 0, c.width, c.height).data, px = [];
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (data[(y * c.width + x) * 4 + 3] > 140) px.push(x, y);
    return px;
  });
}

const UA = [[22.14,48.41],[22.56,49.08],[22.68,49.57],[23.43,50.31],[23.92,50.42],[24.03,50.71],[23.53,51.58],[24.31,51.83],[25.33,51.91],[26.34,51.83],[27.45,51.59],[28.24,51.57],[28.62,51.43],[29.25,51.37],[30.16,51.42],[30.56,51.24],[30.62,51.82],[31.29,52.07],[31.79,52.1],[32.16,52.06],[32.71,52.24],[33.75,52.34],[34.39,51.77],[34.14,51.57],[34.22,51.26],[35.02,51.21],[35.38,50.77],[35.36,50.58],[36.63,50.23],[37.39,50.38],[38.01,49.92],[38.59,49.93],[40.07,49.6],[39.67,48.78],[39.9,48.23],[38.79,47.82],[38.22,47.1],[37.43,47.02],[36.76,46.7],[35.82,46.65],[34.96,46.27],[35.02,45.65],[35.51,45.41],[36.53,45.47],[36.33,45.11],[35.24,44.94],[33.88,44.36],[33.33,44.56],[33.55,45.03],[32.45,45.33],[32.63,45.52],[33.59,45.85],[33.3,46.08],[31.74,46.33],[31.68,46.71],[30.75,46.58],[30.38,46.03],[29.6,45.29],[29.15,45.46],[28.68,45.3],[28.23,45.49],[28.49,45.6],[28.66,45.94],[28.93,46.26],[28.86,46.44],[29.07,46.52],[29.17,46.38],[29.76,46.35],[30.02,46.42],[29.84,46.53],[29.56,46.93],[29.42,47.35],[29.05,47.51],[29.12,47.85],[28.67,48.12],[28.26,48.16],[27.52,48.47],[26.86,48.37],[26.62,48.22],[26.2,48.22],[25.95,47.99],[25.21,47.89],[24.87,47.74],[24.4,47.98],[23.76,47.99],[23.14,48.1],[22.71,47.88],[22.64,48.15],[22.09,48.42]];
const CITIES = [['Київ',30.52,50.45,3],['Львів',24.03,49.84,2],['Одеса',30.73,46.48,2],['Харків',36.23,49.99,2],['Дніпро',35.05,48.46,2],['Запоріжжя',35.14,47.84,1],['Вінниця',28.47,49.23,1],['Рівне',26.25,50.62,1.4],['Івано-Франківськ',24.71,48.92,1],['Ужгород',22.29,48.62,.8],['Полтава',34.55,49.59,1],['Чернігів',31.29,51.5,.8],['Миколаїв',31.99,46.97,1],['Кривий Ріг',33.39,47.91,1],['Житомир',28.66,50.25,1],['Хмельницький',26.98,49.42,1],['Тернопіль',25.59,49.55,1],['Луцьк',25.33,50.75,1],['Черкаси',32.06,49.44,1],['Суми',34.8,50.91,.8],['Чернівці',25.94,48.29,.9],['Кропивницький',32.26,48.51,.8]];
const LABELLED = ['Київ','Львів','Одеса','Харків','Дніпро','Рівне','Вінниця','Запоріжжя'];
const MAP_S = 0.4, LON0 = 31.1, LAT0 = 48.35, KX = Math.cos(48.5 * Math.PI / 180);
const proj = (lon, lat) => [(lon - LON0) * KX * MAP_S, (lat - LAT0) * MAP_S];
const UAP = UA.map(([a, b]) => proj(a, b));
function inPoly(x, y) { let c = false; for (let i = 0, j = UAP.length - 1; i < UAP.length; j = i++) { const [xi, yi] = UAP[i], [xj, yj] = UAP[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

const world = (() => {
  const canvas = $('#gl');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { canvas.remove(); return null; }
  const PR = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(PR);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
  camera.position.z = 8;

  const N = isMobile ? 7000 : 15000;
  const A = new Float32Array(N * 3), B = new Float32Array(N * 3), C = new Float32Array(N * 3);
  const R = new Float32Array(N * 4), HUB = new Float32Array(N), SCR = new Float32Array(N), LAY = new Float32Array(N);

  // A — light dust: the light that escapes the glass. A loose volume, denser toward the centre.
  for (let k = 0; k < N; k++) {
    const rr = Math.pow(Math.random(), .6);
    const th = Math.random() * Math.PI * 2;
    A.set([Math.cos(th) * rr * 6.2 + gauss() * .3, (Math.random() - .5) * 6.4, Math.sin(th) * rr * 3 - .5], k * 3);
    LAY[k] = 5;
  }
  // B — Ukraine
  const totalW = CITIES.reduce((s, c) => s + c[3], 0);
  for (let k = 0; k < N; k++) {
    let x, y, hub = 0;
    if (Math.random() < .3) {
      let r = Math.random() * totalW, c = CITIES[0];
      for (const cc of CITIES) { r -= cc[3]; if (r <= 0) { c = cc; break; } }
      const [cx, cy] = proj(c[1], c[2]); x = cx + gauss() * .05; y = cy + gauss() * .05; hub = 1;
    } else { do { x = (Math.random() - .5) * 7.2; y = (Math.random() - .5) * 3.8; } while (!inPoly(x, y)); }
    B.set([x, y, gauss() * .02 + (hub ? Math.random() * .12 : 0)], k * 3); HUB[k] = hub;
  }
  // C — screen wall
  const COLS = isMobile ? 6 : 12, ROWS = isMobile ? 8 : 6, SW = .46, SH = .26, G = .08;
  const W = COLS * (SW + G) - G, H = ROWS * (SH + G) - G;
  for (let k = 0; k < N; k++) {
    const id = Math.floor(Math.random() * COLS * ROWS), cx = id % COLS, cy = Math.floor(id / COLS);
    let px = Math.random() * SW, py = Math.random() * SH;
    if (Math.random() < .35) { if (Math.random() < .5) py = Math.random() < .5 ? 0 : SH; else px = Math.random() < .5 ? 0 : SW; }
    C.set([cx * (SW + G) + px - W / 2, cy * (SH + G) + py - H / 2, (Math.random() - .5) * .04], k * 3);
    SCR[k] = id / (COLS * ROWS);
    R.set([Math.random(), Math.random(), Math.random(), Math.random()], k * 4);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(A, 3));
  geo.setAttribute('posB', new THREE.BufferAttribute(B, 3));
  geo.setAttribute('posC', new THREE.BufferAttribute(C, 3));
  geo.setAttribute('aRnd', new THREE.BufferAttribute(R, 4));
  geo.setAttribute('aHub', new THREE.BufferAttribute(HUB, 1));
  geo.setAttribute('aScr', new THREE.BufferAttribute(SCR, 1));
  geo.setAttribute('aLayer', new THREE.BufferAttribute(LAY, 1));

  const col = h => new THREE.Color(h);
  const uniforms = {
    uTime: { value: 0 }, uMorph: { value: 0 }, uSpin: { value: 0 }, uAlpha: { value: 0 }, uIntro: { value: 1 },
    uAng: { value: [0, 0, 0, 0, 0] }, uDepth: { value: 1 },
    uSize: { value: (isMobile ? 24 : 26) * PR }, uMouse: { value: new THREE.Vector2(99, 99) },
    uFocus: { value: new THREE.Vector2(0, 0) }, uFocusAmt: { value: 0 },
    uGreen: { value: col('#76C048') }, uIndigo: { value: col('#5D67FB') }, uPink: { value: col('#EE3184') }, uSky: { value: col('#3DBFEF') }, uYellow: { value: col('#F8B618') }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime,uMorph,uSpin,uSize,uFocusAmt,uIntro,uDepth; uniform float uAng[5];
      uniform vec2 uMouse,uFocus; uniform vec3 uGreen,uIndigo,uPink,uSky,uYellow;
      attribute vec3 posB,posC; attribute vec4 aRnd; attribute float aHub,aScr,aLayer;
      varying vec3 vCol; varying float vA;
      mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
      void main(){
        vec3 a=position; bool halo=aLayer>4.5;
        if(halo){ a.xz=rot(uSpin)*a.xz; a.yz=rot(.35)*a.yz; }
        else {
          int li=int(aLayer+.5); float ang=0.;
          if(li==0)ang=uAng[0]; else if(li==1)ang=uAng[1]; else if(li==2)ang=uAng[2]; else if(li==3)ang=uAng[3]; else ang=uAng[4];
          a.xy=rot(ang)*a.xy; a.z*=uDepth;
        }
        float d=aRnd.w*.35;
        float t1=smoothstep(0.,1.,clamp((uMorph-d)/.65,0.,1.));
        float t2=smoothstep(0.,1.,clamp((uMorph-1.-d)/.65,0.,1.));
        vec3 p=mix(a,posB,t1); p=mix(p,posC,t2);
        float tr=sin(t1*3.1416)+sin(t2*3.1416);
        p+=(aRnd.xyz-.5)*tr*1.6;
        p+=(aRnd.xyz-.5)*uIntro*14.;
        p+=vec3(sin(uTime*.6+aRnd.x*6.28),cos(uTime*.5+aRnd.y*6.28),sin(uTime*.4+aRnd.z*6.28))*.02;
        vec4 w=modelMatrix*vec4(p,1.);
        vec2 dm=w.xy-uMouse; float dd=length(dm);
        w.xy+=normalize(dm+1e-4)*(1.-smoothstep(0.,1.1,dd))*.42;
        vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv;

        float sphere=1.-t1, map=t1*(1.-t2), wall=t2;
        float f=uFocusAmt*(1.-smoothstep(.0,.45,distance(posB.xy,uFocus)));
        float tw=.55+.45*sin(uTime*2.+aRnd.x*40.);
        vec3 base=vec3(.85,.87,.9);
        float ph = fract(aRnd.x + uTime*.02 + p.x*.04);
        vec3 film = ph<.2?mix(uGreen,uSky,ph*5.):(ph<.4?mix(uSky,uIndigo,(ph-.2)*5.):(ph<.6?mix(uIndigo,uPink,(ph-.4)*5.):(ph<.8?mix(uPink,uYellow,(ph-.6)*5.):mix(uYellow,uGreen,(ph-.8)*5.))));
        vec3 em = mix(base*.7, film, .55 + .45*step(.8,aRnd.z));
        vec3 c=em*(.75+aRnd.y*.6);
        c=mix(c,mix(base*.6,mix(uGreen,film,.3),aHub)*(aHub>.5?tw*1.3:1.),map);
        c=mix(c,uGreen*1.5,map*f);
        float wave=sin(uTime*1.4-aScr*18.)*.5+.5; float on=step(.72,wave);
        int pi=int(floor(aScr*5.));
        vec3 sc = pi==0?uGreen:(pi==1?uIndigo:(pi==2?uPink:(pi==3?uSky:uYellow)));
        c=mix(c,mix(base*.22,sc,on)*(1.+on),wall);
        vCol=c;
        vA=(sphere>.5?(.45+.75*tw)*(1.-.55*step(.975,aRnd.z)):1.)*(map>.5?(1.-.55*uFocusAmt+f*1.2):1.)*(wall>.5?(.5+.8*on):1.);
        float sz=uSize*(.45+aRnd.y*.8)*(1.+aHub*map*.7+f*1.2)*(sphere>.5?(.8+2.6*step(.975,aRnd.z)):1.);
        gl_PointSize=sz/-mv.z;
      }`,
    fragmentShader: /* glsl */`
      uniform float uAlpha; varying vec3 vCol; varying float vA;
      void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); a*=a;
        gl_FragColor=vec4(vCol,a*vA*uAlpha*.85); }`
  });
  const group = new THREE.Group();
  group.add(new THREE.Points(geo, mat)); scene.add(group);

  // ── hero emblem made of particles (layers spin apart and lock back into the mark)
  const NE = isMobile ? 6500 : 12000, RAD = isMobile ? 1.45 : 1.95, ES = RAD / 26;
  const EP = new Float32Array(NE * 3), ER = new Float32Array(NE * 4), EL = new Float32Array(NE);
  const layers = sampleEmblem();
  const areas = layers.map(px => px.length / 2), total = areas.reduce((a, b) => a + b, 0);
  const NL = Math.floor(NE * .76);
  let ei = 0;
  layers.forEach((px, li) => {
    const n = li === layers.length - 1 ? NL - ei : Math.round(NL * areas[li] / total);
    for (let k = 0; k < n && ei < NL; k++, ei++) {
      const j = Math.floor(Math.random() * areas[li]) * 2;
      EP.set([(px[j] / 10 + Math.random() * .1 - 26) * ES, -(px[j + 1] / 10 + Math.random() * .1 - 26) * ES, EMBLEM[li].z + gauss() * .035], ei * 3); EL[ei] = li;
    }
  });
  for (; ei < NE; ei++) {
    const t = ei * 2.39996323, yy = 1 - ((ei - NL) / (NE - NL - 1)) * 2, rr = Math.sqrt(Math.max(0, 1 - yy * yy)), r = RAD * 1.38;
    EP.set([Math.cos(t) * rr * r, yy * r, Math.sin(t) * rr * r], ei * 3); EL[ei] = 5;
  }
  for (let k = 0; k < NE; k++) ER.set([Math.random(), Math.random(), Math.random(), Math.random()], k * 4);
  const egeo = new THREE.BufferGeometry();
  egeo.setAttribute('position', new THREE.BufferAttribute(EP, 3));
  egeo.setAttribute('aRnd', new THREE.BufferAttribute(ER, 4));
  egeo.setAttribute('aLayer', new THREE.BufferAttribute(EL, 1));
  const eUniforms = {
    uTime: uniforms.uTime, uSpin: uniforms.uSpin, uAng: uniforms.uAng, uDepth: uniforms.uDepth, uIntro: uniforms.uIntro, uSize: uniforms.uSize, uMouse: uniforms.uMouse,
    uGreen: uniforms.uGreen, uIndigo: uniforms.uIndigo, uPink: uniforms.uPink, uSky: uniforms.uSky, uYellow: uniforms.uYellow,
    uAlpha: { value: 0 }, uBurst: { value: 0 }
  };
  const emat = new THREE.ShaderMaterial({
    uniforms: eUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime,uSpin,uSize,uIntro,uDepth,uBurst; uniform float uAng[5];
      uniform vec2 uMouse; uniform vec3 uGreen,uIndigo,uPink,uSky,uYellow;
      attribute vec4 aRnd; attribute float aLayer;
      varying vec3 vCol; varying float vA;
      mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
      void main(){
        vec3 a=position; bool halo=aLayer>4.5;
        if(halo){ a.xz=rot(uSpin)*a.xz; a.yz=rot(.35)*a.yz; }
        else {
          int li=int(aLayer+.5); float ang=0.;
          if(li==0)ang=uAng[0]; else if(li==1)ang=uAng[1]; else if(li==2)ang=uAng[2]; else if(li==3)ang=uAng[3]; else ang=uAng[4];
          a.xy=rot(ang)*a.xy; a.z*=uDepth;
        }
        vec3 p=a + (aRnd.xyz-.5)*(uIntro*14. + uBurst*uBurst*5.5);
        p+=vec3(sin(uTime*.6+aRnd.x*6.28),cos(uTime*.5+aRnd.y*6.28),sin(uTime*.4+aRnd.z*6.28))*.02;
        vec4 w=modelMatrix*vec4(p,1.);
        vec2 dm=w.xy-uMouse; float dd=length(dm);
        w.xy+=normalize(dm+1e-4)*(1.-smoothstep(0.,1.1,dd))*.42;
        vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv;
        vec3 base=vec3(.85,.87,.9);
        vec3 em = halo ? mix(base*.55,uIndigo,.35) : (aLayer<1.5 ? uIndigo : uGreen);
        vec3 acc = aRnd.x<.33?uPink:(aRnd.x<.66?uSky:uYellow);
        em = mix(em, acc, step(.986,aRnd.z) + uBurst*step(.6,aRnd.z));
        vCol = em*(halo?1.:(1.25+aRnd.y*.55));
        vA = halo ? .45 : 1.;
        gl_PointSize = uSize*(.45+aRnd.y*.8)*(halo?.8:1.)/-mv.z;
      }`,
    fragmentShader: /* glsl */`
      uniform float uAlpha; varying vec3 vCol; varying float vA;
      void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d); a*=a;
        gl_FragColor=vec4(vCol,a*vA*uAlpha*.85); }`
  });
  const egroup = new THREE.Group();
  egroup.add(new THREE.Points(egeo, emat)); scene.add(egroup);
  const estate = { x: 0, y: 0, scale: 1, alpha: 0, scroll: 0 };

  const state = { morph: 0, x: 0, y: 0, rx: 0, scale: 1, alpha: 0, labels: 0, tilt: 1 };
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = -(e.clientY / innerHeight * 2 - 1); });
  const halfH = () => Math.tan(THREE.MathUtils.degToRad(20)) * camera.position.z;
  const halfW = () => halfH() * camera.aspect;
  function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
  resize(); addEventListener('resize', resize);

  // Logo "metamorphosis": rings spin apart into an exploded gyroscope, then lock back into the exact mark
  const SPD = [.22, -.62, .36, -1.05, 0], acc = [0, 0, 0, 0, 0];
  const lock = { v: 1 };
  if (hasGSAP && !reduced) {
    gsap.timeline({ repeat: -1, delay: 3.2 })
      .to(lock, { v: 0, duration: 1.4, ease: 'power2.inOut' })
      .to({}, { duration: 4.2 })
      .to(lock, { v: 1, duration: 1.6, ease: 'expo.inOut' })
      .to({}, { duration: 3.2, onStart: () => acc.fill(0) });
  }

  const labelsBox = $('#cityLabels'), legendEl = $('#mapLegend');
  const labelEls = CITIES.filter(c => LABELLED.includes(c[0])).map(c => {
    const s = document.createElement('span'); s.textContent = c[0]; labelsBox.appendChild(s);
    const [x, y] = proj(c[1], c[2]); return { el: s, name: c[0], v: new THREE.Vector3(x, y, 0) };
  });
  const tmp = new THREE.Vector3();

  let spin = 0;
  function frame(t, dt) {
    uniforms.uTime.value = t;
    const sph = 1 - Math.min(state.morph, 1);
    spin += dt * .12 * sph;
    for (let k = 0; k < 4; k++) { if (lock.v < 1) acc[k] += dt * SPD[k]; uniforms.uAng.value[k] = acc[k] * (1 - lock.v); }
    uniforms.uAng.value[4] = Math.sin(t * .9) * .16 * (1 - lock.v);
    uniforms.uDepth.value = 1 + (1 - lock.v) * 2.2;
    uniforms.uSpin.value = spin;
    uniforms.uMorph.value = state.morph;
    uniforms.uAlpha.value = state.alpha;
    mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
    group.position.set(state.x, state.y, 0);
    group.scale.setScalar(state.scale);
    const tl = .1 + .25 * sph * state.tilt;
    group.rotation.x = state.rx + mouse.y * tl + Math.sin(t * .4) * .06 * sph;
    group.rotation.y = mouse.x * (tl + .08) + Math.sin(t * .3) * .14 * sph;
    group.updateMatrixWorld();
    if (COARSE) uniforms.uMouse.value.set(99, 99); else uniforms.uMouse.value.set(mouse.tx * halfW(), mouse.ty * halfH());
    const sp = estate.scroll, ea = estate.alpha * Math.pow(1 - sp, 1.1);
    egroup.visible = ea > .003;
    if (egroup.visible) {
      egroup.position.set(estate.x, estate.y + sp * .6, 0);
      egroup.scale.setScalar(estate.scale * (1 + sp * 1.9));
      // composition: an emblem on the right half turns its face left, toward the headline (never away from it)
      const side = Math.max(-1, Math.min(1, estate.x / (halfW() * .45 || 1)));
      egroup.rotation.x = mouse.y * .3 + Math.sin(t * .4) * .05;
      egroup.rotation.y = -.42 * side + mouse.x * .22 + Math.sin(t * .3) * .08;
      eUniforms.uAlpha.value = ea; eUniforms.uBurst.value = sp;
    }
    renderer.render(scene, camera);
    const on = state.labels > .5 && state.morph > .9 && state.morph < 1.15;
    labelsBox.classList.toggle('is-on', on); legendEl && legendEl.classList.toggle('is-on', on);
    if (on) for (const l of labelEls) {
      tmp.copy(l.v).applyMatrix4(group.matrixWorld).project(camera);
      l.el.style.transform = `translate(${(tmp.x * .5 + .5) * innerWidth}px,${(-tmp.y * .5 + .5) * innerHeight - 6}px)`;
    }
  }
  function setFocus(key) {
    const map = { kyiv: 'Київ', rivne: 'Рівне' }, box = $('#mapFocus');
    labelEls.forEach(l => l.el.classList.toggle('is-focus', l.name === map[key]));
    if (map[key]) {
      const c = CITIES.find(c => c[0] === map[key]); const [x, y] = proj(c[1], c[2]);
      uniforms.uFocus.value.set(x, y);
      hasGSAP ? gsap.to(uniforms.uFocusAmt, { value: 1, duration: .6 }) : (uniforms.uFocusAmt.value = 1);
      box.textContent = 'Фокус: м. ' + map[key];
    } else {
      hasGSAP ? gsap.to(uniforms.uFocusAmt, { value: 0, duration: .6 }) : (uniforms.uFocusAmt.value = 0);
      box.textContent = 'Фокус: вся Україна';
    }
  }
  return { frame, state, estate, halfW, halfH, setFocus, uniforms };
})();

/* ═════════════ 2. split text ═════════════ */
function splitWords(root) {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) return frag.appendChild(document.createTextNode(' '));
        const w = document.createElement('span'); w.className = 'w';
        const s = document.createElement('span'); s.textContent = p; w.appendChild(s); frag.appendChild(w);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1 && !n.classList.contains('line')) {
      const w = document.createElement('span'); w.className = 'w';
      const s = document.createElement('span'); n.replaceWith(w); s.appendChild(n); w.appendChild(s);
    } else if (n.nodeType === 1) walk(n);
  });
  walk(root);
}
$$('[data-split]').forEach(splitWords);
const mani = $('[data-scrub]');
if (mani) {
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) return frag.appendChild(document.createTextNode(' '));
        const s = document.createElement('span'); s.className = 'sw'; s.textContent = p; frag.appendChild(s);
      });
      n.replaceWith(frag);
    } else walk(n);
  });
  walk(mani);
}

/* ═════════════ 3. clocks ═════════════ */
function tickClock() {
  const k = new Date().toLocaleTimeString('uk-UA', { timeZone: 'Europe/Kyiv', hour12: false });
  const c = $('#clock'); if (c) c.textContent = k;
  const t = $('#tvTime'); if (t) t.textContent = k.slice(0, 5);
}
tickClock(); setInterval(tickClock, 1000);

/* ═════════════ 4. LOGO WALLS ═════════════ */
(() => {
  const pad = n => String(n).padStart(2, '0');
  const cell = s => `<div><span class="lgrid__in"><img src="${s}" alt="" loading="lazy"></span></div>`;
  const ag = $('#agencyGrid');
  if (ag) ag.innerHTML = Array.from({ length: 9 }, (_, k) => cell(`assets/agencies/${pad(k + 1)}.webp`)).join('');

  // brands: 9 slots cycle through all 57 logos, one slot at a time
  const bg = $('#brandGrid');
  if (bg) {
    const all = Array.from({ length: 57 }, (_, k) => k + 1).filter(n => n !== 50 && n !== 56).sort(() => Math.random() - .5); // 50, 56: solid white files
    const S = 9, queue = all.slice(S);
    bg.innerHTML = all.slice(0, S).map(n => cell(`assets/clients/${pad(n)}.webp`)).join('');
    const slots = [...bg.children].map((el, k) => ({ el, n: all[k] }));
    let last = -1, visible = false;
    const swap = () => {
      if (!visible || document.hidden) return;
      let i; do i = Math.floor(Math.random() * S); while (i === last); last = i;
      const s = slots[i], box = $('.lgrid__in', s.el), old = $('img', box), n = queue.shift();
      queue.push(s.n); s.n = n;
      const img = new Image(); img.alt = ''; img.src = `assets/clients/${pad(n)}.webp`;
      (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => {
        box.appendChild(img);
        if (!hasGSAP || reduced) { old.remove(); return; }
        gsap.fromTo(img, { yPercent: 70, opacity: 0, filter: 'blur(10px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'expo.out', clearProps: 'all' });
        gsap.to(old, { yPercent: -70, opacity: 0, filter: 'blur(10px)', duration: .7, ease: 'power2.in', onComplete: () => old.remove() });
      });
    };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(bg);
    setInterval(swap, 1700);
    queue.slice(0, 12).forEach(n => { const p = new Image(); p.src = `assets/clients/${pad(n)}.webp`; });
  }

  // grid lines light up around the cursor
  if (!COARSE) $$('.lgrid').forEach(g => {
    g.addEventListener('pointermove', e => {
      const r = g.getBoundingClientRect();
      g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px');
      const c = e.target.closest('.lgrid > div');
      if (c) { const q = c.getBoundingClientRect(); c.style.setProperty('--cx', e.clientX - q.left + 'px'); c.style.setProperty('--cy', e.clientY - q.top + 'px'); }
    });
    g.addEventListener('pointerleave', () => { g.style.setProperty('--mx', '-999px'); g.style.setProperty('--my', '-999px'); });
  });
})();

/* ═════════════ 4b. MANIFESTO PILLARS ═════════════ */
(() => {
  const wrap = $('.pillars'); if (!wrap) return;
  const ps = $$('.pillar', wrap), desk = matchMedia('(min-width: 861px)');
  let cur = 0, seen = false, hoverT;
  const reveal = p => {
    if (!hasGSAP || reduced) return;
    const els = [$('.pillar__t', p), ...$$('.pillar__p, .pillar__chips span', p)];
    gsap.fromTo(els, { y: 28, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, stagger: .07, delay: .35, ease: 'expo.out', overwrite: true, clearProps: 'all' });
  };
  const play = () => { const p = ps[cur]; p.classList.remove('is-play'); void p.offsetWidth; if (seen && desk.matches && !reduced) p.classList.add('is-play'); };
  const go = (i, force) => {
    if (i === cur && !force) return;
    ps.forEach((p, k) => p.classList.toggle('is-on', k === i)); ps[cur].classList.remove('is-play');
    cur = i; play(); if (desk.matches) reveal(ps[i]);
  };
  ps.forEach((p, i) => {
    p.addEventListener('click', () => go(i));
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } });
    p.addEventListener('mouseenter', () => { clearTimeout(hoverT); hoverT = setTimeout(() => desk.matches && go(i), 220); });
    p.addEventListener('mouseleave', () => clearTimeout(hoverT));
    $('.pillar__bar i', p).addEventListener('animationend', () => go((i + 1) % ps.length));
  });
  new IntersectionObserver(es => {
    const vis = es[0].isIntersecting;
    if (vis && !seen) { seen = true; go(0, true); }
    ps[cur].classList.toggle('is-play', vis && desk.matches && !reduced);
  }, { threshold: .45 }).observe(wrap);
})();

/* ═════════════ 5. EYE-TRACKING REEL ═════════════ */
const EYE = [
  ['01', [.422, .033, .997, .547]], ['02', [.13, .007, .473, .496]], ['03', [.421, .015, .903, .529]], ['04', [.664, .062, .952, .558]],
  ['05', [.003, .023, .568, .527]], ['07', [.684, .004, .997, .643]], ['08', [.654, 0, .975, .562]], ['09', [.182, .003, .715, .415]],
  ['11', [.371, .215, .807, .525]], ['12', [.328, .176, .773, .494]], ['14', [.369, 0, .808, .321]], ['18', [.327, .034, .723, .322]]
];
(() => {
  const scr = $('#eyeScreen'); if (!scr) return;
  const img = $('#eyeImg'), lockEl = $('#eyeLock'), scan = $('.eye__scan'), fixT = $('#fixT'), nEl = $('#eyeN'), thumbs = $('#eyeThumbs');
  const cv = $('#heat'), ctx = cv.getContext('2d');
  EYE.forEach(([f], k) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Кадр ' + (k + 1));
    b.style.backgroundImage = `url(assets/eye/${f}.webp)`; b.addEventListener('click', () => { auto = false; show(k); });
    thumbs.appendChild(b);
  });
  EYE.forEach(([f]) => { const p = new Image(); p.src = `assets/eye/${f}.webp`; });
  let cur = -1, auto = true, fix = 0, fixTarget = 7, box = EYE[0][1];
  const gaze = { x: .5, y: .5, tx: .5, ty: .5 }; let user = false, nextJump = 0, visible = false;
  function size() { const r = scr.getBoundingClientRect(); cv.width = r.width; cv.height = r.height; }
  function show(k) {
    if (k === cur) return; cur = k; const [f, b] = EYE[k]; box = b;
    $$('button', thumbs).forEach((t, j) => t.classList.toggle('on', j === k));
    nEl.textContent = String(k + 1).padStart(2, '0');
    lockEl.classList.remove('on'); scr.classList.add('is-swap');
    setTimeout(() => {
      img.onload = () => { scr.style.aspectRatio = img.naturalWidth + '/' + img.naturalHeight; size(); scr.classList.remove('is-swap'); };
      img.src = `assets/eye/${f}.webp`;
      ctx.clearRect(0, 0, cv.width, cv.height);
      scan.classList.remove('go'); void scan.offsetWidth; scan.classList.add('go');
      fix = 0; fixTarget = 4 + Math.random() * 5;
      setTimeout(() => {
        const p = .02;
        Object.assign(lockEl.style, { left: (b[0] - p) * 100 + '%', top: (b[1] - p) * 100 + '%', width: (b[2] - b[0] + p * 2) * 100 + '%', height: (b[3] - b[1] + p * 2) * 100 + '%' });
        lockEl.classList.add('on');
      }, 700);
    }, 350);
  }
  addEventListener('resize', size);
  scr.addEventListener('pointermove', e => { const r = scr.getBoundingClientRect(); gaze.tx = (e.clientX - r.left) / r.width; gaze.ty = (e.clientY - r.top) / r.height; user = true; });
  scr.addEventListener('pointerleave', () => user = false);
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(scr);
  show(0);
  setInterval(() => { if (auto && visible && !document.hidden) show((cur + 1) % EYE.length); }, 4600);
  let last = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!visible) return;
    if (!user && now > nextJump) { gaze.tx = box[0] + (box[2] - box[0]) * (.2 + Math.random() * .6); gaze.ty = box[1] + (box[3] - box[1]) * (.2 + Math.random() * .6); nextJump = now + 260 + Math.random() * 520; }
    const k = user ? .35 : .2; gaze.x += (gaze.tx - gaze.x) * k; gaze.y += (gaze.ty - gaze.y) * k;
    const w = cv.width, h = cv.height;
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.03)'; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const x = gaze.x * w, y = gaze.y * h, r = Math.max(w, h) * (user ? .07 : .045);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(238,49,132,.22)'); g.addColorStop(.4, 'rgba(248,182,24,.12)'); g.addColorStop(.75, 'rgba(118,192,72,.05)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    if (fix < fixTarget) fix = Math.min(fixTarget, fix + dt * 1.8); fixT.textContent = fix.toFixed(1);
  })(last);
})();

/* ═════════════ 5b. SITE-WIDE GAZE HEAT CURSOR (same look as the eye-tracking demo) ═════════════ */
(() => {
  if (reduced || isMobile || !matchMedia('(pointer:fine)').matches) return;
  const cv = document.createElement('canvas'); cv.className = 'heat-cursor'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d'), R = .5; // half-res canvas, upscaled by CSS: soft and cheap
  const size = () => { cv.width = Math.ceil(innerWidth * R); cv.height = Math.ceil(innerHeight * R); };
  size(); addEventListener('resize', size);
  const g = { x: -999, y: -999, tx: -999, ty: -999 }; let idle = 99, on = false, live = false, demo = null;
  addEventListener('pointermove', e => {
    g.tx = e.clientX; g.ty = e.clientY; if (!on) { g.x = g.tx; g.y = g.ty; on = true; }
    demo = demo || $('#eyeScreen'); const r = demo && demo.getBoundingClientRect();
    live = !(r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); // the demo paints its own heat
    idle = 0;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { live = false; });
  // the trail is redrawn from scratch every frame from the last ~1s of points, so it fades to true zero
  // (a translucent "fade" fill never reaches 0 in 8-bit alpha and left a lighter smudge on the background)
  const RAD = 86 * R, spr = document.createElement('canvas'); spr.width = spr.height = Math.ceil(RAD * 2);
  { const s = spr.getContext('2d'), gr = s.createRadialGradient(RAD, RAD, 0, RAD, RAD, RAD);
    gr.addColorStop(0, 'rgba(238,49,132,.26)'); gr.addColorStop(.4, 'rgba(248,182,24,.14)'); gr.addColorStop(.75, 'rgba(118,192,72,.045)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = gr; s.fillRect(0, 0, spr.width, spr.height); }
  const LIFE = 1.1, pts = []; let last = performance.now(), dirty = false;
  (function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .05); last = now; idle += dt;
    if (live) {
      const px = g.x, py = g.y; g.x += (g.tx - g.x) * .3; g.y += (g.ty - g.y) * .3;
      const k = Math.min(1, Math.hypot(g.x - px, g.y - py) / 14); // heat comes from movement: a resting cursor doesn't burn a hole
      if (k >= .04) pts.push({ x: g.x * R, y: g.y * R, k, t: now });
    }
    while (pts.length && now - pts[0].t > LIFE * 1000) pts.shift();
    if (!pts.length && !dirty) return;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of pts) { const a = 1 - (now - p.t) / (LIFE * 1000); ctx.globalAlpha = p.k * .62 * a * a; ctx.drawImage(spr, p.x - RAD, p.y - RAD); }
    ctx.globalAlpha = 1; dirty = pts.length > 0;
  })(last);
})();

/* ═════════════ 6. pDOOH SIMULATOR ═════════════ */
const SIM = [
  { k: 'Час', s: '08–23', i: 'clock', big: '08:00', rule: 'IF час ∈ 08:00–11:00 → кава та кафетерій', msg: 'Доброго ранку! Свіжа кава — вже біля каси.', bg: 'radial-gradient(70% 70% at 85% 15%,rgba(248,182,24,.38),transparent 60%)', d: 'Різний відеоконтент прив\'язаний до часу доби: з 8 до 11 — кафетерій і кава, 12–15 — обіди та власна кулінарія, 16–20 — акції місяця, 20–23 — знижки на товари, що швидко псуються. Можна запрограмувати «щасливі години» магазину.' },
  { k: 'День', s: 'Пн–Нд', i: 'calendar', big: 'ПТ', rule: 'IF день = п\'ятниця → кампанія «П\'ятниця»', msg: 'Сім днів — сім різних кампаній. Автоматично, весь місяць.', bg: 'radial-gradient(70% 70% at 15% 20%,rgba(238,49,132,.34),transparent 60%)', d: 'Контент адаптується під кожен із семи днів тижня: окремі активності для вихідних і буднів або сім різних кампаній, що автоматично транслюються протягом місяця («цифровий понеділок», «п\'ятниця»).' },
  { k: 'Сайт рекламодавця', s: 'web → screen', i: 'web', big: '10 хв', rule: 'IF оновлено розділ сайту → вивести в ефір', msg: 'Покажіть розділ сайту — і він в ефірі всієї мережі екранів.', bg: 'radial-gradient(70% 70% at 80% 80%,rgba(61,191,239,.36),transparent 60%)', d: 'Будь-яка мережа екранів зв\'язується з сайтом рекламодавця. Достатньо вказати розділ сайту й інтервали — і впродовж 10 хвилин він з\'являється на наших відеоекранах. Кейс: «Факти ICTV».' },
  { k: 'Соцмережі', s: '#hashtag', i: 'instagram', big: '#', rule: 'IF новий пост з #хештегом → рамка бренду', msg: 'Фото покупця з хештегом — на всіх екранах в анімованій рамці бренду.', bg: 'radial-gradient(70% 70% at 20% 85%,rgba(238,49,132,.32),transparent 55%),radial-gradient(60% 60% at 85% 15%,rgba(248,182,24,.26),transparent 60%)', d: 'Відеоекрани зв\'язуються з відкритим Instagram-акаунтом через унікальний хештег. Програма сканує соцмережу й виводить фото на всі екрани менш ніж за 10 хвилин. Можлива модерація PR-службою клієнта. Кейс: Effie Ukraine 2019.' },
  { k: 'Затори', s: 'трафік', i: 'traffic', big: '9 балів', rule: 'IF затори ≥ 8 балів → ресторан ТРЦ', msg: '«В Києві зараз затори 9 балів, поспішати нікуди! Наш ресторан чекає тебе на 6 поверсі!»', bg: 'radial-gradient(70% 70% at 80% 20%,rgba(238,49,132,.4),transparent 60%)', d: 'Контент прив\'язується до завантаженості доріг у місті присутності ТРЦ у реальному часі. Програматик також може показати карту Google у режимі «затори» з прив\'язкою до розміщення екрана.' },
  { k: 'Температура', s: '°C', i: 'temp', big: '−10°', rule: 'IF t° ≤ −10 → зимова колекція', msg: '«На вулиці зараз −10! А ціна на наші дублянки впала на 20%!»', bg: 'radial-gradient(70% 70% at 80% 20%,rgba(61,191,239,.42),transparent 60%)', d: 'Зміна відеоконтенту прив\'язується до температури на вулиці: при зниженні до −10 плеєр виводить відео із закликом утеплятися.' },
  { k: 'Погода', s: 'дощ / сонце', i: 'rain', big: '☂', rule: 'IF погода = дощ → вітаміни', msg: '«На вулиці дощ! Зміцни свій імунітет за допомогою наших Вітамінів!»', bg: 'radial-gradient(70% 70% at 50% 0%,rgba(93,103,251,.42),transparent 60%)', d: 'Як тільки онлайн-сервіс погоди в місті присутності ТРЦ фіксує дощ, програмне забезпечення виводить на екрани відповідний рекламний меседж.' },
  { k: 'Зворотний відлік', s: 'до події', i: 'timer', big: '20', rule: 'IF дата ∈ 01.12–31.12 → відлік до Нового року', msg: '«Підготуйся до нового року. Залишилося 20 днів!»', bg: 'radial-gradient(70% 70% at 85% 15%,rgba(118,192,72,.4),transparent 60%)', d: 'Контент змінюється щодня до певної події — акції, свята. Наприклад, з 1 по 31 грудня виходять різні ролики, що показують, скільки днів лишилося до Нового року.' },
  { k: 'Дата', s: 'календар', i: 'date', big: '01.10', rule: 'IF дата = День захисників → привітання', msg: 'Вітання зі спеціальною знижкою для ЗСУ та ветеранів — автоматично в потрібний день.', bg: 'linear-gradient(180deg,rgba(0,87,183,.42),rgba(255,215,0,.22))', d: 'Кампанія прив\'язується до календаря: місяць, день тижня, термін. Клієнт розміщує звичайний проморолик, а у День захисників і захисниць автоматично виходить відеопривітання зі спеціальною знижкою.' }
];
(() => {
  const tabs = $('#simTabs'); if (!tabs) return;
  const big = $('#simBig'), msg = $('#simMsg'), rule = $('#simRule'), desc = $('#simDesc'), ico = $('#simIco'), scr = $('.sim__screen'), scan = $('.sim__scan');
  let cur = -1, auto = true;
  SIM.forEach((s, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false'); b.dataset.cursor = 'Увімкнути';
    b.innerHTML = `<i class="hi">${icon(s.i)}</i><span>${s.k}</span><small>${s.s}</small>`;
    b.addEventListener('click', () => { auto = false; show(k); });
    tabs.appendChild(b);
  });
  function show(k) {
    if (k === cur) return; cur = k; const s = SIM[k];
    $$('button', tabs).forEach((b, j) => b.setAttribute('aria-selected', j === k));
    scr.style.setProperty('--simbg', s.bg);
    scan.classList.remove('go'); void scan.offsetWidth; scan.classList.add('go');
    const swap = () => { big.textContent = s.big; msg.textContent = s.msg; rule.textContent = s.rule; desc.textContent = s.d; ico.innerHTML = icon(s.i); };
    if (hasGSAP && !reduced) gsap.timeline()
      .to([big, msg, ico], { opacity: 0, y: -16, filter: 'blur(8px)', duration: .25, stagger: .04, ease: 'power2.in' })
      .add(swap)
      .fromTo([big, msg, ico], { opacity: 0, y: 24, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .7, stagger: .08, ease: 'expo.out' });
    else swap();
  }
  show(0);
  let inView = false;
  new IntersectionObserver(([e]) => inView = e.isIntersecting, { threshold: .3 }).observe(scr);
  setInterval(() => { if (auto && inView && !document.hidden) show((cur + 1) % SIM.length); }, 4200);
})();

/* ═════════════ 7. Identity Invest logo (inline, static) ═════════════ */
(() => {
  const box = $('#iiLogo'); if (!box) return;
  fetch(box.dataset.src).then(r => r.text()).then(t => {
    box.innerHTML = t;
    const svg = $('svg', box); svg.removeAttribute('width'); svg.removeAttribute('height');
  }).catch(() => {});
})();

/* ═════════════ 8. VIDEO ═════════════ */
let lenisRef = null;
const ytSrc = (id, bg) => bg
  ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1`
  : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
(() => {
  const m = $('#vmodal'), fr = $('#vmodalFrame');
  const ext = $('#vmodalExt');
  const open = id => { m.classList.remove('vmodal--doc'); ext.hidden = true; fr.innerHTML = `<iframe src="${ytSrc(id)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="Відео"></iframe>`; m.hidden = false; lenisRef?.stop(); };
  const openDoc = (id, title) => {
    m.classList.add('vmodal--doc');
    fr.innerHTML = `<div class="vmodal__load mono">Завантажуємо документ…</div><iframe src="https://drive.google.com/file/d/${id}/preview" allow="autoplay; fullscreen" allowfullscreen title="${title || 'Документ'}"></iframe>`;
    ext.href = `https://drive.google.com/file/d/${id}/view`; ext.hidden = false;
    m.hidden = false; lenisRef?.stop();
  };
  const close = () => { m.hidden = true; fr.innerHTML = ''; lenisRef?.start(); };
  document.addEventListener('click', e => {
    const d = e.target.closest('[data-doc]'); if (d) { e.preventDefault(); return openDoc(d.dataset.doc, d.dataset.title); }
    const b = e.target.closest('[data-video]'); if (b) { e.preventDefault(); open(b.dataset.video); }
  });
  $('.vmodal__close', m).addEventListener('click', close);
  m.addEventListener('click', e => { if (e.target === m) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) close(); });
  // looping, muted, button-less eye-tracking films (home + blog)
  $$('.vfilm__yt[data-yt]').forEach(el => new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; el.innerHTML = `<iframe src="${ytSrc(el.dataset.yt, true)}" allow="autoplay; encrypted-media" tabindex="-1" title="Eye-tracking"></iframe>`; const f = el.firstChild; f.addEventListener('load', () => setTimeout(() => f.classList.add('is-on'), 2400)); o.disconnect(); }, { rootMargin: '400px' }).observe(el));
  const cv = $('#cineV');
  if (cv) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    const tall = matchMedia('(max-aspect-ratio: 1/1)').matches;
    cv.classList.toggle('is-tall', tall);
    const id = tall ? cv.dataset.tall : cv.dataset.wide;
    cv.innerHTML = `<iframe src="https://player.vimeo.com/video/${id}?background=1&autoplay=1&loop=1&muted=1&autopause=0&dnt=1" allow="autoplay; fullscreen" tabindex="-1" title="Retail DOOH"></iframe>`;
    const f = cv.firstChild; f.addEventListener('load', () => setTimeout(() => f.classList.add('is-on'), 900));
    o.disconnect();
  }, { rootMargin: '600px' }).observe(cv);
  const rv = $('#reelVideo');
  if (rv) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { rv.innerHTML = `<iframe src="${ytSrc(rv.dataset.yt, true)}" allow="autoplay; encrypted-media" tabindex="-1" title="Шоурил"></iframe>`; const f = rv.firstChild; f.addEventListener('load', () => setTimeout(() => f.classList.add('is-on'), 2600)); o.disconnect(); } }, { rootMargin: '600px' }).observe(rv);
})();

// coverage maps: load the Google My Maps iframe only when the block comes near, swap on tab click
(() => {
  const box = $('#coverMap'); if (!box) return;
  const tabs = $$('.cover__tab'), open = $('#coverOpen');
  // phones: centre on Ukraine instead of the auto-fit that shows half of Europe
  const url = mid => `https://www.google.com/maps/d/embed?mid=${mid}&ehbc=030712` + (innerWidth < 700 ? '&ll=48.8%2C30.2&z=5' : '');
  let live = false;
  const load = mid => {
    if (open) open.href = `https://www.google.com/maps/d/viewer?mid=${mid}`;
    if (!live) return;
    const old = $('iframe', box), f = document.createElement('iframe');
    f.src = url(mid); f.title = 'Карта охоплення'; f.loading = 'lazy'; f.allow = 'fullscreen';
    f.addEventListener('load', () => { f.classList.add('is-on'); if (old) setTimeout(() => old.remove(), 600); });
    box.appendChild(f);
  };
  tabs.forEach(t => t.addEventListener('click', () => {
    if (t.classList.contains('is-on')) return;
    tabs.forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
    load(t.dataset.mid);
  }));
  const curMid = () => ($('.cover__tab.is-on') || box).dataset.mid;
  load(curMid());
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { live = true; load(curMid()); o.disconnect(); } }, { rootMargin: '800px' }).observe(box);
})();

/* ═════════════ 8b. PAGE TRANSITIONS ═════════════ */
const curtain = $('.pt');
const PAGE = document.body.dataset.page || 'home';
const HAS_LOADER = !!$('#loader') && !document.documentElement.classList.contains('no-loader');
try { sessionStorage.rd3 = 1; } catch (e) {}
if (!HAS_LOADER) $('#loader')?.remove();
const ptG = curtain ? curtain.querySelector('.pt__mark') : null;
const lift = () => { if (!curtain) return; if (hasGSAP && !reduced) { gsap.to(ptG, { scale: .85, opacity: 0, duration: .4, ease: 'power2.in' }); gsap.fromTo(curtain, { scaleY: 1, transformOrigin: '50% 0%' }, { scaleY: 0, duration: 1, ease: 'expo.inOut', delay: .3, onComplete: () => curtain.style.visibility = 'hidden' }); } else curtain.style.visibility = 'hidden'; };
if (HAS_LOADER && curtain) curtain.style.visibility = 'hidden';
addEventListener('pageshow', e => { if (e.persisted && curtain) { curtain.style.visibility = 'hidden'; if (hasGSAP) { gsap.set(curtain, { scaleY: 0 }); gsap.set(ptG, { clearProps: 'all' }); } } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
  const h = a.getAttribute('href'); if (!h || h.startsWith('#') || h.startsWith('mailto:') || h.startsWith('tel:') || a.dataset.doc || a.dataset.video) return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin) return;
  if (u.pathname === location.pathname) { if (!u.hash) { e.preventDefault(); lenisRef ? lenisRef.scrollTo(0, { duration: 1.4 }) : scrollTo({ top: 0, behavior: 'smooth' }); } return; }
  e.preventDefault();
  if (!curtain || !hasGSAP || reduced) { location.href = u.href; return; }
  curtain.style.visibility = 'visible';
  gsap.fromTo(curtain, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .7, ease: 'expo.inOut' });
  gsap.fromTo(ptG, { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, delay: .4, ease: 'power3.out', onComplete: () => { location.href = u.href; } });
});

/* ═════════════ 9. INTERACTIONS ═════════════ */
(() => {
  const c = $('.cursor'); if (!c || matchMedia('(pointer:coarse)').matches) return;
  const dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  // stay invisible until the pointer is actually over the page — otherwise the ring parks in the top-left corner
  let seen = false; c.style.opacity = 0; c.style.transition = 'opacity .3s';
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!seen) { seen = true; rx = x; ry = y; c.style.opacity = 1; } dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; });
  (function loop() { rx += (x - rx) * .16; ry += (y - ry) * .16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
  document.addEventListener('pointerover', e => { const t = e.target.closest('[data-cursor]'); if (t) { label.textContent = t.dataset.cursor; c.classList.add('is-hover'); } });
  document.addEventListener('pointerout', e => { const t = e.target.closest('[data-cursor]'); if (t && !t.contains(e.relatedTarget)) c.classList.remove('is-hover'); });
})();
if (hasGSAP && !reduced) $$('.btn').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .3, duration: .4, ease: 'power3.out' }); });
  b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.5)' }));
});
(() => {
  // desktop: a gallery card under the map shows the hovered network; while idle it pages through them on its own
  const list = $('#netList'), gal = $('#netGal'); if (!list || !gal) return;
  const imgs = $$('.net-gal__ph img', gal), cap = $('.net-gal__cap', gal);
  const items = $$('li', list), ticks = $$('.net-gal__ticks i', gal), cnt = $('.net-gal__count em', gal);
  const fine = matchMedia('(pointer:fine)').matches && !isMobile;
  let cur = 0, idx = 0, capT, auto;
  if (fine) items.forEach(li => { const i = new Image(); i.src = `assets/networks/${li.dataset.img}.webp`; });
  const show = k => {
    if (k === idx) return; idx = k; const li = items[k];
    const nxt = imgs[cur ^ 1], old = imgs[cur];
    nxt.classList.remove('is-out', 'is-on'); nxt.src = `assets/networks/${li.dataset.img}.webp`;
    void nxt.offsetWidth; old.classList.remove('is-on'); old.classList.add('is-out'); nxt.classList.add('is-on'); cur ^= 1;
    ticks.forEach((t, j) => t.classList.toggle('is-on', j === k)); cnt.textContent = String(k + 1).padStart(2, '0');
    cap.classList.add('is-swap'); clearTimeout(capT);
    capT = setTimeout(() => {
      $('span', cap).textContent = $('.net__geo', li).textContent;
      $('b', cap).textContent = $('.net__name', li).textContent; cap.classList.remove('is-swap');
    }, 200);
  };
  if (ticks[0]) ticks[0].classList.add('is-on');
  const play = () => { clearInterval(auto); if (!reduced && fine) auto = setInterval(() => show((idx + 1) % items.length), 3800); };
  items.forEach((li, k) => {
    li.addEventListener('pointerenter', () => { world && world.setFocus(li.dataset.focus); if (fine) { clearInterval(auto); show(k); } });
    li.addEventListener('pointerleave', () => world && world.setFocus('ua'));
  });
  list.addEventListener('pointerleave', play);
  if (fine) new IntersectionObserver(([e]) => e.isIntersecting ? play() : clearInterval(auto)).observe(list);
})();
$$('.teaser, .tri, .fpost').forEach(t => t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(); t.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%'); t.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%'); }));
(() => {
  const b = $('.nav__burger'), m = $('#menu');
  b.addEventListener('click', () => { const o = m.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); });
  $$('a', m).forEach(a => a.addEventListener('click', () => { m.classList.remove('is-open'); b.setAttribute('aria-expanded', false); }));
})();
(() => {
  const f = $('#form'); if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault(); let ok = true;
    ['name', 'phone'].forEach(n => { const i = f.elements[n]; const bad = !i.value.trim() || (n === 'phone' && i.value.replace(/\D/g, '').length < 9); i.parentElement.classList.toggle('err', bad); if (bad) ok = false; });
    if (!ok) return;
    f.classList.add('is-sent'); f.reset();
    if (hasGSAP) gsap.from('.form__ok', { y: 20, opacity: 0, duration: .6, ease: 'expo.out' });
  });
})();

const greeting = () => { const h = new Date().getHours(); return h >= 5 && h < 11 ? 'Добрий ранок!' : h >= 11 && h < 18 ? 'Добрий день!' : h >= 18 && h < 23 ? 'Добрий вечір!' : 'Доброї ночі!'; };
$$('.person').forEach(p => {
  const ph = $('.person__ph', p), say = $('.person__say', p);
  if (!say) return;
  say.textContent = greeting();
  const G = hasGSAP && !reduced;
  let qx, qy, qr;
  if (G) {
    gsap.set(say, { opacity: 0, scale: .6, y: 10 });
    qx = gsap.quickTo(say, 'x', { duration: .9, ease: 'elastic.out(1,.55)' });
    qr = gsap.quickTo(say, 'rotation', { duration: .9, ease: 'elastic.out(1,.5)' });
  }
  ph.addEventListener('pointerenter', () => {
    say.textContent = greeting();
    if (G) gsap.to(say, { opacity: 1, scale: 1, y: 0, duration: .6, ease: 'back.out(2.2)', overwrite: 'auto' });
    else say.style.opacity = 1;
  });
  ph.addEventListener('pointermove', e => {
    const r = ph.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    if (G) { qx(dx * 18); qr(dx * 7); }
    ph.style.setProperty('--ax', dx * 40 + 'px'); ph.style.setProperty('--ay', dy * 40 + 'px');
  });
  ph.addEventListener('pointerleave', () => {
    if (G) { gsap.to(say, { opacity: 0, scale: .7, y: 8, duration: .3, ease: 'power2.in', overwrite: 'auto' }); qx(0); qr(0); }
    else say.style.opacity = 0;
    ph.style.setProperty('--ax', '0px'); ph.style.setProperty('--ay', '0px');
  });
});

/* ═════════════ 1c. «ЕФІР» HERO MARK ═════════════ */
const touch = hasGSAP && $('#touchGl') ? initHands({ canvas: $('#touchGl'), hero: $('.hero'), play: $('#touchPlay'), real: $('#touchReal'), gsap: window.gsap, reduced, mobile: isMobile }) : null;
window.__touch = touch;

/* ═════════════ 10. SCROLL CHOREOGRAPHY ═════════════ */
const fmt = v => v >= 1000 ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : String(v);
function startFallback() {
  $('#loader')?.remove(); document.body.classList.remove('is-loading');
  $$('.reveal-fade').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; });
  $$('.sw').forEach(e => e.style.opacity = 1);
  $$('.ring,.bars,.person').forEach(e => e.classList.add('is-in'));
  $$('[data-count]').forEach(e => e.textContent = fmt(+e.dataset.count));
  $$('.chart__bars > div').forEach(d => d.style.setProperty('--h', d.style.getPropertyValue('--v')));
  $$('.rcell').forEach(e => e.classList.add('is-in'));
  if (curtain) curtain.style.visibility = 'hidden';
  touch?.show();
  if (world) { world.state.alpha = .4; world.uniforms.uIntro.value = 0; Object.assign(world.estate, { alpha: 0, x: isMobile ? 0 : world.halfW() * .45, y: isMobile ? .95 : .3 }); const t0 = performance.now(); (function l(n) { world.frame((n - t0) / 1000, 1 / 60); requestAnimationFrame(l); })(t0); }
}

if (!hasGSAP || reduced) startFallback();
else {
  gsap.registerPlugin(ScrollTrigger);
  // phones: the address bar showing/hiding must not re-measure every trigger (it made sections jump mid-scroll)
  ScrollTrigger.config({ ignoreMobileResize: true });
  let lenis = null;
  if (window.Lenis && !isMobile) {
    lenis = new Lenis({ lerp: .085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); lenisRef = lenis;
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const t = id === '#top' ? 0 : $(id); if (t === null) return;
    e.preventDefault(); lenis ? lenis.scrollTo(t, { duration: 1.6 }) : (t === 0 ? scrollTo({ top: 0, behavior: 'smooth' }) : t.scrollIntoView({ behavior: 'smooth' }));
  }));
  if (world) { let last = 0; gsap.ticker.add(t => { const dt = Math.min(t - last, .05); last = t; world.frame(t, dt); }); }

  const cnt = { v: 0 }, cEl = $('#loaderCount'), bar = $('#loaderBar');
  let introDone = false, stageResolver = null;
  const applyStage = fn => { if (!world) return; const v = fn(); world.state.labels = v.labels || 0; delete v.labels; gsap.to(world.state, { ...v, duration: 1.8, ease: 'power3.inOut', overwrite: 'auto' }); };
  if (HAS_LOADER) gsap.to('.loader__logo', { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.2, ease: 'expo.out', delay: .1 });
  const intro = () => {
    if (introDone) return; introDone = true;
    const tl = gsap.timeline({ onComplete: () => { $('#loader')?.remove(); document.body.classList.remove('is-loading'); lenis?.start(); ScrollTrigger.refresh(); const f = stageResolver && stageResolver(); if (f && scrollY > 50) applyStage(f); } });
    const lg = $('.loader__logo');
    tl.to(lg, { scale: 1.15, opacity: 0, filter: 'blur(12px)', duration: .6, ease: 'power2.in' })
      .to('#loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=.2');
    tl
      .from('.hero__title .w>span', { yPercent: 115, rotate: 4, duration: 1.3, stagger: .07, ease: 'expo.out' }, '-=.45')
      .to('.hero .reveal-fade', { opacity: 1, y: 0, duration: 1, stagger: .1, ease: 'expo.out' }, '-=1')
      .from('.nav > *', { y: -30, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out', clearProps: 'transform,opacity' }, '<');
    if (touch) tl.add(() => touch.play(), .7);
    if (world) {
      Object.assign(world.estate, { x: isMobile ? 0 : world.halfW() * .45, y: isMobile ? .95 : .3, scale: .55 });
      tl.to(world.estate, { alpha: 0, scale: 1, duration: 2.6, ease: 'expo.out' }, .55)
        .to(world.state, { alpha: .4, duration: 2.6, ease: 'power2.out' }, .9)
        .to(world.uniforms.uIntro, { value: 0, duration: 2.8, ease: 'expo.out' }, .55);
    }
  };
  const pageIntro = () => {
    if (introDone) return; introDone = true;
    $('#loader')?.remove(); document.body.classList.remove('is-loading'); lenis?.start();
    lift();
    const tl = gsap.timeline({ delay: .35, onComplete: () => { ScrollTrigger.refresh(); const f = stageResolver && stageResolver(); if (f) applyStage(f); } });
    if ($('.hero__title')) {
      tl.from('.hero__title .w>span', { yPercent: 115, rotate: 4, duration: 1.3, stagger: .07, ease: 'expo.out' })
        .to('.hero .reveal-fade', { opacity: 1, y: 0, duration: 1, stagger: .1, ease: 'expo.out' }, '-=1');
      if (touch) tl.add(() => touch.play(), .2);
    }
    if ($('.phero')) {
      tl.from('.phero__title .w>span', { yPercent: 115, rotate: 4, duration: 1.3, stagger: .07, ease: 'expo.out' })
        .from('.phero__meta, .phero__row > *, .phero__scroll', { y: 30, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', clearProps: 'transform,opacity' }, '-=1.05')
        .from('.phero__ill', { y: 80, opacity: 0, scale: .92, filter: 'blur(14px)', duration: 1.8, ease: 'expo.out', clearProps: 'filter' }, '-=1.3');
    }
    tl.from('.nav > *', { y: -30, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out', clearProps: 'transform,opacity' }, 0);
    if (world) {
      world.uniforms.uIntro.value = 0;
      Object.assign(world.estate, { alpha: 0, x: isMobile ? 0 : world.halfW() * .45, y: isMobile ? .95 : .3, scale: 1 });
      if (!$('.hero__title')) world.state.alpha = 0;
      tl.to(world.state, { alpha: .35, duration: 2.2, ease: 'power2.out' }, 0);
    }
  };
  if (HAS_LOADER) {
    gsap.to(cnt, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => { cEl.textContent = String(Math.round(cnt.v)).padStart(3, '0'); bar.style.transform = `scaleX(${cnt.v / 100})`; }, onComplete: intro });
    setTimeout(intro, 4800);
  } else pageIntro();

  gsap.to('#progressBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 0, end: 'max', scrub: .3 } });
  $$('[data-split]').forEach(h => {
    if (h.closest('.hero') || h.closest('.phero')) return;
    gsap.from($$('.w>span', h), { yPercent: 115, rotate: 3, duration: 1.2, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  if (mani) gsap.to($$('.sw', mani), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: mani, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  // cards that hold count-ups, rings or bars stay put: their numbers/bars are the animation, a rising card on top made it jump
  const COUNTED = '[data-count], .ring, .chart, .bars, [data-bar]';
  // reveal: the hidden state is set up front (a card no longer shows, vanishes and pops back in); on phones a short, soft rise
  const batch = (sel, opts = {}) => {
    const els = $$(sel).filter(el => !el.querySelector(COUNTED)); if (!els.length) return;
    const o = isMobile ? { y: 22, scale: 1, duration: 1.1, stagger: .07, ease: 'power2.out' } : { y: 70, scale: .97, duration: 1.5, stagger: .18, ease: 'power3.out', ...opts };
    gsap.set(els, { y: o.y, scale: o.scale, opacity: 0 });
    ScrollTrigger.batch(els, { start: isMobile ? 'top 95%' : 'top 85%', once: true, interval: .15, onEnter: b => gsap.to(b, { y: 0, scale: 1, opacity: 1, duration: o.duration, stagger: o.stagger, ease: o.ease, overwrite: true, clearProps: 'transform,opacity' }) });
  };
  batch('.cell'); batch('.tri, .tri__op', { y: 80, stagger: .2 }); batch('.teaser', { y: 80, stagger: .14 }); batch('.rcell', { y: 40, stagger: .12 }); batch('.acell', { stagger: .2 }); batch('.cgroup'); batch('.fpost', { y: 80 }); batch('.chap__text > *', { y: 40 }); batch('.partner__text > *, .pdf, .thanks > *', { y: 40 }); batch('.why .wcard', { y: 60 });
  batch('.pillar', { y: 80, stagger: .18 }); batch('.story'); batch('.fcard, .formula__op'); batch('.home__benefits li'); batch('.ccard');
  // team: people step in one by one — photo blooms out of a blur, then name and role
  $$('.team__grid').forEach(grid => {
    const ps = $$('.person', grid);
    ps.forEach(p => { gsap.set($('.person__ph', p), { scale: .6, opacity: 0, filter: 'blur(14px)' }); gsap.set($$('h3, p', p), { y: 24, opacity: 0 }); });
    ScrollTrigger.create({ trigger: grid, start: 'top 72%', once: true, onEnter: () => ps.forEach((p, k) => {
      const d = k * .55;
      gsap.to($('.person__ph', p), { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.4, delay: d, ease: 'power3.out', clearProps: 'transform,filter,opacity' });
      gsap.to($$('h3, p', p), { y: 0, opacity: 1, duration: 1, delay: d + .35, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity' });
      setTimeout(() => p.classList.add('is-in'), (d + .4) * 1000);
    }) });
  }); batch('.posts li'); batch('.net li', { y: 30 }); batch('.tags span', { y: 20, stagger: .025 }); batch('.eye__kpis > div'); batch('.group__list li'); batch('.lgrid > div', { y: 24, stagger: .05 });
  gsap.from('.eye__screen', { clipPath: 'inset(18% 18% 18% 18% round 20px)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.eye__grid', start: 'top 75%' } });
  gsap.from('.tv__screen', { rotateY: -35, rotateX: 12, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.tv', start: 'top 80%' } });
  gsap.from('.sim__screen', { clipPath: 'inset(0 0 100% 0 round 22px)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: '.sim', start: 'top 75%' } });
  // illustrations: rise out of a blur once, then drift with scroll (same on every page)
  $$('.chap__ill').forEach(el => {
    gsap.from(el, { y: 60, opacity: 0, scale: .9, filter: 'blur(12px)', duration: 1.6, ease: 'expo.out', clearProps: 'filter', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('.chap__ill, .phero__ill').forEach(box => gsap.to(box, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: .6 } }));
  $$('.chap__ill img, .phero__ill img').forEach(el => el.classList.add('ill-float'));
  // ONE count-up system: every scale/ring/bar grows from 0 together with its number; replays when you scroll back down to it
  const grow = (trigger, n, set, { dur = 2.4, stagger = .1, start = 'top 72%', ease = 'power2.inOut' } = {}) => {
    const o = Array.from({ length: n }, () => ({ p: 0 })); let tw = [];
    const reset = () => { tw.forEach(t => t.kill()); tw = []; o.forEach((x, i) => { x.p = 0; set(i, 0); }); };
    reset();
    ScrollTrigger.create({ trigger, start, onEnter: () => { reset(); tw = o.map((x, i) => gsap.to(x, { p: 1, duration: dur, delay: i * stagger, ease, onUpdate: () => set(i, x.p) })); }, onLeaveBack: reset });
  };
  const cntTo = (el, p) => { el.textContent = fmt(Math.round(+el.dataset.count * p)); };
  const ringSet = ring => { const arc = $('.ring__v', ring), P = parseFloat(getComputedStyle(ring).getPropertyValue('--p')) || 0; if (arc) arc.style.transition = 'none'; return p => { if (arc) arc.style.strokeDashoffset = 326.7 * (1 - P / 100 * p); }; };
  // offline-retail chart: columns rise from the floor one after another, % count with them
  $$('.chart').forEach(ch => {
    const cols = $$('.chart__bars > div', ch).map(d => ({ d, b: $('b', d), v: parseFloat(d.style.getPropertyValue('--v')) || 0 }));
    ch.classList.add('is-in');
    grow(ch, cols.length, (i, p) => { const c = cols[i]; c.d.style.setProperty('--h', c.v * p); c.b.textContent = Math.round(c.v * p) + '%'; }, { stagger: .14, start: 'top 75%' });
  });
  ScrollTrigger.batch('.rcell', { start: 'top 85%', once: true, onEnter: els => els.forEach((el, k) => setTimeout(() => el.classList.add('is-in'), 300 + k * 90)) });
  gsap.from('.foot__logo img', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });
  // footer peace hand: hidden until the very end of the page, then pops up to catch the eye (hides again on the way up)
  if ($('.foot__peace img')) {
    gsap.set('.foot__peace img', { yPercent: 110 });
    ScrollTrigger.create({ trigger: '.foot', start: 'bottom bottom+=8', end: 'max',
      onEnter: () => gsap.to('.foot__peace img', { yPercent: 0, duration: 1.1, ease: 'back.out(1.6)', overwrite: true }),
      onLeaveBack: () => gsap.to('.foot__peace img', { yPercent: 110, duration: .5, ease: 'power2.in', overwrite: true }) });
  }
  // «Правильна аудиторія»: rings fill and their % count up, one after another
  $$('.aud4').forEach(a => {
    const cells = $$('.acell', a).map(c => ({ ring: ringSet($('.ring', c)), nums: $$('[data-count]', c) }));
    grow(a, cells.length, (i, p) => { cells[i].ring(p); cells[i].nums.forEach(n => cntTo(n, p)); }, { stagger: .18 });
  });
  // «Автовласники та увага»: each card's number rises out of a blur and counts, its ring fills in step
  $$('#numbers .cell').forEach((cell, k) => {
    const nums = $$('[data-count]', cell), r = $('.ring', cell), rs = r ? ringSet(r) : null, big = $('.big', cell), d = (k % 3) * .12;
    grow(cell, 1, (i, p) => { nums.forEach(n => cntTo(n, p)); rs && rs(p); }, { start: 'top 80%' });
    if (big) ScrollTrigger.create({ trigger: cell, start: 'top 80%', once: true, onEnter: () => gsap.from(big, { yPercent: 35, opacity: 0, filter: 'blur(10px)', duration: 1.1, delay: d, ease: 'expo.out', clearProps: 'all' }) });
  });
  // «Охоплення щодня»: long, soft count — numbers glide in and settle slowly, one cell after another
  $$('#reach .reach__grid').forEach(g => {
    const els = $$('[data-count]', g);
    grow(g, els.length, (i, p) => cntTo(els[i], p), { dur: 3.4, stagger: .14, start: 'top 78%', ease: 'power4.out' });
  });
  $$('[data-count]').filter(el => !el.closest('#numbers, .aud4, #reach')).forEach(el => grow(el, 1, (i, p) => cntTo(el, p), { start: 'top 90%', dur: 2.2 }));
  $$('.ring').filter(el => !el.closest('#numbers, .aud4')).forEach(el => { const s = ringSet(el); grow(el, 1, (i, p) => s(p), { start: 'top 85%' }); });
  // survey bars: each bar grows from 0 while its percentage counts up with it
  $$('.bars').forEach(list => {
    const rows = $$('li', list).map(li => ({ li, b: $('b', li), v: parseFloat(getComputedStyle(li).getPropertyValue('--v')) || 0 }));
    list.classList.add('is-in');
    grow(list, rows.length, (i, p) => { const r = rows[i]; r.li.style.setProperty('--p', r.v * p); r.b.textContent = Math.round(r.v * p) + '%'; }, { stagger: .1, start: 'top 80%', dur: 2 });
  });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    if ($('#reelFrame')) gsap.fromTo('#reelFrame', { clipPath: 'inset(16% 20% 16% 20% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.reel', pin: '.reel__pin', start: 'top top', end: '+=110%', scrub: .6 } });
    if ($('.cine')) gsap.from('.cine__ui > :not(.h2)', { y: 40, opacity: 0, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.cine__ui', start: 'top 85%' } });
    if ($('.vfilm')) $$('.vfilm').forEach(v => gsap.from(v, { y: 60, opacity: 0, filter: 'blur(12px)', duration: 1.4, ease: 'expo.out', clearProps: 'filter', scrollTrigger: { trigger: v, start: 'top 88%' } }));
    if ($('.reel')) gsap.from('.reel__ui > *', { y: 40, opacity: 0, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.reel', start: 'top top', end: '+=90%', scrub: .6 } });
    const track = $('#whyTrack'), idx = $('#whyIdx'); if (!track) return;
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.why', pin: '.why__pin', start: 'top top', end: () => '+=' + dist(), scrub: .35, invalidateOnRefresh: true, onUpdate: s => { const t = String(Math.min(8, Math.floor(s.progress * 8.4) + 1)).padStart(2, '0'); if (idx.textContent !== t) idx.textContent = t; } } });
  });
  mm.add('(max-width: 860px)', () => batch('.wcard'));
  $$('.kinetic__row').forEach(r => {
    const d = +r.dataset.dir;
    gsap.fromTo(r, { xPercent: d < 0 ? 0 : -30 }, { xPercent: d < 0 ? -30 : 0, ease: 'none', scrollTrigger: { trigger: '.kinetic', start: 'top bottom', end: 'bottom top', scrub: .5 } });
  });
;

  if (touch) touch.bindScroll(ScrollTrigger);
  if (world) {
    ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom 15%', scrub: .5, onUpdate: st => { world.estate.scroll = st.progress; } });
  }
  if (world) {
    const hw = () => world.halfW();
    const S = o => () => ({ morph: 0, x: 0, y: 0, rx: 0, scale: 1, alpha: 1, labels: 0, tilt: 1, ...o });
    const mapStage = () => ({ morph: 1, x: isMobile ? 0 : -hw() * .52, y: isMobile ? .2 : world.halfH() * .36, rx: -.38, scale: isMobile ? .62 : Math.min(.72, hw() * .135), alpha: 1, labels: 1, tilt: 0 });
    const stages = [
      ['.hero', S({ alpha: .4 })],
      ['.phero', S({ alpha: .3, scale: 1.05 })],
      ['#about', S({ alpha: .32 })],
      ['#reach', S({ alpha: .3, scale: 1.1 })],
      ['#triad', S({ alpha: .22, scale: .95 })],
      ['#ch-location', S({ alpha: .2 })],
      ['#ch-audience', S({ alpha: .28, scale: 1.1 })],
      ['#ch-message', S({ alpha: .22, scale: .9 })],
      ['#offline', S({ alpha: .2 })],
      ['#sections', S({ alpha: .18 })],
      ['#cine', S({ alpha: .2, scale: 1.05 })],
      ['.thanks', S({ alpha: .4, scale: 1.15 })],
      ['.partner', S({ alpha: .25 })],
      ['.charity2', S({ alpha: .3, scale: .9 })],
      ['#reel', S({ alpha: 0 })],
      ['#numbers', S({ alpha: .35, scale: 1.1 })],
      ['#why', S({ alpha: .45, scale: .9 })],
      ['#research', S({ alpha: .18 })],
      ['.networks', S({ alpha: .18 })], // heading still on screen: keep the map out of its way
      ['#mapStage', S({ alpha: .15 })],
      ['.networks__list', S({ alpha: .15 })],
      ['#coverage', S({ alpha: .15 })],
      ['#home-media', S({ alpha: .3, scale: 1.15 })],
      ['#pdooh', S({ alpha: .3, scale: 1.1 })], // no morph: going 0→2 passed through the Ukraine map (morph 1)
      ['#clients', S({ alpha: .25 })],
      ['#charity', S({ alpha: .35, scale: .9 })],
      ['#team', S({ alpha: .22 })],
      ['#group', S({ alpha: .35, scale: 1.1 })],
      ['#blog', S({ alpha: .2 })],
      ['#contact', S({ alpha: .3 })],
      ['.foot', S({ alpha: .35 })]
    ];
    stageResolver = () => {
      let found = null;
      stages.forEach(([sel, fn]) => { const r = $(sel)?.getBoundingClientRect(); const top = sel === '#mapStage' ? (isMobile ? .25 : .22) : sel === '.networks__list' && !isMobile ? .22 : .55; if (r && r.top < innerHeight * top && r.bottom > innerHeight * .45) found = fn; });
      return found;
    };
    let curStage = null;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => { if (!introDone) return; const f = stageResolver(); if (f && f !== curStage) { curStage = f; applyStage(f); } } });
  }
}

// «Нагору» is pointless on the first screen: show it only once the hero has scrolled away
(() => { const b = document.querySelector('.totop'); if (!b) return;
  const f = () => b.classList.toggle('is-hidden', scrollY < innerHeight * .8); f();
  addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); })();
