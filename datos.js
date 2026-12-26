// Catálogo de 3dmarket.cl al 26-12-2026: precios, fotos y tiendas son los del sitio de hoy.
// Medidas, plazos, colores y despachos son de ejemplo, salvo donde se indica.
// t = taller · u = uso · p = precio · a = precio anterior · f = cuántas fotos · m = modelo 3D
// d = ancho × fondo × alto en cm · dias = días hábiles para imprimirla (0 = lista para despachar)

export const TALLERES = {
  aritos: { n: 'Aritos 3D', desde: 'febrero de 2026', envio: 2990, color: '#1d0a3f', tinta: '#fff',
    corto: 'Aros, pins y llaveros de personajes, en PLA y con gancho de acero quirúrgico.',
    largo: 'Hacen aros desde 2020. Se imprimen en PLA y llevan gancho de acero quirúrgico, apto para pieles sensibles. También hacen pins y llaveros.',
    ig: 'aritos.3d' },
  raviolini: { n: 'Raviolini', desde: 'junio de 2026', envio: 3990, color: '#ff6b2c', tinta: '#1d0a3f',
    corto: 'Lámparas, repisas y organizadores para la pieza y el escritorio.',
    largo: 'Lámparas que se imprimen de una sola línea, repisas de pared y organizadores de escritorio. La mayoría se puede pedir en otro color.' },
  items: { n: '3DITEMS', desde: 'marzo de 2026', envio: 4990, color: '#b3152c', tinta: '#fff',
    corto: 'Máscaras, colgantes y accesorios de cosplay.',
    largo: 'Máscaras a tamaño real, colgantes y accesorios para armar un personaje completo. Las máscaras se entregan lijadas y con su sujeción.' },
  epic: { n: 'EPIC 3D', desde: 'marzo de 2026', envio: 3990, color: '#0a7f8c', tinta: '#fff',
    corto: 'Cosas para la playa: soportes para latas, toallas y paletas.',
    largo: 'Accesorios de verano que aguantan sol, arena y agua. Se imprimen en PETG para que no se deformen con el calor.' },
  sanrio: { n: 'Sanrio', desde: 'febrero de 2026', envio: 2990, color: '#f28fb5', tinta: '#1d0a3f',
    corto: 'Aros de Hello Kitty, My Melody y Pompompurin.',
    largo: 'Aros livianos de personajes, impresos en varios colores y con gancho de acero quirúrgico.' },
};

export const USOS = [
  { k: 'lamparas', n: 'Lámparas', foto: '312-0' },
  { k: 'repisas', n: 'Repisas y orden', foto: '294-0' },
  { k: 'aros', n: 'Aros y pins', foto: '69-0' },
  { k: 'cosplay', n: 'Cosplay', foto: '194-0' },
  { k: 'maceteros', n: 'Maceteros', foto: '299-0' },
  { k: 'playa', n: 'Playa y verano', foto: '128-0' },
  { k: 'regalos', n: 'Marcos y regalos', foto: '302-0' },
];

const PLA = 'PLA', AROS = 'PLA y gancho de acero quirúrgico', PETG = 'PETG';
export const COLORES = {
  naranjo: ['Naranjo', '#ff5a2b'], verde: ['Verde oliva', '#5f7a35'], violeta: ['Violeta', '#7c37fe'], negro: ['Negro', '#1b1a20'],
  hueso: ['Blanco hueso', '#efe7d8'], salvia: ['Salvia', '#a9a87c'], terracota: ['Terracota', '#b5532f'], rosado: ['Rosado', '#e8447c'],
  blanco: ['Blanco', '#f6f4f1'], rojo: ['Rojo', '#c81f2d'], celeste: ['Celeste', '#5cc3e6'], gris: ['Gris', '#7f7c78'],
};
const c = (...k) => k;

