import { TALLERES, USOS, PIEZAS, COLORES, FESTIVOS, PLANES } from './datos.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const pesos = n => '$' + Math.round(n).toLocaleString('es-CL'), cm = n => String(n).replace('.', ',');
const ico = (k, t = 20) => `<svg width="${t}" height="${t}" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const pieza = id => PIEZAS.find(p => p.id === +id), piezasDe = t => PIEZAS.filter(p => p.t === t);
// «A pedido» y «Vende aquí» están hechas y ocultas (Iga, 26-12-2026). Para mostrarlas, sacar su nombre de esta lista.
const OCULTAS = ['pedido', 'vende'];
document.documentElement.classList.add(...OCULTAS.map(k => 'sin-' + k));
const enCelu = window.name === 'celular', quieto = matchMedia('(prefers-reduced-motion: reduce)');
if (enCelu) $('#barra').hidden = true;

const CLARO = { cama: '#e6daff', linea: '#a98af0', texto: '#1d0a3f', canto: '#c4adf6' };
const PORTADA = { cama: '#5a1fd9', linea: '#a885ff', texto: '#ffffff', canto: '#3d12a0' };
const NOCHE = { cama: '#3b148f', linea: '#8a66e6', texto: '#ffffff', canto: '#270a63' };

/* ---------- Fechas ---------- */
const clave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function habiles(n) { const d = new Date(); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 && !FESTIVOS.includes(clave(d))) n--; } return d; }
const dia = d => d.toLocaleDateString('es-CL', { day: 'numeric', month: 'long' });
const entre = n => { const a = habiles(n + 2), b = habiles(n + 4); return a.getMonth() === b.getMonth() ? `entre el ${a.getDate()} y el ${dia(b)}` : `entre el ${dia(a)} y el ${dia(b)}`; };
const llegada = p => entre(p.dias).replace('e', 'E');
const plazo = p => p.dias ? `Se imprime en ${p.dias} días hábiles` : 'Lista para despachar';

/* ---------- Visor 3D: se carga aparte para que el texto salga primero ---------- */
let principal, mini, mirador;
const visor = import('./visor.js').then(v => { principal = new v.Visor({ est: PORTADA }); return v; }).catch(e => { console.warn('Sin 3D:', e.message); document.body.classList.add('sin3d'); return null; });
const foto = (p, k = 0, g = '') => p.f ? `img/${p.id}-${k}${g}.webp` : `img/3d-${p.m}${g}.webp`;

/* ---------- Tarjeta ---------- */
const precio = p => p.hasta ? `${pesos(p.p)} a ${pesos(p.hasta).slice(1)}` : pesos(p.p);
const tarjeta = p => `<article class="pieza" data-id="${p.id}"><div class="cama"><div class="foto"><img src="${foto(p)}" width="440" height="440" loading="lazy" alt="${p.n}"></div></div>
  <p class="lengua"><span class="num">${precio(p)}</span>${p.a ? `<s><span class="oculto">Antes </span>${pesos(p.a)}</s>` : ''}</p>
  <div><h3><a href="#pieza-${p.id}">${p.n}</a></h3><p class="de">${TALLERES[p.t].n}</p></div>
  ${p.m ? `<button class="con3d" data-gira="${p.id}" aria-label="Girar ${p.n} en 3D">${ico('cubo', 18)}3D</button>` : ''}
  <button class="mas" data-suma="${p.id}" aria-label="Agregar ${p.n} al carrito">${ico('mas', 22)}</button></article>`;

/* La pieza de la tarjeta se imprime y se gira ahí mismo */
let espera, viva;
async function animar(el) {
  const p = pieza(el.dataset.id), caja = el.querySelector('.foto'); if (!p?.m || viva === el) return;
  const v = await visor; if (!v) return; apagar(); viva = el; mini ??= new v.Visor({ est: CLARO }); mini.giro = -.35; mini.alza = .3; mini.tocado = false; mini.montar(caja);
  await mini.poner({ modelo: p.m, color: COLORES[p.col?.[0]]?.[1], med: p.d, nombre: p.n, dur: 1.3 }); if (viva === el) caja.classList.add('viva');
}
function apagar() { if (!viva) return; viva.querySelector('.foto').classList.remove('viva'); mini?.soltar(); viva = null; }
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest?.('.pieza'); clearTimeout(espera); if (el) { if (el !== viva) espera = setTimeout(() => animar(el), 160); } else if (viva && !mini?.canvas.classList.contains('girando')) apagar(); });
let toque; document.addEventListener('pointerdown', e => { toque = [e.clientX, e.clientY]; });
document.addEventListener('click', e => {
  const g = e.target.closest('[data-gira]'); if (g) { e.preventDefault(); animar(g.closest('.pieza')); return; }
  const s = e.target.closest('[data-suma]'); if (s) { e.preventDefault(); const p = pieza(s.dataset.suma); if (p.op) location.hash = 'pieza-' + p.id; else sumar({ id: p.id, color: p.col?.[0] }); return; }
  if (e.target.matches?.('.pieza canvas') && Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) < 6) location.hash = 'pieza-' + e.target.closest('.pieza').dataset.id;
});

/* ---------- Portada ---------- */
const HEROE = pieza(261); let colorHeroe = HEROE.col[0];
const carrete = (k, elegido) => `<button type="button" class="carrete" style="--c:${COLORES[k][1]}" data-color="${k}" aria-pressed="${k === elegido}" aria-label="${COLORES[k][0]}" title="${COLORES[k][0]}"></button>`;
async function portada() {
  const v = await visor, caja = $('#escena-portada'); if (vista !== 'inicio') return;
  if (!v) { caja.insertAdjacentHTML('afterbegin', '<img src="img/3d-portada.webp" alt="Lámpara Airform encendida" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">'); $('#estado-portada').hidden = true; return; }
  const e = $('#estado-portada'), tot = Math.round(HEROE.d[2] * 50);
  principal.alCapa = o => { e.innerHTML = `<b>Capa ${Math.max(1, Math.round(o.avance * tot)).toLocaleString('es-CL')}</b>de ${tot.toLocaleString('es-CL')}<i style="width:${o.avance * 100}%"></i>`; };
  principal.alTerminar = () => { e.innerHTML = '<b>Lista</b>Arrástrala para girarla'; $('.portada').classList.add('noche'); setTimeout(() => { if (principal.fase === 'lista') e.style.opacity = 0; }, 5000); }; principal.alTocar = () => { e.style.opacity = 0; }; e.style.opacity = 1;
  $('.portada').classList.remove('noche'); principal.tocado = false; principal.giro = -.35; principal.alza = .3; principal.montar(caja);
  await principal.poner({ modelo: 'airform', color: COLORES[colorHeroe][1], med: HEROE.d, nombre: HEROE.n, rotulo: 'AIRFORM $15.990', dur: 8, desde: .34, est: PORTADA, holgura: 1.62, margen: [.93, .88] });
}
$('#carretes-portada').insertAdjacentHTML('beforeend', HEROE.col.map(k => carrete(k, colorHeroe)).join(''));
$('#carretes-portada').addEventListener('click', e => { const b = e.target.closest('[data-color]'); if (!b) return; colorHeroe = b.dataset.color; $$('#carretes-portada .carrete').forEach(x => x.setAttribute('aria-pressed', x === b)); principal?.colorear(COLORES[colorHeroe][1]); });
$('#recientes').innerHTML = [261, 194, 299, 183, 312, 69, 294, 128].map(i => tarjeta(pieza(i))).join('');
$('#usos').innerHTML = USOS.map(u => `<a href="#catalogo-${u.k}"><img src="img/${u.foto}-g.webp" width="1000" height="1000" alt="" loading="lazy"><span>${u.n}<small>${PIEZAS.filter(p => p.u === u.k).length}</small></span></a>`).join('');

/* ---------- Talleres ---------- */
const TIRA = { aritos: [204, 47, 183, 58, 56], raviolini: [261, 294, 299, 290, 257], items: [194, 197, 191, 104, 113] };
const fila = k => { const t = TALLERES[k], ps = piezasDe(k); return `<div class="taller-fila"><div><h3><a href="#taller-${k}">${t.n}</a></h3><p>${t.corto}</p><a class="enlace" href="#taller-${k}">Ver sus ${ps.length} piezas</a></div><div class="tira">${(TIRA[k]?.map(pieza) ?? ps.slice(0, 5)).map(p => `<a href="#pieza-${p.id}"><img src="${foto(p)}" width="440" height="440" loading="lazy" alt="${p.n}"></a>`).join('')}</div></div>`; };
$('#talleres-inicio').innerHTML = ['aritos', 'raviolini', 'items'].map(fila).join('');
$('#talleres-todos').innerHTML = Object.keys(TALLERES).map(fila).join('');
function taller(k) {
  const t = TALLERES[k], ps = piezasDe(k), propias = k === 'aritos' ? Array.from({ length: 9 }, (_, i) => [`img/taller-aritos-${i + 1}.webp`, 'Piezas de Aritos 3D']) : null;
  const pared = propias ?? ps.filter(p => p.f).slice(0, 9).map(p => [foto(p, 0, '-g'), p.n]);
  $('#v-taller').innerHTML = `<section class="cartel" style="--ct:${t.color};--ti:${t.tinta}"><h1>${t.n}</h1>
    <div class="info"><p>${t.largo}</p><div class="acc"><a class="b chico blanco" href="#pedido">Pedirle algo a medida</a>${t.ig ? `<a class="b chico raya" href="https://www.instagram.com/${t.ig}/" target="_blank" rel="noopener">Instagram</a>` : ''}</div></div>
    <dl><div><dt>Piezas</dt><dd>${ps.length}</dd></div><div><dt>En 3DMarket desde</dt><dd>${t.desde}</dd></div><div><dt>Despacho</dt><dd>${pesos(t.envio)}</dd></div><div><dt>Listas para despachar</dt><dd>${ps.filter(p => !p.dias).length}</dd></div></dl>
    <div class="pared">${pared.map(([s, a]) => `<img src="${s}" alt="${a}" width="700" height="700" loading="lazy">`).join('')}</div></section>
    <section class="banda"><div class="cab"><h2>Sus piezas</h2></div><div class="grilla">${ps.map(tarjeta).join('')}</div></section>`;
}

/* ---------- Catálogo ---------- */
const F = { uso: '', q: '', tres: false, ya: false, max: 25000, t: [], orden: 'nuevo' };
const limpio = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const texto = new Map(PIEZAS.map(p => [p.id, limpio([p.n, p.txt, TALLERES[p.t].n, USOS.find(u => u.k === p.u).n].join(' '))]));
$('#cat-usos').innerHTML = [{ k: '', n: 'Todo' }, ...USOS].map(u => `<button class="chip" data-uso="${u.k}">${u.n}</button>`).join('');
$('#f-talleres').insertAdjacentHTML('beforeend', Object.entries(TALLERES).map(([k, t]) => `<label class="marca"><input type="checkbox" data-t="${k}" id="f-t-${k}">${t.n}<span></span></label>`).join(''));
function pasa(p, sin) { return (sin === 'uso' || !F.uso || p.u === F.uso) && F.q.split(/\s+/).every(w => !w || texto.get(p.id).includes(w)) && (sin === 'tres' || !F.tres || p.m) && (sin === 'ya' || !F.ya || !p.dias) && p.p <= F.max && (sin === 't' || !F.t.length || F.t.includes(p.t)); }
function catalogo() {
  const L = PIEZAS.filter(p => pasa(p)), por = { nuevo: () => 0, menor: (a, b) => a.p - b.p, mayor: (a, b) => b.p - a.p, nombre: (a, b) => a.n.localeCompare(b.n, 'es') }[F.orden]; if (F.orden === 'nuevo') L.sort((a, b) => b.id - a.id); else L.sort(por);
  apagar(); $('#cat-titulo').textContent = F.uso ? USOS.find(u => u.k === F.uso).n : F.q ? `Resultados para «${F.q}»` : 'Catálogo';
  $('#cat-cuenta').textContent = L.length === 1 ? '1 pieza' : `${L.length} piezas`; $$('#cat-usos .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.uso === F.uso));
  $('#cat-grilla').innerHTML = L.map(tarjeta).join('') || '<div class="nada"><h3>No hay piezas con esos filtros</h3><p>Prueba quitando alguno' + (OCULTAS.includes('pedido') ? '' : ', o pídela: un taller puede hacerla') + '.</p><a class="b chico" href="#pedido">Pedir una pieza</a></div>';
  $('#n-3d').textContent = PIEZAS.filter(p => p.m && pasa(p, 'tres')).length; $('#n-ya').textContent = PIEZAS.filter(p => !p.dias && pasa(p, 'ya')).length;
  $$('[data-t]').forEach(i => { i.checked = F.t.includes(i.dataset.t); i.nextElementSibling.textContent = PIEZAS.filter(p => p.t === i.dataset.t && pasa(p, 't')).length; });
  $('#f-3d').checked = F.tres; $('#f-ya').checked = F.ya; $('#f-precio').value = F.max; $('#f-precio-v').textContent = pesos(F.max); $('#orden').value = F.orden; $('#limpiar').hidden = !(F.tres || F.ya || F.t.length || F.max < 25000 || F.q);
}
$('#cat-usos').addEventListener('click', e => { const b = e.target.closest('[data-uso]'); if (b) location.hash = b.dataset.uso ? 'catalogo-' + b.dataset.uso : 'catalogo'; });
$('#filtros').addEventListener('input', () => { F.tres = $('#f-3d').checked; F.ya = $('#f-ya').checked; F.max = +$('#f-precio').value; F.t = $$('[data-t]').filter(i => i.checked).map(i => i.dataset.t); catalogo(); });
$('#orden').addEventListener('change', e => { F.orden = e.target.value; catalogo(); });
$('#limpiar').addEventListener('click', () => { Object.assign(F, { q: '', tres: false, ya: false, max: 25000, t: [] }); $('#q').value = ''; catalogo(); });
$('#ver-filtros').addEventListener('click', e => { const a = $('#filtros').classList.toggle('abierto'); e.target.setAttribute('aria-expanded', a); });
$('#q').addEventListener('input', e => { F.q = limpio(e.target.value.trim()); if (!location.hash.startsWith('#catalogo')) { F.uso = ''; location.hash = 'catalogo'; } else catalogo(); });
$('#busca').addEventListener('submit', e => { e.preventDefault(); if (!location.hash.startsWith('#catalogo')) location.hash = 'catalogo'; $('#q').blur(); });

/* ---------- Ficha ---------- */
let P, sel = {};
function ficha(id) {
  const p = P = pieza(id); if (!p) { location.hash = 'catalogo'; return; } const t = TALLERES[p.t], u = USOS.find(u => u.k === p.u); sel = { color: p.col?.[0], op: p.op ? (p.id === 183 ? 2 : 0) : undefined, n: 1, medidas: false };
  const otras = piezasDe(p.t).filter(o => o !== p).slice(0, 4), pare = PIEZAS.filter(o => o.u === p.u && o.t !== p.t).slice(0, 4);
  $('#v-pieza').innerHTML = `<p class="ruta"><a href="#catalogo">Catálogo</a> / <a href="#catalogo-${u.k}">${u.n}</a></p>
  <article class="ficha"><div class="vitrina"><div class="marco escena" id="marco"></div><div class="modos" id="modos" role="group" aria-label="Cómo verla">
      ${p.m ? `<button class="chip" data-modo="3d">${ico('cubo')}Girar</button>${seUsa(p) ? `<button class="chip" data-modo="probar">${ico('celu')}Pruébatelo</button>` : `<button class="chip" data-modo="casa">${ico('celu')}En tu escritorio</button>`}<button class="chip" data-modo="medir">${ico('regla')}Medidas</button>` : ''}
      ${Array.from({ length: p.f }, (_, k) => `<button class="chip mini" data-modo="foto" data-k="${k}" aria-label="Foto ${k + 1}"><img src="${foto(p, k)}" alt="" width="54" height="54"></button>`).join('')}</div><p id="nota-modo" aria-live="polite"></p></div>
  <div class="compra"><h1>${p.n}</h1><p class="de">De <a class="enlace" href="#taller-${p.t}">${t.n}</a></p>
    <p class="precio"><span class="num" id="p-precio"></span>${p.a ? `<s class="suave">${pesos(p.a)}</s>` : ''}</p><p class="txt">${p.txt}</p>
    ${p.op ? `<fieldset><legend>${p.opn}</legend><div class="ops">${p.op.map((o, i) => `<button type="button" class="chip" data-op="${i}">${o}</button>`).join('')}</div></fieldset>` : ''}
    ${p.col ? `<fieldset class="carretes" id="p-colores"><legend>Color: <span id="p-color"></span></legend>${p.col.map(k => carrete(k, sel.color)).join('')}</fieldset>` : ''}
    <div class="poner"><div class="cant"><button type="button" data-n="-1" aria-label="Quitar una">−</button><output id="p-n">1</output><button type="button" data-n="1" aria-label="Agregar una">+</button></div><button type="button" class="b" id="p-suma">Agregar al carrito</button></div>
    <dl class="llega"><div><dt>Llega</dt><dd>${llegada(p)}<br><span>${plazo(p)} y se despacha desde el taller</span></dd></div>
      <div><dt>Despacho</dt><dd>${pesos(t.envio)}<br><span>Una sola vez, aunque lleves más piezas de ${t.n}</span></dd></div>
      <div><dt>Medidas</dt><dd>${p.d.map(cm).join(' × ')} cm<br><span>Ancho, fondo y alto</span></dd></div>
      <div><dt>Material</dt><dd>${p.mat}<br><span>${p.mat.startsWith('PLA') ? 'No la dejes al sol dentro del auto: se deforma sobre los 55 °C' : 'Aguanta el sol y el agua'}</span></dd></div>
      <div><dt>Devolución</dt><dd>Derecho a retracto por 10 días<br><span>Desde que la recibes</span></dd></div></dl></div></article>
  <div class="barra-compra"><span class="num" id="p-precio2"></span><button type="button" class="b" data-agrega>Agregar</button></div>
  <section class="banda" style="padding-top:0"><div class="cab"><h2>Más de ${t.n}</h2><a class="enlace" href="#taller-${p.t}">Ver el taller</a></div><div class="grilla">${otras.map(tarjeta).join('')}</div></section>
  ${pare.length ? `<section class="banda" style="padding-top:0"><div class="cab"><h2>De otros talleres</h2></div><div class="grilla">${pare.map(tarjeta).join('')}</div></section>` : ''}`;
  pinta(); modo(p.m ? '3d' : 'foto', 0);
}
const seUsa = p => ['aros', 'cosplay'].includes(p.u);
const valor = (p, op) => p.opp ? p.opp[op ?? 0] : p.p;
function pinta() { $('#p-precio').textContent = $('#p-precio2').textContent = pesos(valor(P, sel.op) * sel.n); $('#p-n').textContent = sel.n; if (sel.color) $('#p-color').textContent = COLORES[sel.color][0]; $$('#p-colores .carrete').forEach(b => b.setAttribute('aria-pressed', b.dataset.color === sel.color)); $$('#v-pieza [data-op]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.op === sel.op)); }
async function modo(m, k) {
  const marco = $('#marco'), p = P, v = await visor; if (p !== P || !marco.isConnected) return; if (!v && m !== 'foto') m = 'foto';
  if (m === 'medir') { sel.medidas = !(sel.modo === '3d' && sel.medidas); m = '3d'; } else sel.medidas = false;
  const antes = sel.modo; sel.modo = m; $$('#modos [data-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === (sel.medidas ? 'medir' : m) && (m !== 'foto' || +b.dataset.k === +k)));
  if (m !== '3d' || antes !== '3d') principal?.soltar();
  $('#nota-modo').textContent = { probar: 'A tamaño real, sobre un maniquí. En el sitio lo ves en tu cara, con la cámara.', casa: 'Mueve el celular con el dedo. En el sitio apuntas con la cámara a tu propio escritorio.', '3d': sel.medidas ? 'Gírala: las medidas la siguen.' : 'Arrástrala para girarla. Cada cuadro de la cama mide 1 cm.', foto: p.m ? '' : 'Este taller todavía no sube el modelo 3D de esta pieza.' }[m];
  if (m === 'probar') { marco.innerHTML = ''; principal.alCapa = principal.alTerminar = principal.alTocar = null; principal.tocado = false; principal.giro = -.5; principal.alza = .06; principal.montar(marco); await principal.poner({ modelo: p.m, color: COLORES[sel.color]?.[1], med: p.d, nombre: p.n, imprimir: false, est: CLARO, busto: true, margen: [.9, .9] }); }
  else if (m === '3d') {
    if (antes !== '3d') { marco.innerHTML = '<div class="estado" id="estado-ficha"></div>'; const e = $('#estado-ficha'); principal.alCapa = o => { if (o.fase === 'imprime') e.innerHTML = `<b>${Math.round(o.avance * 100)}%</b>Imprimiendo`; }; principal.alTerminar = () => { e.textContent = ''; }; principal.alTocar = null;
      principal.tocado = false; principal.giro = -.35; principal.alza = .3; principal.montar(marco);
      await principal.poner({ modelo: p.m, color: COLORES[sel.color]?.[1], med: p.d, nombre: p.n, dur: 2.6, est: CLARO }); }
    cotas();
  } else if (m === 'casa') { marco.innerHTML = '<div class="mirador" style="height:100%"><div class="foto" style="height:100%"><div class="plano"><img src="img/escritorio.webp" alt="Un escritorio"></div><div class="celu" tabindex="0" role="slider" aria-label="Celular: muévelo con las flechas" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><div class="rotulo"></div></div></div></div>'; montarMirador(marco.querySelector('.foto'), p, sel.color); }
  else { marco.innerHTML = `<img src="${p.f ? foto(p, k, '-g') : foto(p, 0, '-g')}" alt="${p.n}">`; }
}
// Caja de medidas dibujada encima del 3D: sigue a la pieza cuando se gira
function cotas() {
  $('#cotas')?.remove(); const o = principal; o.alCuadro = null; if (!sel.medidas || !o.pieza) return; o.terminar(); const [an, fo, al] = P.d, { x, y, z } = o.pieza.tam, X = x / 2, Z = z / 2;
  $('#marco').insertAdjacentHTML('beforeend', '<div id="cotas"><svg width="100%" height="100%"><path class="caja"/><path class="medida"/></svg><span class="cota"></span><span class="cota"></span><span class="cota"></span></div>'); const c = $('#cotas'), [caja, med] = c.querySelectorAll('path'), et = c.querySelectorAll('.cota'); [an, al, fo].forEach((v, i) => { et[i].textContent = cm(v) + ' cm'; });
  o.alCuadro = () => {
    if (!c.isConnected) return; const p = (a, b, d) => o.a2D(a * X, b * y, d * Z), l = (a, b) => `M${a.map(n => n.toFixed(1))}L${b.map(n => n.toFixed(1))}`, E = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    caja.setAttribute('d', E.map(([a, d], i) => { const [e, f] = E[(i + 1) % 4]; return l(p(a, 0, d), p(e, 0, f)) + l(p(a, 1, d), p(e, 1, f)) + l(p(a, 0, d), p(a, 1, d)); }).join(''));
    // se miden las aristas de adelante, según cómo esté girada
    const cs = Math.cos(o.giro), sn = Math.sin(o.giro), prof = ([a, d]) => -a * X * sn + d * Z * cs, F = [...E].sort((a, b) => prof(b) - prof(a))[0], iz = [[-F[0], F[1]], [F[0], -F[1]]].sort((a, b) => p(...[a[0], 0, a[1]])[0] - p(...[b[0], 0, b[1]])[0])[0];
    const L = [[p(-1, 0, F[1]), p(1, 0, F[1])], [p(iz[0], 0, iz[1]), p(iz[0], 1, iz[1])], [p(F[0], 0, -1), p(F[0], 0, 1)]]; med.setAttribute('d', L.map(([a, b]) => l(a, b)).join('')); const W = c.clientWidth;
    L.forEach(([a, b], i) => { et[i].style.left = Math.min(W - 40, Math.max(40, (a[0] + b[0]) / 2 + (i === 1 ? -40 : 0))) + 'px'; et[i].style.top = (a[1] + b[1]) / 2 + (i === 1 ? 0 : 20) + 'px'; });
  }; o.pintar(0);
}
$('#v-pieza').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.modo) modo(d.modo, d.k); else if (d.color) { sel.color = d.color; pinta(); if (sel.modo === '3d') principal?.colorear(COLORES[d.color][1]); if (sel.modo === 'casa') mirador?.poner({ modelo: P.m, color: COLORES[d.color][1], med: P.d }); }
  else if (d.op) { sel.op = +d.op; pinta(); if (P.id === 113) modo('foto', sel.op + 1); } else if (d.n) { sel.n = Math.max(1, sel.n + +d.n); pinta(); }
  else if (b.id === 'p-suma' || 'agrega' in d) sumar({ id: P.id, color: sel.color, op: sel.op, n: sel.n });
});

/* ---------- El celular sobre el escritorio ---------- */
const ESCENA = { w: 1920, h: 1080, fov: 31, pos: [0, .47, 1.42], mira: [0, .165, -.05], sol: [-1.5, 1.35, 1.05], solColor: '#ffe2bd', solFuerza: 2.5, amb: .55, sombra: .34, lugar: [0, 0, -.02], limites: [-.4, .45, -.2, .22] };
let miraCont, miraCelu, cx = .5, cy = .5;
async function montarMirador(cont, p, color, entrada) {
  const v = await visor; if (!v) return; mirador ??= new v.Mirador(ESCENA); miraCont = cont; miraCelu = cont.querySelector('.celu'); cont.querySelector('.plano').append(mirador.canvas); obsMira.disconnect(); obsMira.observe(cont);
  await cambiaMirador(p, color); ajustaMirador(true); if (entrada && !quieto.matches) { const x1 = cx, x0 = cx - .26, t0 = performance.now(); const f = t => { const a = Math.min(1, (t - t0) / 1500); cx = x0 + (x1 - x0) * (1 - (1 - a) ** 3); colocar(); if (a < 1 && miraCont === cont && !miraCelu.dataset.tocado) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
async function cambiaMirador(p, color) { await mirador.poner({ modelo: p.m, color: COLORES[color ?? p.col?.[0]]?.[1], med: p.d }); const r = miraCelu.querySelector('.rotulo'); r.innerHTML = `<b>${p.n}</b>${Math.max(...p.d) === p.d[2] ? 'Alto' : 'Ancho'}: ${cm(Math.max(...p.d))} cm, a tamaño real`; }
const obsMira = new ResizeObserver(() => ajustaMirador());
function ajustaMirador(centrar) {
  if (!miraCont?.isConnected) return; const W = miraCont.clientWidth, H = miraCont.clientHeight; if (!W) return; const k = Math.max(W / ESCENA.w, H / ESCENA.h), w = ESCENA.w * k, h = ESCENA.h * k, pl = miraCont.querySelector('.plano'); pl.style.width = w + 'px'; pl.style.height = h + 'px'; mirador.medir(w, h);
  const pw = Math.min(250, Math.max(176, W * .19)), ph = Math.min(pw * 1.98, H * .8); miraCelu.style.width = pw + 'px'; miraCelu.style.height = ph + 'px'; if (centrar) { const [u, q] = mirador.donde(.62); cx = (u * w + (W - w) / 2) / W; cy = (q * h + (H - h) / 2) / H; } colocar();
}
function colocar() {
  const W = miraCont.clientWidth, H = miraCont.clientHeight, pw = miraCelu.offsetWidth, ph = miraCelu.offsetHeight, pl = miraCont.querySelector('.plano'), w = pl.offsetWidth, h = pl.offsetHeight;
  const x = Math.min(W - pw - 12, Math.max(12, cx * W - pw / 2)), y = Math.min(H - ph - 12, Math.max(12, cy * H - ph / 2)); miraCelu.style.left = x + 'px'; miraCelu.style.top = y + 'px'; const l = x - (W - w) / 2, t = y - (H - h) / 2; mirador.canvas.style.clipPath = `inset(${t}px ${w - l - pw}px ${h - t - ph}px ${l}px round 34px)`; miraCelu.setAttribute('aria-valuenow', Math.round(cx * 100));
}
{ let a = null; const cel = e => e.target.closest?.('.celu');
  document.addEventListener('pointerdown', e => { const c = cel(e); if (!c || !mirador) return; a = [e.clientX, e.clientY]; c.dataset.tocado = 1; c.setPointerCapture(e.pointerId); e.preventDefault(); });
  document.addEventListener('pointermove', e => { if (!a) return; cx += (e.clientX - a[0]) / miraCont.clientWidth; cy += (e.clientY - a[1]) / miraCont.clientHeight; a = [e.clientX, e.clientY]; colocar(); });
  for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { if (a) { cx = Math.min(1, Math.max(0, cx)); cy = Math.min(1, Math.max(0, cy)); } a = null; });
  document.addEventListener('keydown', e => { const c = cel(e), k = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] }[e.key]; if (!c || !k || !mirador) return; e.preventDefault(); c.dataset.tocado = 1; cx += k[0]; cy += k[1]; colocar(); }); }
const EN_CASA = [261, 299, 287, 257, 312]; let enCasa = 261;
$('#elige').innerHTML = EN_CASA.map(i => `<button class="chip" data-casa="${i}" aria-pressed="${i === enCasa}">${pieza(i).n}</button>`).join('');
$('#elige').addEventListener('click', async e => { const b = e.target.closest('[data-casa]'); if (!b || !mirador) return; enCasa = +b.dataset.casa; $$('[data-casa]').forEach(x => x.setAttribute('aria-pressed', x === b)); await cambiaMirador(pieza(enCasa)); const [u, q] = mirador.donde(.62), W = miraCont.clientWidth, H = miraCont.clientHeight, pl = miraCont.querySelector('.plano'); if (Math.abs(cx - .5) > .12) cx = (u * pl.offsetWidth + (W - pl.offsetWidth) / 2) / W; cy = (q * pl.offsetHeight + (H - pl.offsetHeight) / 2) / H; colocar(); });
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting || vista !== 'inicio') return; o.disconnect(); montarMirador($('#mirador .foto'), pieza(enCasa), null, true); }, { rootMargin: '0px 0px -30% 0px' }).observe($('#mirador'));

/* ---------- STL: a pedido y vende ---------- */
const STL = {}; const MUESTRA = { pedido: { est: CLARO, id: 299, color: '#7c37fe' }, vende: { est: NOCHE, id: 299, color: '#ff6b2c' } };
async function banco(k) {
  const v = await visor, caja = $('#banco-' + k), M = MUESTRA[k]; if (!v || vista !== k) return; const s = STL[k], p = pieza(M.id); principal.alCapa = principal.alTerminar = principal.alTocar = null; principal.tocado = false; principal.giro = -.35; principal.alza = .3; principal.montar(caja); const m = $('#m-' + k);
  const pr = k === 'vende' ? pesos(+$('#c-precio').value) : '';
  if (s) { const g = s.cm3 * 1.24 * .38; m.innerHTML = `<b>${s.cm.map(x => cm(x.toFixed(1))).join(' × ')} cm</b>Cerca de ${Math.max(1, Math.round(g))} g de PLA, con relleno normal`; await principal.poner({ stl: s, color: M.color, nombre: 'Tu pieza', rotulo: k === 'vende' ? `TU PIEZA ${pr}` : '', dur: 2.4, est: M.est }); }
  else { m.innerHTML = k === 'vende' ? '<b>Una pieza de ejemplo</b>Cámbiala por la tuya' : '<b>Tu archivo, si lo tienes</b>De ejemplo, un macetero'; await principal.poner({ modelo: p.m, color: M.color, med: p.d, nombre: 'Pieza de ejemplo', rotulo: k === 'vende' ? `TU PIEZA ${pr}` : '', dur: 3, est: M.est }); }
}
async function leer(k, f) { if (!f) return; const v = await visor; if (!v) return avisar('Este navegador no puede mostrar 3D'); if (!/\.stl$/i.test(f.name)) return avisar('Tiene que ser un archivo STL'); if (f.size > 60e6) return avisar('El archivo pesa más de 60 MB'); try { STL[k] = await v.deSTL(await f.arrayBuffer()); if (k === 'pedido') { const c = STL[k].cm; ['p-an', 'p-fo', 'p-al'].forEach((i, n) => { $('#' + i).value = cm(c[n].toFixed(1)); }); } banco(k); } catch { avisar('No pude leer ese STL'); } }
for (const k of ['pedido', 'vende']) { $('#stl-' + k).addEventListener('change', e => leer(k, e.target.files[0])); const b = $('#banco-' + k); b.addEventListener('dragover', e => { e.preventDefault(); b.classList.add('encima'); }); b.addEventListener('dragleave', () => b.classList.remove('encima')); b.addEventListener('drop', e => { e.preventDefault(); b.classList.remove('encima'); leer(k, e.dataTransfer.files[0]); }); }
$('#banco-vende').classList.add('oscuro');
$('#f-pedido').addEventListener('submit', e => { e.preventDefault(); const C = [['items', 6900, 3, 'Lo hago en PETG para que no ceda con el peso.'], ['raviolini', 7500, 2, 'Va atornillado por abajo, incluyo los tornillos.'], ['aritos', 8900, 2, 'Puedo ponerle tu nombre en otro color.']]; $('#lista-cots').innerHTML = C.map(([t, p, d, m]) => `<li><div><h3>${TALLERES[t].n}</h3><p>${m}</p><p class="suave">Listo en ${d} días hábiles. Despacho: ${pesos(TALLERES[t].envio)}.</p></div><div style="text-align:right"><p class="num">${pesos(p)}</p></div><p class="legal">Hecho a tu medida: sin derecho a retracto</p><button class="b chico" type="button" data-cot="${t}" data-p="${p}">Elegir</button></li>`).join(''); $('#cotizaciones').hidden = false; $('#cotizaciones').scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth', block: 'start' }); });
$('#lista-cots').addEventListener('click', e => { const b = e.target.closest('[data-cot]'); if (b) sumar({ medida: true, t: b.dataset.cot, p: +b.dataset.p, n: 1 }); });

/* ---------- Calculadora ---------- */
let plan = 'taller';
$('#planes').innerHTML = PLANES.map(p => `<label><input type="radio" name="plan" id="plan-${p.k}" value="${p.k}" ${p.k === plan ? 'checked' : ''}><b>${p.n}</b><span class="num">${p.mes ? pesos(p.mes) + ' <small>al mes</small>' : 'Gratis'}</span><span>${p.com}% por venta</span><span>Hasta ${p.piezas} piezas</span><span class="suave">${p.txt}</span></label>`).join('');
function calcula() {
  const pr = +$('#c-precio').value, n = +$('#c-ventas').value, pub = +$('#c-pub').value, neto = q => n * (pr - Math.round(pr * q.com / 100)) - q.mes, p = PLANES.find(x => x.k === plan);
  $('#c-precio-v').textContent = pesos(pr); $('#c-ventas-v').textContent = n; $('#c-pub-v').textContent = pub;
  const ok = PLANES.filter(x => x.piezas >= pub), mejor = ok.reduce((a, b) => neto(b) > neto(a) ? b : a); const com = n * Math.round(pr * p.com / 100);
  $('#c-total').innerHTML = `<div><dt>${n} ${n === 1 ? 'venta' : 'ventas'} de ${pesos(pr)}</dt><dd class="num">${pesos(n * pr)}</dd></div><div><dt>Comisión del ${p.com}%</dt><dd class="num">−${pesos(com)}</dd></div>${p.mes ? `<div><dt>Mensualidad</dt><dd class="num">−${pesos(p.mes)}</dd></div>` : ''}<div class="total"><dt>Recibes al mes</dt><dd class="num">${neto(p) < 0 ? '−' : ''}${pesos(Math.abs(neto(p)))}</dd></div>`;
  $('#c-consejo').textContent = p.piezas < pub ? `Con ${pub} piezas publicadas necesitas el plan ${ok[0].n}.` : mejor === p ? `Con estos números, ${p.n} es el plan que más te deja.` : `Con estos números te conviene ${mejor.n}: recibes ${pesos(neto(mejor) - neto(p))} más al mes.`;
}
$('#planes').addEventListener('change', e => { plan = e.target.value; calcula(); });
for (const i of ['c-precio', 'c-ventas', 'c-pub']) $('#' + i).addEventListener('input', calcula); calcula();

/* ---------- Carrito, agrupado por taller ---------- */
let carro = [];
const deTaller = i => i.medida ? i.t : pieza(i.id).t, cuesta = i => i.medida ? i.p : valor(pieza(i.id), i.op);
function sumar(i) { const k = x => [x.id, x.color, x.op, x.medida && x.t].join(); const y = carro.find(x => k(x) === k(i)); if (y) y.n += i.n || 1; else carro.push({ n: 1, ...i }); pintaCarro(); abrir(true); }
const totales = () => { const ts = [...new Set(carro.map(deTaller))], sub = carro.reduce((s, i) => s + cuesta(i) * i.n, 0), env = ts.reduce((s, t) => s + TALLERES[t].envio, 0); return { ts, sub, env, tot: sub + env }; };
const linea = (i, k, fijo) => { const p = i.medida ? null : pieza(i.id); return `<div class="item"><img src="${p ? foto(p) : 'img/3d-luna.webp'}" alt="" width="74" height="74"><div><p><b>${p ? p.n : 'Pieza a tu medida'}</b></p><p class="suave">${p ? [p.op?.[i.op], COLORES[i.color]?.[0]].filter(Boolean).join(', ') || 'Color único' : 'Sin derecho a retracto'}</p></div><b>${pesos(cuesta(i) * i.n)}</b>${fijo ? '' : `<div class="cant"><button data-c="${k}" data-d="-1" aria-label="Quitar una">−</button><output>${i.n}</output><button data-c="${k}" data-d="1" aria-label="Agregar una">+</button></div>`}</div>`; };
const grupos = fijo => totales().ts.map(t => { const its = carro.map((i, k) => [i, k]).filter(([i]) => deTaller(i) === t), d = Math.max(...its.map(([i]) => i.medida ? 3 : pieza(i.id).dias)); return `<div class="grupo"><div><b>${TALLERES[t].n}</b><span>Despacho ${pesos(TALLERES[t].envio)}</span></div><p class="suave">Llega ${entre(d)}</p>${its.map(([i, k]) => linea(i, k, fijo)).join('')}</div>`; }).join('');
const pie = () => { const t = totales(); return `<div><span>Piezas</span><span>${pesos(t.sub)}</span></div><div><span>${t.ts.length > 1 ? `Despacho de ${t.ts.length} talleres` : 'Despacho'}</span><span>${pesos(t.env)}</span></div><div><b>Total</b><b class="num">${pesos(t.tot)}</b></div>`; };
function pintaCarro() {
  const n = carro.reduce((s, i) => s + i.n, 0); $('#cuenta').hidden = !n; $('#cuenta').textContent = n; $('#abre-carro').setAttribute('aria-label', n ? `Carrito, ${n} ${n === 1 ? 'pieza' : 'piezas'}` : 'Carrito vacío');
  $('#carro-lista').innerHTML = n ? grupos() : '<p style="padding:18px 0 24px">Todavía no agregas nada.</p><a class="b chico" href="#catalogo">Ver el catálogo</a>'; $('#carro-pie').hidden = !n; $('#carro-pie').innerHTML = n ? pie() + '<a class="b" href="#pago">Ir a pagar</a>' : '';
  $('#resumen').innerHTML = n ? `<div>${grupos(true)}</div><div class="pie-carro" style="border-radius:16px">${pie()}</div>` : '<p>Tu carrito está vacío. <a class="enlace" href="#catalogo">Ver el catálogo</a></p>';
}
let volver; function abrir(si) { $('#carro').hidden = !si; if (si) { volver = document.activeElement; $('#cierra-carro').focus(); } else volver?.isConnected && volver.focus?.(); }
$('#abre-carro').addEventListener('click', () => abrir(true)); $('#cierra-carro').addEventListener('click', () => abrir(false)); $('#velo').addEventListener('click', () => abrir(false)); addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#carro').hidden) abrir(false); });
$('#carro-lista').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; const i = carro[b.dataset.c]; i.n += +b.dataset.d; if (i.n < 1) carro.splice(b.dataset.c, 1); pintaCarro(); });
$('#f-pago').addEventListener('submit', e => { e.preventDefault(); avisar($('#g-term').checked ? 'Hasta aquí llega el prototipo: ahora se abriría Mercado Pago' : 'Falta aceptar los términos'); });
let tAviso; function avisar(s) { const a = $('#aviso'); a.textContent = s; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => { a.hidden = true; }, 4200); }

/* ---------- Rutas ---------- */
let vista;
function ir() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'inicio', [v, ...r] = h.split('-'), x = r.join('-'); if (h === 'cambios') return mostrar('cambios');
  const nueva = $(`#vistas > [data-v="${v}"]`) && !OCULTAS.includes(v) ? v : 'inicio', cambia = nueva !== vista || ['pieza', 'taller', 'catalogo'].includes(nueva); vista = nueva; mostrar('sitio'); document.body.dataset.vista = vista; apagar(); principal?.soltar(); abrir(false); $('#tope').classList.remove('abierto'); $('#abre-menu').setAttribute('aria-expanded', false);
  $$('#vistas > [data-v]').forEach(d => { d.hidden = d.dataset.v !== vista; }); $$('.tope nav a').forEach(a => { const k = a.hash.slice(1); a.toggleAttribute('aria-current', k === vista || (k === 'talleres' && vista === 'taller') || (k === 'catalogo' && vista === 'pieza')); });
  if (vista === 'inicio') { portada(); if (mirador && miraCont?.closest('#marco') || miraCont && !miraCont.isConnected) montarMirador($('#mirador .foto'), pieza(enCasa)); } else if (vista === 'catalogo') { F.uso = USOS.some(u => u.k === x) ? x : ''; catalogo(); } else if (vista === 'pieza') ficha(x); else if (vista === 'taller') taller(TALLERES[x] ? x : 'aritos'); else if (vista === 'pedido' || vista === 'vende') banco(vista); else if (vista === 'pago') pintaCarro();
  const an = x && document.getElementById(h); if (an) an.scrollIntoView({ block: 'start' }); else if (cambia) scrollTo(0, 0);
}
function mostrar(q) {
  const cel = q === 'sitio' && $('#ver-celu').getAttribute('aria-pressed') === 'true'; $('#sitio').hidden = q !== 'sitio' || cel; $('#v-cambios').hidden = q !== 'cambios'; $('#telefono').hidden = !cel; $('#ver-sitio').setAttribute('aria-pressed', q === 'sitio'); $('#ver-cambios').setAttribute('aria-pressed', q === 'cambios');
  if (cel && !$('#telefono iframe')) $('#telefono').innerHTML = '<iframe name="celular" title="El sitio en un celular" src="index.html"></iframe>'; if (!cel) $('#telefono').innerHTML = ''; if (q === 'cambios') { principal?.soltar(); scrollTo(0, 0); }
}
$('#abre-menu').addEventListener('click', e => { const a = $('#tope').classList.toggle('abierto'); e.currentTarget.setAttribute('aria-expanded', a); });
let ultima = 'inicio'; $('#ver-cambios').addEventListener('click', () => { if (location.hash !== '#cambios') ultima = location.hash.slice(1) || 'inicio'; location.hash = 'cambios'; }); $('#ver-sitio').addEventListener('click', () => { if (location.hash === '#cambios') location.hash = ultima; });
for (const [b, c] of [['#ver-compu', false], ['#ver-celu', true]]) $(b).addEventListener('click', () => { $('#ver-compu').setAttribute('aria-pressed', !c); $('#ver-celu').setAttribute('aria-pressed', c); if (location.hash === '#cambios') location.hash = ultima; else ir(); });

/* ---------- Lo que la persona dejó a medias vuelve si la página se actualiza ---------- */
const campos = () => $$('input[id],textarea[id],select[id]').filter(e => e.type !== 'file');
window.claude?.hot?.snapshot(() => ({ carro, F, plan, campos: Object.fromEntries(campos().map(e => [e.id, /checkbox|radio/.test(e.type) ? e.checked : e.value])) }));
function empezar(d = {}) { if (d.campos) for (const e of campos()) if (e.id in d.campos) { if (/checkbox|radio/.test(e.type)) e.checked = d.campos[e.id]; else e.value = d.campos[e.id]; } carro = d.carro ?? carro; Object.assign(F, d.F); plan = d.plan ?? plan; calcula(); pintaCarro(); addEventListener('hashchange', ir); ir(); }
if (window.claude?.hot?.ready) window.claude.hot.ready(empezar); else empezar(window.claude?.hot?.data ?? {});
window.__p = { get principal() { return principal; }, get mini() { return mini; }, get mirador() { return mirador; }, visor };
