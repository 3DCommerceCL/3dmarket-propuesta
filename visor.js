// Visor 3D de la propuesta: una cama de impresión donde cada pieza se imprime capa por capa
// y después se gira con el dedo. La grilla de la cama siempre mide 1 cm, así se entiende el tamaño.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const lim = (x, a, b) => Math.min(b, Math.max(a, x)), suave = x => x * x * (3 - 2 * x);

/* ---------- Plástico con capas, corte de impresión y luz por dentro ---------- */
function plastico(color, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rug ?? .56, metalness: 0, side: THREE.DoubleSide, map: o.map ?? null });
  const u = m.userData.u = { uCorte: { value: 1e3 }, uCal: { value: 0 }, uLuz: { value: 0 }, uCen: { value: o.centro ?? .1 }, uAlto: { value: o.alto ?? .2 }, uPaso: { value: o.paso ?? .0011 }, uLin: { value: o.lineas ?? .5 }, uSol: { value: o.solido ? 1 : 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvM=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vM;uniform float uCorte,uCal,uLuz,uCen,uAlto,uPaso,uLin,uSol;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vM.y>uCorte)discard;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float paso=fwidth(vM.y)/uPaso;float f=uLin*(1.-smoothstep(.22,.8,paso));
        normal=normalize(normal+(viewMatrix*vec4(0.,cos(vM.y/uPaso*6.28318)*f*.5,0.,0.)).xyz);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {float fr=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        float h=1.-smoothstep(uAlto*.12,uAlto*.62,abs(vM.y-uCen));
        diffuseColor.rgb*=1.-.72*min(uLuz,1.);
        totalEmissiveRadiance+=mix(vec3(1.,.33,.06),vec3(1.,.83,.5),smoothstep(.12,.95,fr))*uLuz*(.3+.78*pow(fr,1.25))*(.62+.62*h);
        float b=1.-smoothstep(0.,uAlto*.02,uCorte-vM.y);totalEmissiveRadiance+=vec3(1.,.27,.05)*b*uCal*1.4;}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        if(uSol>.5&&!gl_FrontFacing&&uCorte<900.){vec3 d=normalize(vM-cameraPosition);vec3 q=cameraPosition+d*((uCorte-cameraPosition.y)/d.y);
        float c=uAlto*.075;float a=abs(fract((q.x+q.z)/c)-.5),e=abs(fract((q.x-q.z)/c)-.5);
        gl_FragColor=vec4(mix(diffuse*.38,vec3(1.,.42,.12),1.-smoothstep(.05,.1,min(a,e))),1.);}`);
  };
  return m;
}

/* ---------- Piezas dibujadas con fórmulas (las lámparas y la luna de Raviolini) ---------- */
// punto(t, ang) devuelve [radio, altura] y se gira alrededor del eje
function torno(punto, filas, lados) {
  const pos = [], idx = [];
  for (let i = 0; i <= filas; i++) for (let j = 0; j <= lados; j++) {
    const g = j / lados * TAU, [r, y, dg = 0] = punto(i / filas, g);
    pos.push(Math.cos(g + dg) * r, y, Math.sin(g + dg) * r);
  }
  const w = lados + 1;
  for (let i = 0; i < filas; i++) for (let j = 0; j < lados; j++) { const a = i * w + j; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // la costura: mismas normales en la primera y la última columna
  const n = g.attributes.normal;
  for (let i = 0; i <= filas; i++) { const a = i * w, b = a + lados, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
const pot = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);
// superelipse: e chico = más cuadrado
const superel = (t, R, H, e, y0 = 0) => { const f = -Math.PI / 2 + t * Math.PI; return [R * pot(Math.cos(f), e), y0 + H / 2 + H / 2 * pot(Math.sin(f), e)]; };
const gajo = (g, n, hondo) => { const a = ((g / TAU * n) % 1) * 2 - 1; return 1 - hondo + hondo * Math.sqrt(1 - (a * .985) ** 2); };

const FORMAS = {
  airform: { luz: [.135, 1], partes: c => [
    { g: torno(t => superel(t, .059, .062, .72), 40, 72), color: c },
    { g: torno((t, g) => { const [r, y] = superel(t, .078, .163, .56, .052); const k = gajo(g, 8, .4), q = (1 - k) * (r / .078); return [r * k, y + (t > .5 ? -1 : .5) * (.03 * Math.exp(-((r / .034) ** 2)) + .02 * q * Math.abs(t * 2 - 1))]; }, 130, 320), color: '#f7f1ea', luz: 1 },
  ], radio: (g, y) => y < .055 ? .05 : .076 * gajo(g, 8, .4) },
  elumara: { luz: [.13, 1], partes: c => [
    { g: torno(t => superel(t, .062, .07, .8), 40, 72), color: c, mota: 1 },
    { g: torno((t, g) => { const f = -1.02 + t * 1.92; const r = .091 * Math.cos(f) ** .8; return [r * (1 + .017 * Math.sin(g * 74 + t * 26)), .136 + .076 * Math.sin(f)]; }, 90, 592), color: '#e2ddc0', luz: 1 },
  ], radio: (g, y) => y < .07 ? .055 : .085 },
  mush: { luz: [.17, 1], partes: c => { const pl = (g, n, h) => 1 - h + h * Math.abs(Math.sin(g * n / 2)) ** .8; return [
    { g: torno((t, g) => [.062 * pl(g, 44, .06), t * .125], 30, 352), color: c, luz: .5 },
    { g: torno((t, g) => { const y = .1 + t * .15; const r = t < .93 ? .1 : .1 * Math.sqrt(1 - ((t - .93) / .07) ** 2 * .55); return [r * pl(g, 66, .055), y]; }, 60, 528), color: c, luz: 1 },
    { g: torno((t, g) => [.0745 * (1 - t) * pl(g, 66, .05) / .95, .25 + .002 * t], 6, 264), color: c, luz: 1 }]; }, radio: (g, y) => y < .1 ? .06 : .1 },
  lantern: { luz: [.085, 1.25], partes: c => [
    { g: new THREE.CylinderGeometry(.052, .056, .014, 64).translate(0, .007, 0), color: c },
    { g: torno((t, g) => { const [r, y] = superel(.06 + t * .88, .1, .148, .62, .008); return [r * (1 + .011 * Math.abs(Math.sin(t * Math.PI * 24)) - .006 * Math.exp(-((((g / TAU * 8) % 1 - .5) * 16) ** 2))), y]; }, 260, 160), color: '#fbf4ea', luz: 1 },
    { g: new THREE.TorusGeometry(.047, .0045, 10, 64).rotateX(Math.PI / 2).translate(0, .155, 0), color: c }], radio: () => .095 },
  luna: { partes: c => {
    const N = 120, M = 28, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const s = i / N, a = 1.32 + s * 4.55, gr = .034 * Math.sin(Math.PI * lim(s * 1.0, .004, .996)) ** .85, R = .088;
      for (let j = 0; j <= M; j++) { const b = j / M * TAU, r = R - gr * .55 + gr * Math.cos(b); pos.push(Math.cos(a) * r, Math.max(.0015, Math.sin(a) * r + .1045), gr * .95 * Math.sin(b)); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; idx.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const hojas = []; for (let i = 0; i < 34; i++) { const a = i * 2.4, k = Math.sqrt(i / 34); const h = new THREE.SphereGeometry(1, 10, 8).scale(.0052, .015 - .005 * k, .0024).translate(0, .012, 0).rotateX(-.15 - k * 1.05).rotateY(a).translate(Math.cos(a) * k * .006 + .012, .062, -Math.sin(a) * k * .006); hojas.push({ g: h, color: i % 3 ? '#6f9a45' : '#8db75c', planta: 1 }); }
    return [{ g, color: c }, { g: torno(t => t < .5 ? [.034 * Math.sin(t * 2 * 1.45), .034 + .026 * (1 - Math.cos(t * 2 * 1.45)) / .88] : [.034 * (1 - (t - .5) * .16), .0635 - (t - .5) * .012], 24, 48).translate(.012, 0, 0), color: c }, { g: new THREE.CircleGeometry(.0305, 32).rotateX(-Math.PI / 2).translate(.012, .0585, 0), color: '#3b2a20', planta: 1 }, ...hojas];
  }, radio: () => .07 },
};
export const tieneLuz = m => !!FORMAS[m]?.luz;

/* ---------- Carga ---------- */
// Los modelos van en JSON ({ glb: base64 }), y sus texturas se cargan como imágenes: es lo que la página admite.
const cache = new Map(), gltf = new GLTFLoader().register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'texturas' }; });
async function bajar(nombre) { const r = await fetch(`modelos/${nombre}.json`); if (!r.ok) throw new Error(`${nombre}: ${r.status}`); const b = atob((await r.json()).glb), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return (await gltf.parseAsync(u.buffer, '')).scene; }
function cargarGLB(nombre) {
  if (!cache.has(nombre)) cache.set(nombre, bajar(nombre).catch(e => { cache.delete(nombre); throw e; }));
  return cache.get(nombre);
}
const PINTA = { // qué materiales toman el color elegido
  lentes: ['material0'], oni: ['Material.003'], hockey: ['Material.001'],
};
export const colorBase = { lentes: '#1b1a20' };

async function armar(modelo, color, med) {
  const g = new THREE.Group(), mats = [], f = FORMAS[modelo];
  const pon = (geo, col, o = {}) => { const m = plastico(col, o); mats.push(m); const k = new THREE.Mesh(geo, m); k.castShadow = k.receiveShadow = true; g.add(k); return m; };
  if (f) {
    const alto = (med?.[2] ?? 20) / 100, luz = f.luz;
    for (const p of f.partes(color)) {
      const m = pon(p.g, p.color, { alto, centro: luz?.[0], lineas: p.planta ? 0 : p.luz ? .28 : .42, rug: p.planta ? .7 : .55 });
      m.userData.luz = p.luz ? p.luz * luz[1] : 0; m.userData.tinte = p.color === color; m.userData.planta = p.planta;
    }
  } else if (modelo) {
    const o = new THREE.Group(); o.add((await cargarGLB(modelo)).clone(true)); g.add(o); // los modelos del sitio vienen en milímetros y a escala real
    g.updateMatrixWorld(true);
    if (modelo === 'oni') o.rotation.y = Math.PI; // ese archivo viene mirando hacia atrás
    o.scale.multiplyScalar(.001); o.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o); const c = b.getCenter(V()); o.position.sub(V(c.x, b.min.y, c.z));
    const alto = b.max.y - b.min.y;
    o.traverse(n => { if (!n.isMesh) return; const v = n.material, tinte = PINTA[modelo]?.includes(v.name) && color;
      const m = plastico(tinte ? color : v.color.getStyle(), { alto, solido: true, map: v.map, lineas: alto < .06 ? .12 : .34, paso: alto < .06 ? .0004 : .0011, rug: .5 });
      if (v.map) { m.emissive.set('#fff'); m.emissiveMap = v.map; m.emissiveIntensity = .42; }
      if (v.transparent || v.map) { m.transparent = v.transparent; m.alphaTest = v.map ? .35 : 0; }
      m.userData.tinte = !!PINTA[modelo]?.includes(v.name); mats.push(m); n.material = m; n.castShadow = n.receiveShadow = true; });
  }
  const caja = new THREE.Box3().setFromObject(g), tam = caja.getSize(V());
  return { g, mats, tam, caja, radio: f?.radio, luz: !!f?.luz, modelo };
}

/* ---------- Maniquí para probarse aros, lentes y máscaras ---------- */
const CARA = [[.128, .001, .004, -.006], [.121, .031, .034, -.052], [.106, .054, .064, -.081], [.08, .07, .083, -.098], [.05, .0765, .09, -.104], [.02, .0765, .089, -.101], [-.01, .073, .09, -.09], [-.035, .067, .09, -.074], [-.056, .058, .089, -.058], [-.074, .046, .084, -.052], [-.086, .046, .066, -.053], [-.1, .049, .038, -.055], [-.13, .05, .034, -.057], [-.16, .056, .038, -.062], [-.185, .085, .056, -.074], [-.2, .112, .074, -.086], [-.203, .108, .071, -.083]];
function cabeza() {
  const filas = 170, lados = 128, W = lados + 1, pos = [], idx = [], n = CARA.length - 1, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), G = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - (((y - cy) / sy) ** 2));
  for (let i = 0; i <= filas; i++) { const q = i / filas * n, k = Math.min(n - 1, Math.floor(q)), t = q - k, f = j => cr(CARA[Math.max(0, k - 1)][j], CARA[k][j], CARA[k + 1][j], CARA[Math.min(n, k + 2)][j], t), y = f(0), w = f(1), zf = f(2), zb = f(3), zc = (zf + zb) / 2, hd = (zf - zb) / 2;
    for (let j = 0; j <= lados; j++) { const g = j / lados * TAU, co = Math.cos(g), se = Math.sin(g); let x = w * pot(co, .92), z = zc + hd * pot(se, .92); if (se > 0 && y > -.09) { const s = Math.min(1, se * 1.6); z += s * (.021 * G(x, y, 0, -.016, .0115, .017) + .009 * G(x, y, 0, .012, .008, .024) - .0085 * G(x, y, .031, .02, .017, .012) - .0085 * G(x, y, -.031, .02, .017, .012) + .0055 * G(x, y, 0, -.045, .021, .0075) - .003 * G(x, y, 0, -.0465, .022, .0018) + .004 * G(x, y, 0, -.074, .016, .012)); } pos.push(x, y + .203, z); } }
  for (let i = 0; i < filas; i++) for (let j = 0; j < lados; j++) { const a = i * W + j; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
async function probado(modelo, color, med) {
  const g = new THREE.Group(), piel = new THREE.MeshStandardMaterial({ color: '#d9c8fb', roughness: .72, side: THREE.DoubleSide }), pon = (geo, m = piel) => { const k = new THREE.Mesh(geo, m); k.castShadow = k.receiveShadow = true; g.add(k); return k; }; pon(cabeza());
  for (const l of [-1, 1]) { const o = pon(new THREE.TorusGeometry(.0165, .0062, 14, 40)); o.scale.set(.62, 1, .8); o.rotation.set(.12, l * 1.25, l * -.1); o.position.set(l * .079, .203, -.012); const h = pon(new THREE.SphereGeometry(.0125, 20, 16)); h.scale.set(.35, 1.05, .7); h.rotation.set(.1, l * -.3, 0); h.position.set(l * .0765, .2, -.01); }
  const mats = [], traer = async () => { const p = await armar(modelo, color, med); mats.push(...p.mats); return p; };
  if (/peach|pirata/.test(modelo)) { const metal = new THREE.MeshStandardMaterial({ color: '#d8d6de', roughness: .25, metalness: .9 }); for (const l of [-1, 1]) { const p = await traer(); p.g.position.set(l * .0835, .1785 - p.tam.y, -.004); p.g.rotation.y = l * .5; g.add(p.g); const a = pon(new THREE.TorusGeometry(.0052, .00045, 8, 28, 4.6), metal); a.position.set(l * .0828, .1815, -.004); a.rotation.set(0, 1.2 * l, .6); } }
  else { const p = await traer(), en = { lentes: [0, .2, .024, 0], oni: [0, .074, .087, 0], hockey: [0, .102, .07, 0] }[modelo]; p.g.position.set(...en.slice(0, 3)); p.g.rotation.x = en[3]; g.add(p.g); }
  const b = new THREE.Box3().setFromObject(g); return { g, mats, tam: b.getSize(V()), caja: b, luz: false, modelo, busto: true };
}

export async function deSTL(buffer) {
  const geo = new STLLoader().parse(buffer); geo.computeBoundingBox();
  const t = geo.boundingBox.getSize(V()); if (!isFinite(t.x) || t.length() === 0) throw Error('vacío');
  // Los STL vienen en milímetros y con Z hacia arriba
  const p = geo.attributes.position; let vol = 0; const a = V(), b = V(), c = V();
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); vol += a.dot(b.cross(c)) / 6; }
  geo.rotateX(-Math.PI / 2); geo.scale(.001, .001, .001); geo.computeBoundingBox();
  const q = geo.boundingBox, m = q.getCenter(V()); geo.translate(-m.x, -q.min.y, -m.z); geo.computeVertexNormals();
  return { geo, cm: [t.x / 10, t.y / 10, t.z / 10], cm3: Math.abs(vol) / 1000, tri: p.count / 3 };
}

/* ---------- Cama con grilla de 1 cm y pestaña ---------- */
function cama(lado, est, rotulo) {
  const L = lado, r = L * .055, pw = L * .42, ph = L * .1, s = new THREE.Shape(), h = L / 2;
  s.moveTo(-h + r, h); s.lineTo(h - r, h); s.quadraticCurveTo(h, h, h, h - r); s.lineTo(h, -h + r); s.quadraticCurveTo(h, -h, h - r, -h);
  s.lineTo(pw / 2 + ph * .55, -h); s.lineTo(pw / 2, -h - ph); s.lineTo(-pw / 2, -h - ph); s.lineTo(-pw / 2 - ph * .55, -h);
  s.lineTo(-h + r, -h); s.quadraticCurveTo(-h, -h, -h, -h + r); s.lineTo(-h, h - r); s.quadraticCurveTo(-h, h, -h + r, h);
  const px = 1024, cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * 1.1); const x = cv.getContext('2d'), k = px / L;
  x.fillStyle = est.cama; x.fillRect(0, 0, px, cv.height);
  const n = Math.floor(L * 100 / 2);
  for (let i = -n; i <= n; i++) { const p = px / 2 + i * .01 * k; if (p < 6 || p > px - 6) continue; x.strokeStyle = est.linea; x.globalAlpha = i % 5 ? .34 : .85; x.lineWidth = i % 5 ? 1.6 : 2.6; x.beginPath(); x.moveTo(p, 10); x.lineTo(p, px - 10); x.moveTo(10, p); x.lineTo(px - 10, p); x.stroke(); }
  x.globalAlpha = 1;
  if (rotulo) { x.fillStyle = est.texto; x.textAlign = 'center'; x.textBaseline = 'middle'; let t = 54; do x.font = `800 ${t}px Anybody, "Arial Black", sans-serif`; while (x.measureText(rotulo).width > px * .37 && --t > 18); x.fillText(rotulo, px / 2, px * 1.046); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const tapa = new THREE.ShapeGeometry(s, 8), uv = tapa.attributes.uv, po = tapa.attributes.position;
  for (let i = 0; i < po.count; i++) uv.setXY(i, (po.getX(i) + h) / L, 1 - (h - po.getY(i)) / (L * 1.1));
  const g = new THREE.Group();
  const m = new THREE.Mesh(tapa, new THREE.MeshStandardMaterial({ map: tex, roughness: .85 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true;
  const e = L * .012, canto = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 8 }), new THREE.MeshStandardMaterial({ color: est.canto, roughness: .7 })); canto.rotation.x = -Math.PI / 2; canto.position.y = -e - .00015;
  g.add(m, canto); return g;
}

/* ---------- Cabezal ---------- */
function cabezal(k) {
  const g = new THREE.Group(), M = (c, r = .5, me = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: me });
  const caja = (w, h, d, c, y, z = 0) => { const s = new THREE.Shape(), r = Math.min(w, h) * .16; s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: w * .02, bevelThickness: w * .02, bevelSegments: 2 }), M(c)); m.position.set(0, y, z - d / 2); m.castShadow = true; g.add(m); return m; };
  caja(.052, .058, .04, '#1d0a3f', .052); caja(.044, .03, .006, '#ffffff', .062, .025);
  const v = new THREE.Mesh(new THREE.CylinderGeometry(.0105, .0105, .004, 28).rotateX(Math.PI / 2), M('#7c37fe')); v.position.set(0, .062, .031); g.add(v);
  const b = new THREE.Mesh(new THREE.BoxGeometry(.022, .011, .018), M('#b9b4c6', .3, .7)); b.position.y = .0155; g.add(b);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.0065, .0016, .01, 24), M('#e39a3b', .3, .6)); p.position.y = .005; g.add(p);
  const pt = new THREE.Mesh(new THREE.SphereGeometry(.0022, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff5a2c' })); g.add(pt);
  const barra = z => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, 6, 16).rotateZ(Math.PI / 2), M('#d9c9ff', .35, .3)); c.position.set(0, .058, z); return c; };
  const viga = new THREE.Group(); viga.add(barra(-.03), barra(-.052)); g.scale.setScalar(k); viga.scale.setScalar(k);
  return { g, viga };
}

/* ---------- Visor ---------- */
export class Visor {
  constructor({ est, pasoTiempo = 1 } = {}) {
    this.est = est; const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
    const s = this.s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .5; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(27, 1, .01, 20); this.plato = new THREE.Group(); s.add(this.plato);
    const sol = this.sol = new THREE.DirectionalLight('#fff4e8', 2.1); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0004; sol.shadow.normalBias = .001; s.add(sol, sol.target);
    this.foco = new THREE.PointLight('#ff9d45', 0, 1.2, 1.6); s.add(this.foco);
    this.giro = -.35; this.alza = .3; this.vel = 0; this.canvas = r.domElement; this.canvas.className = 'lienzo'; this.canvas.tabIndex = 0; this.canvas.setAttribute('role', 'img');
    this.reloj = performance.now(); this.visible = false; this.pasoTiempo = pasoTiempo; this.gestos();
    this.ro = new ResizeObserver(() => this.medir());
    this.io = new IntersectionObserver(e => { this.visible = e.at(-1).isIntersecting; if (this.visible) this.andar(); });
    this.io.observe(this.canvas); document.addEventListener('visibilitychange', () => !document.hidden && this.andar());
  }
  gestos() {
    const c = this.canvas; let x0 = null, y0;
    c.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; c.setPointerCapture(e.pointerId); this.vel = 0; this.tocado = true; c.classList.add('girando'); this.alTocar?.(); });
    c.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = e.clientX; y0 = e.clientY; this.giro += dx * .0095; this.vel = dx * .0095; if (e.pointerType === 'mouse') this.alza = lim(this.alza + dy * .005, .02, 1.25); this.andar(); });
    const fin = () => { x0 = null; c.classList.remove('girando'); }; c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    c.addEventListener('keydown', e => { const k = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!k) return; e.preventDefault(); this.tocado = true; this.giro += k[0]; this.alza = lim(this.alza + k[1], .02, 1.25); this.alTocar?.(); this.andar(); });
  }
  montar(donde) { this.alCuadro = null; if (this.donde === donde) return; if (this.donde) this.ro.unobserve(this.donde); this.donde = donde; donde.prepend(this.canvas); this.ro.observe(donde); this.medir(); }
  soltar() { if (this.donde) this.ro.unobserve(this.donde); this.donde = null; this.canvas.remove(); this.visible = false; }
  medir() { const d = this.donde; if (!d) return; const w = d.clientWidth, h = d.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.encuadrar(); this.andar(); }

  async poner({ modelo, stl, color, med, rotulo, nombre, imprimir = true, dur = 6, desde = 0, est, margen, holgura = 1.5, busto }) {
    const turno = this.turno = (this.turno || 0) + 1; if (est) this.est = est;
    let p;
    if (stl) { const g = new THREE.Group(), m = plastico(color || '#ff5a2b', { alto: stl.cm[2] / 100, solido: true, lineas: .3 }); m.userData.tinte = true; const k = new THREE.Mesh(stl.geo, m); k.castShadow = k.receiveShadow = true; g.add(k); p = { g, mats: [m], tam: V(stl.cm[0] / 100, stl.cm[2] / 100, stl.cm[1] / 100), modelo: 'stl' }; }
    else p = await (busto ? probado : armar)(modelo, color, med);
    if (turno !== this.turno) return;
    this.plato.clear(); this.pieza = p; this.margen = margen; this.alza0 = this.alza; this.plato.add(p.g);
    const an = Math.max(p.tam.x, p.tam.z), lado = this.lado = Math.max(an * holgura, p.tam.y * .9, .03);
    this.cama = p.busto ? null : cama(lado, this.est, rotulo); if (this.cama) this.plato.add(this.cama);
    const R = Math.max(p.tam.y, lado) * .9, s = this.sol; s.position.set(-R * 1.1, R * 2.1, R * 1.35); s.target.position.set(0, p.tam.y * .3, 0); const q = s.shadow.camera; q.left = q.bottom = -R; q.right = q.top = R; q.near = .01; q.far = R * 5; q.updateProjectionMatrix();
    if (this.cab) this.s.remove(this.cab.g, this.cab.viga); this.k = lim(Math.max(an / .15, p.tam.y / .3), .1, 1.6); this.cab = cabezal(this.k); this.s.add(this.cab.g, this.cab.viga);
    this.foco.position.set(0, p.tam.y * .55, 0); this.foco.distance = p.tam.y * 6; this.luz = 0; this.quiereLuz = p.luz;
    this.canvas.setAttribute('aria-label', `${nombre || 'Pieza'} en 3D. Arrástrala o usa las flechas para girarla.`);
    this.encuadrar(); this.fase = imprimir && !quieto.matches ? 'imprime' : 'lista'; this.avance = this.fase === 'imprime' ? desde : 1; this.dur = dur; if (this.fase === 'lista') { this.luz = p.luz ? 1 : 0; this.sube = 1; } else this.sube = 0;
    this.capas = Math.round(p.tam.y / .0002 / 5) * 5 || 5; this.reloj = performance.now(); this.pintar(0); this.alCapa?.(this); if (this.fase === 'lista') this.alTerminar?.(this); this.andar();
  }
  colorear(color) { for (const m of this.pieza?.mats ?? []) if (m.userData.tinte) m.color.set(color); this.andar(); }
  encender(si) { this.quiereLuz = si; this.andar(); }
  encuadrar() {
    const p = this.pieza; if (!p) return; const L = this.lado / 2, r = Math.hypot(p.tam.x, p.tam.z) / 2 * .92, H = p.tam.y, c = this.cam, f = Math.tan(c.fov * Math.PI / 360), a = this.alza0 ?? this.alza;
    const pts = p.busto ? [] : [[-L, 0, -L], [L, 0, -L], [-L, 0, L], [L, 0, L], [-L * .42, 0, L * 1.2], [L * .42, 0, L * 1.2]]; for (const x of [-r, r]) for (const z of [-r, r]) pts.push([x, H, z], [x, 0, z]);
    const [mx, my] = this.margen ?? [.92, .9]; c.updateProjectionMatrix(); let yo = H * .45, d = 1; const v = V();
    const caja = () => { c.position.set(0, yo + Math.sin(a) * d, Math.cos(a) * d); c.lookAt(0, yo, 0); c.updateMatrixWorld(true); let X = 0, y0 = 9, y1 = -9; for (const q of pts) { v.set(...q).project(c); X = Math.max(X, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return [X, y0, y1]; };
    for (let n = 0; n < 5; n++) { let lo = H * .2 + L, hi = (H + L) * 60; for (let i = 0; i < 22; i++) { d = (lo + hi) / 2; const [X, y0, y1] = caja(); if (X > mx || (y1 - y0) / 2 > my || !isFinite(X)) lo = d; else hi = d; } d = hi; const [, y0, y1] = caja(); yo += (y0 + y1) / 2 * d * f / Math.cos(a); }
    this.dist = d; this.mira = yo;
  }
  andar() { if (this.vivo || !this.donde) return; this.vivo = true; this.reloj = performance.now(); requestAnimationFrame(t => this.cuadro(t)); }
  cuadro(t) {
    this.vivo = false; if (!this.donde || !this.pieza || document.hidden) return; const dt = Math.min(.05, Math.max(0, (t - this.reloj) / 1000)) * this.pasoTiempo; this.reloj = t; const sigue = this.pintar(dt);
    if (sigue && this.visible) { this.vivo = true; requestAnimationFrame(t => this.cuadro(t)); }
  }
  pintar(dt) {
    const p = this.pieza, H = p.tam.y; let sigue = false;
    if (this.fase === 'imprime') {
      this.avance = Math.min(1, this.avance + dt / this.dur); const y = H * this.avance; for (const m of p.mats) { m.userData.u.uCorte.value = y + 1e-5; m.userData.u.uCal.value = 1; }
      const a = this.avance * this.dur * 7.5, r = p.radio ? p.radio(((a % TAU) + TAU) % TAU, y) : 0; const x = p.radio ? Math.cos(a) * r : Math.sin(a * 1.7) * p.tam.x * .3, z = p.radio ? Math.sin(a) * r : Math.cos(a) * p.tam.z * .25;
      this.cab.g.position.set(x, y, z); this.cab.viga.position.set(0, y, z); this.cab.g.visible = this.cab.viga.visible = true; this.alCapa?.(this); sigue = true;
      if (this.avance >= 1) { this.fase = 'lista'; this.sube = 0; this.alTerminar?.(this); }
    } else {
      for (const m of p.mats) { m.userData.u.uCorte.value = 1e3; m.userData.u.uCal.value = Math.max(0, m.userData.u.uCal.value - dt * 2); }
      if (this.sube < 1) { this.sube = Math.min(1, this.sube + dt / 1.1); const y = H + suave(this.sube) * H * 2.6; this.cab.g.position.y = y; this.cab.viga.position.y = y; sigue = true; }
      if (this.sube >= 1) this.cab.g.visible = this.cab.viga.visible = false;
      const q = this.quiereLuz && this.sube > .3 ? 1 : 0; if (Math.abs(q - this.luz) > .002) { this.luz += (q - this.luz) * Math.min(1, dt * 4 || 1); sigue = true; } else this.luz = q;
      if (!this.tocado && !quieto.matches && this.sube >= 1) { this.giro += dt * .16; sigue = true; }
    }
    if (this.tocado && Math.abs(this.vel) > .0004 && !this.canvas.classList.contains('girando')) { this.giro += this.vel; this.vel *= .93; sigue = true; }
    for (const m of p.mats) m.userData.u.uLuz.value = (m.userData.luz || 0) * this.luz;
    this.foco.intensity = (p.luz ? this.luz : 0) * .3; const q = p.luz ? this.luz : 0; this.sol.intensity = 2.1 - 1.2 * q; this.s.environmentIntensity = .5 - .14 * q;
    this.plato.rotation.y = 0; p.g.rotation.y = this.giro; if (this.cama) this.cama.rotation.y = 0;
    const d = this.dist, a = this.alza, yo = this.mira; this.cam.position.set(0, yo + Math.sin(a) * d, Math.cos(a) * d); this.cam.lookAt(0, yo, 0);
    this.r.render(this.s, this.cam); this.alCuadro?.(this); return sigue;
  }
  terminar() { if (this.fase === 'imprime') { this.fase = 'lista'; this.avance = 1; this.alTerminar?.(this); } this.sube = 1; this.andar(); }
  // punto del mundo → píxeles del contenedor
  a2D(x, y, z) { const v = V(x, y, z).applyMatrix4(this.pieza.g.matrixWorld).project(this.cam); return [(v.x * .5 + .5) * this.donde.clientWidth, (-v.y * .5 + .5) * this.donde.clientHeight]; }
}

/* ---------- La pieza sobre un escritorio, vista por el celular ---------- */
export class Mirador {
  constructor(datos) {
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping;
    this.d = datos; const s = this.s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = datos.amb; pm.dispose();
    this.cam = new THREE.PerspectiveCamera(datos.fov, datos.w / datos.h, .05, 20); this.cam.position.set(...datos.pos); this.cam.lookAt(V(...datos.mira));
    const sol = new THREE.DirectionalLight(datos.solColor, datos.solFuerza); sol.position.set(...datos.sol); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); const q = sol.shadow.camera; q.left = q.bottom = -.4; q.right = q.top = .4; q.near = .05; q.far = 6; sol.shadow.radius = 6; sol.shadow.bias = -.0004; s.add(sol, sol.target); this.sol = sol;
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: datos.sombra })); piso.receiveShadow = true; s.add(piso);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, 'rgba(30,14,8,.62)'); g.addColorStop(.55, 'rgba(30,14,8,.28)'); g.addColorStop(1, 'rgba(30,14,8,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    this.mancha = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); this.mancha.position.y = .0006; s.add(this.mancha);
    this.ancla = new THREE.Group(); this.ancla.position.set(...datos.lugar); s.add(this.ancla); this.canvas = r.domElement; this.giro = -.4;
  }
  async poner({ modelo, color, med }) {
    const n = this.n = (this.n || 0) + 1, p = await armar(modelo, color, med); if (n !== this.n) return; this.ancla.clear(); this.ancla.add(p.g); this.p = p; p.g.rotation.y = this.giro;
    for (const m of p.mats) m.userData.u.uLuz.value = (m.userData.luz || 0) * .8; const a = Math.max(p.tam.x, p.tam.z) * 1.5; this.mancha.scale.set(a, 1, Math.max(p.tam.z, p.tam.x * .45) * 1.6); this.mancha.position.x = this.ancla.position.x; this.mancha.position.z = this.ancla.position.z; this.sol.target.position.copy(this.ancla.position); this.pintar(); return p.tam;
  }
  mover(x, z) { const l = this.d.limites; this.ancla.position.x = lim(x, l[0], l[1]); this.ancla.position.z = lim(z, l[2], l[3]); this.mancha.position.x = this.ancla.position.x; this.mancha.position.z = this.ancla.position.z; this.sol.target.position.copy(this.ancla.position); this.pintar(); }
  medir(w, h) { this.r.setSize(w, h, false); this.pintar(); }
  pintar() { if (this.p) this.r.render(this.s, this.cam); }
  // dónde cae la pieza dentro de la foto, de 0 a 1
  donde(alto = .5) { const v = this.ancla.position.clone(); v.y += (this.p?.tam.y ?? .1) * alto; v.project(this.cam); return [v.x * .5 + .5, -v.y * .5 + .5]; }
  rayo(u, v) { const o = this.cam.position, q = V(u * 2 - 1, 1 - v * 2, .5).unproject(this.cam).sub(o).normalize(), t = -o.y / q.y; return t > 0 ? [o.x + q.x * t, o.z + q.z * t] : null; }
}