export const PIEZAS = [
  // Raviolini
  { id: 261, n: 'Lámpara Airform', t: 'raviolini', u: 'lamparas', p: 15990, f: 1, m: 'airform', d: [15, 15, 21.5], dias: 3, mat: PLA, col: c('naranjo', 'verde', 'violeta', 'negro'), txt: 'Pantalla de gajos inflados sobre una base de color. Encendida, la luz se reparte pareja y no se ve la ampolleta.' },
  { id: 257, n: 'Lámpara Elumara', t: 'raviolini', u: 'lamparas', p: 15990, f: 1, m: 'elumara', d: [18, 18, 21], dias: 3, mat: PLA, col: c('salvia', 'terracota', 'negro', 'hueso'), txt: 'Pantalla de estrías que giran alrededor, abierta arriba. La base imita una piedra redondeada.' },
  { id: 312, n: 'Lámpara Lantern', t: 'raviolini', u: 'lamparas', p: 15990, f: 1, m: 'lantern', d: [20, 20, 16], dias: 3, mat: PLA, col: c('negro', 'terracota'), txt: 'Farol bajo de inspiración japonesa, con costillas horizontales. Para el velador o una repisa.' },
  { id: 287, n: 'Lámpara Mush', t: 'raviolini', u: 'lamparas', p: 13990, f: 1, m: 'mush', d: [20, 20, 25], dias: 3, mat: PLA, col: c('hueso', 'terracota', 'salvia', 'rosado'), txt: 'Un hongo plisado de dos piezas. Se imprime de un solo color y la pantalla se saca para cambiar la ampolleta.' },
  { id: 254, n: 'Lámpara Shoji', t: 'raviolini', u: 'lamparas', p: 15990, f: 1, d: [11, 11, 18], dias: 3, mat: PLA, col: c('blanco', 'hueso'), txt: 'Un cubo alto de paredes estriadas, con base oscura. Luz tibia para leer.' },
  { id: 284, n: 'Lámpara Japan', t: 'raviolini', u: 'lamparas', p: 12990, f: 1, d: [12, 12, 24], dias: 3, mat: PLA, col: c('hueso', 'blanco'), txt: 'Cilindro plisado sostenido por tres patas negras que se arman a presión.' },
  { id: 294, n: 'Repisa portallaves Arco', t: 'raviolini', u: 'repisas', p: 12990, f: 1, d: [28, 9, 24], dias: 2, mat: PLA, col: c('gris', 'hueso', 'negro'), txt: 'Respaldo de arco estriado, una repisa para lo del bolsillo y seis ganchos para las llaves.' },
  { id: 228, n: 'Repisa portallaves', t: 'raviolini', u: 'repisas', p: 12990, f: 1, d: [30, 10, 20], dias: 2, mat: PLA, col: c('hueso', 'gris'), txt: 'Tres arcos superpuestos y una repisa con ganchos para la entrada de la casa.' },
  { id: 230, n: 'Repisa decorativa ovalada', t: 'raviolini', u: 'repisas', p: 9990, f: 1, d: [16, 10, 34], dias: 2, mat: PLA, col: c('hueso', 'terracota'), txt: 'Óvalo de líneas con una repisa chica al medio, para una planta o un perfume.' },
  { id: 259, n: 'Estante de escritorio con cajones', t: 'raviolini', u: 'repisas', p: 12990, f: 1, d: [18, 13, 25], dias: 4, mat: PLA, col: c('blanco', 'rosado'), txt: 'Un arco con dos cajones, dos nichos y espacio arriba para lo que usas todos los días.' },
  { id: 290, n: 'Mini locker organizador', t: 'raviolini', u: 'repisas', p: 12990, f: 1, d: [10, 9, 17], dias: 4, mat: PLA, col: c('rosado', 'naranjo', 'celeste'), txt: 'Un casillero de colegio en miniatura, con puerta, repisa y cajón.' },
  { id: 263, n: 'Organizador Corazón', t: 'raviolini', u: 'repisas', p: 5990, f: 1, d: [16, 9, 10], dias: 0, mat: PLA, col: c('rosado', 'rojo', 'blanco'), txt: 'Tres compartimentos para brochas, labiales o lápices, con forma de corazón.' },
  { id: 252, n: 'Repisas de hongo, set de 3', t: 'raviolini', u: 'repisas', p: 19990, f: 1, d: [16, 12, 7], dias: 3, mat: PLA, col: c('blanco', 'hueso'), txt: 'Tres repisas de pared con forma de hongo ostra. Se atornillan y el tornillo no se ve.' },
  { id: 297, n: 'Estante Frutilla', t: 'raviolini', u: 'repisas', p: 11990, f: 1, d: [20, 7, 24], dias: 3, mat: PLA, col: c('rojo', 'rosado'), txt: 'Una frutilla con tres repisas de borde ondulado, para miniaturas o esmaltes.' },
  { id: 208, n: 'Estante de nubes para figuras', t: 'raviolini', u: 'repisas', p: 9990, f: 1, d: [17, 6, 23], dias: 3, mat: PLA, col: c('blanco'), txt: 'Un arco con cuatro nubes a distinta altura, hecho para figuras de colección chicas.' },
  { id: 235, n: 'Exhibidor Estrella', t: 'raviolini', u: 'repisas', p: 8990, f: 1, d: [22, 6, 21], dias: 2, mat: PLA, col: c('blanco', 'hueso'), txt: 'Marco de estrella con una luna colgando, para mostrar tus figuras favoritas.' },
  { id: 305, n: 'Lapicero Sacapuntas', t: 'raviolini', u: 'repisas', p: 6990, f: 1, d: [8, 7, 14], dias: 0, mat: PLA, col: c('naranjo', 'celeste', 'verde'), txt: 'Un sacapuntas gigante que guarda los lápices. La tapa es la viruta.' },
  { id: 314, n: 'Gancho Trasero de Gato', t: 'raviolini', u: 'repisas', p: 4990, f: 1, d: [5, 8, 12], dias: 0, mat: PLA, col: c('gris', 'negro', 'naranjo'), txt: 'La cola es el gancho. Aguanta un bolso o una chaqueta, y se atornilla a la pared.' },
  { id: 299, n: 'Macetero Luna', t: 'raviolini', u: 'maceteros', p: 8990, f: 1, m: 'luna', d: [20, 7, 21], dias: 2, mat: PLA, col: c('negro', 'hueso', 'violeta', 'terracota'), txt: 'Una luna que se para sola y sostiene una suculenta chica en la curva.' },
  { id: 224, n: 'Macetero Tote Bag', t: 'raviolini', u: 'maceteros', p: 9990, f: 1, d: [15, 9, 15], dias: 2, mat: PLA, col: c('hueso', 'rosado', 'celeste'), txt: 'Un bolso de género que en realidad es rígido, con las asas caídas y espacio para la maceta.' },
  { id: 302, n: 'Marco para punto cruz', t: 'raviolini', u: 'regalos', p: 5990, f: 1, d: [14, 1, 19], dias: 0, mat: PLA, col: c('rosado', 'blanco', 'violeta'), txt: 'Un marco barroco con la rejilla lista: se borda directo sobre el plástico.' },
  { id: 278, n: 'Marco Polaroid Frutilla', t: 'raviolini', u: 'regalos', p: 5990, f: 1, d: [11, 4, 14], dias: 0, mat: PLA, col: c('rosado', 'rojo'), txt: 'Para una foto instantánea o una photocard. La foto entra por detrás.' },
  { id: 309, n: 'Marco Polaroid Naranja', t: 'raviolini', u: 'regalos', p: 5990, f: 1, d: [12, 4, 13], dias: 0, mat: PLA, col: c('naranjo'), txt: 'El mismo marco, en versión naranja con hoja.' },
  { id: 232, n: 'Sujetabotella Conejo', t: 'raviolini', u: 'regalos', p: 9990, f: 1, d: [17, 9, 12], dias: 3, mat: PLA, col: c('gris', 'hueso', 'terracota'), txt: 'Un conejo de espaldas que sostiene una botella chica mientras se la toma.' },

  // 3DITEMS
  { id: 194, n: 'Media máscara Oni', t: 'items', u: 'cosplay', p: 24990, a: 39990, f: 1, m: 'oni', d: [19.3, 13.3, 12.9], dias: 5, mat: PLA, col: c('rojo', 'negro', 'violeta'), txt: 'Demonio japonés con colmillos y dientes a la vista. Va en dos partes, superior e inferior, para que calce mejor.' },
  { id: 197, n: 'Máscara de hockey, Viernes 13', t: 'items', u: 'cosplay', p: 24990, a: 44990, f: 1, m: 'hockey', d: [16.8, 8.8, 22.1], dias: 5, mat: PLA, col: c('hueso', 'negro'), txt: 'La máscara de Jason a tamaño real, con sus perforaciones, sus marcas y la sujeción en negro.' },
  { id: 191, n: 'Lentes de marco impreso', t: 'items', u: 'cosplay', p: 24990, a: 49000, f: 1, m: 'lentes', d: [15.5, 14.8, 5], dias: 2, mat: PLA, col: c('negro', 'blanco', 'rojo'), txt: 'Marco sin cristales, para usar de accesorio. Las patillas van en gris.' },
  { id: 104, n: 'Behelit abierto', t: 'items', u: 'cosplay', p: 9990, a: 15990, f: 2, d: [3, 3, 4.5], dias: 2, mat: PLA, txt: 'Colgante de Berserk con los ojos abiertos, pintado a mano y con cordón.' },
  { id: 102, n: 'Behelit cerrado', t: 'items', u: 'cosplay', p: 6990, a: 9990, f: 2, d: [3, 3, 4.5], dias: 2, mat: PLA, txt: 'El mismo colgante, con las facciones desordenadas y los ojos cerrados.' },
  { id: 106, n: 'Dedo de Sukuna', t: 'items', u: 'cosplay', p: 9990, a: 16990, f: 1, d: [2, 2, 9], dias: 2, mat: PLA, txt: 'Colgante de Jujutsu Kaisen, pintado a mano, con cadena.' },
  { id: 113, n: 'Macetero Cabeza de Jack', t: 'items', u: 'maceteros', p: 6990, f: 6, d: [9, 9, 9], dias: 2, mat: PLA, op: ['Feliz', 'Triste', 'Enojado', 'Malvado'], opn: 'Expresión', txt: 'Jack Skellington con cuatro caras distintas. Para una suculenta o para lápices.' },

  // Aritos 3D
  { id: 183, n: 'Piratas Heart', t: 'aritos', u: 'aros', p: 2490, hasta: 4990, f: 0, m: 'pirata', d: [1.5, .2, 1.5], dias: 0, mat: AROS, op: ['Pin', 'Un aro', 'Par de aros', 'Llavero'], opp: [2490, 2990, 4990, 4990], opn: 'Formato', txt: 'El emblema de la tripulación de Law, de One Piece. Elige cómo llevarlo.' },
  { id: 204, n: 'Peach, aro colgante', t: 'aritos', u: 'aros', p: 6990, a: 9990, f: 0, m: 'peach', d: [2.1, 1.7, 3.8], dias: 2, mat: AROS, op: ['Un aro', 'Par'], opp: [6990, 11990], opn: 'Cantidad', txt: 'La princesa Peach en miniatura, a todo color.' },
  { id: 47, n: 'Finn el Humano chibi', t: 'aritos', u: 'aros', p: 2990, f: 2, d: [3, .3, 3], dias: 0, mat: AROS, txt: 'El par. Finn, de Hora de Aventura, en versión chibi.' },
  { id: 56, n: 'Jake el Perro chibi', t: 'aritos', u: 'aros', p: 2990, a: 6990, f: 2, d: [3, .3, 3], dias: 0, mat: AROS, txt: 'El par. Jake, de Hora de Aventura, en versión chibi.' },
  { id: 58, n: 'Dulce Princesa chibi', t: 'aritos', u: 'aros', p: 2990, a: 6990, f: 2, d: [3, .3, 3], dias: 0, mat: AROS, txt: 'El par. La Dulce Princesa, de Hora de Aventura, en versión chibi.' },
  { id: 60, n: 'Marceline chibi', t: 'aritos', u: 'aros', p: 2990, a: 6990, f: 2, d: [3, .3, 3], dias: 0, mat: AROS, txt: 'El par. Marceline, de Hora de Aventura, en versión chibi.' },

  // Sanrio
  { id: 67, n: 'My Melody Fantasma', t: 'sanrio', u: 'aros', p: 4990, a: 6990, f: 1, d: [3.4, .3, 3.6], dias: 2, mat: AROS, txt: 'El par. My Melody disfrazada de fantasma, con cinta de calavera.' },
  { id: 69, n: 'Pompompurin Mago', t: 'sanrio', u: 'aros', p: 5990, f: 1, d: [3.4, .3, 3.8], dias: 2, mat: AROS, txt: 'El par. Pompompurin con sombrero de mago y varita.' },
  { id: 65, n: 'Pompompurin Cupido', t: 'sanrio', u: 'aros', p: 4990, f: 1, d: [3.4, .3, 3.6], dias: 2, mat: AROS, txt: 'El par. Pompompurin con alas y corazones.' },
  { id: 63, n: 'Hello Kitty', t: 'sanrio', u: 'aros', p: 4990, f: 1, d: [2.8, .3, 3.6], dias: 2, mat: AROS, txt: 'El par. La clásica, con su lazo rosado.' },

  // EPIC 3D
  { id: 125, n: 'Soportes para toalla, pack de 8', t: 'epic', u: 'playa', p: 14990, a: 19990, f: 3, d: [3, 3, 14], dias: 0, mat: PETG, col: c('blanco', 'rojo', 'celeste', 'verde', 'naranjo'), txt: 'Se clavan en la arena y la toalla deja de volarse. Dos toallas por pack.' },
  { id: 128, n: 'Barco para la arena', t: 'epic', u: 'playa', p: 4990, f: 1, d: [12, 7, 8], dias: 0, mat: PETG, col: c('celeste', 'rojo'), txt: 'Un molde con forma de barco, para jugar en la orilla.' },
  { id: 132, n: 'Soportes de cinturón para lata, 3 unidades', t: 'epic', u: 'playa', p: 11990, f: 3, d: [8, 9, 11], dias: 0, mat: PETG, col: c('negro', 'rojo'), txt: 'La lata de 350 cc va colgada del pantalón y quedan las dos manos libres.' },
  { id: 134, n: 'Soporte para paleta', t: 'epic', u: 'playa', p: 6990, f: 1, d: [6, 6, 8], dias: 0, mat: PETG, col: c('celeste', 'naranjo'), txt: 'Recibe lo que se derrite y deja parar la paleta en la mesa.' },
  { id: 136, n: 'Funda de lata para la playa', t: 'epic', u: 'playa', p: 9990, f: 1, d: [8, 8, 13], dias: 0, mat: PETG, col: c('rojo', 'verde'), txt: 'La punta se entierra y la lata queda firme, sin arena.' },
  { id: 138, n: 'Mango para lata', t: 'epic', u: 'playa', p: 6990, f: 1, d: [12, 7, 11], dias: 0, mat: PETG, col: c('blanco', 'naranjo'), txt: 'Le pone un asa a cualquier lata de 350 cc.' },
];

export const FESTIVOS = ['2026-12-25', '2027-01-01', '2027-04-02', '2027-05-01', '2027-05-21'];

// Planes de ejemplo: falta confirmarlos. com = comisión en %, con lo que cobra Mercado Pago incluido.
export const PLANES = [
  { k: 'inicio', n: 'Inicio', mes: 0, piezas: 10, com: 15, txt: 'Para probar sin gastar.' },
  { k: 'taller', n: 'Taller', mes: 9990, piezas: 40, com: 12, txt: 'Para quien ya vende todos los meses.' },
  { k: 'fabrica', n: 'Fábrica', mes: 24990, piezas: 120, com: 10, txt: 'Para varias impresoras y catálogo grande.' },
];
