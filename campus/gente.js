// SPDX-License-Identifier: AGPL-3.0-or-later
// La gente del campus (ADR 0005): quien visita el campus ve a las demás personas que lo están visitando, como figuras
// de colores en la plaza, las calles, los pasillos y las aulas, y un rótulo dice cuántas hay.
// Cada pocos segundos el navegador dice a servidor/gente.php (en bilateria.org) en qué sitio está, con un número al
// azar que se inventa en cada visita, y recibe quién más hay en ese sitio. Sin nombres, sin cookies y sin guardar nada.
// campus.js llama a «genteDelCampus» y le da «sitio()», que dice dónde está quien mira y en qué escena se dibuja.
window.genteDelCampus = (campus) => {
  'use strict';
  const SERVIDOR = 'https://bilateria.org/app/vce-campus/gente.php';
  const CLAVE = 'campus-gente'; // lo único que se recuerda en el navegador: «no», si se ha pedido no ver ni ser visto
  const REPOSO = 180000;        // sin tocar nada tres minutos, se deja de avisar: quien se ha ido a otra cosa no cuenta
  const TOPE = innerWidth < 700 ? 8 : 12; // cuántas figuras se dibujan a la vez
  const boton = document.querySelector('#gente'), info = document.querySelector('#gente-info');
  if (!boton || !info) return;
  const texto = boton.querySelector('span'), cuantos = info.querySelector('#gente-cuantos'), cambia = info.querySelector('#gente-cambia');

  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const recuerda = (valor) => { try { if (valor) localStorage.setItem(CLAVE, valor); else localStorage.removeItem(CLAVE); } catch { /* sin almacén, vale para esta visita */ } };
  let activo = true;
  try { activo = localStorage.getItem(CLAVE) !== 'no'; } catch { /* sin almacén */ }
  let total = 0, otros = [], idas = [], sitioEnviado = '', reloj = 0, fallos = 0, dormido = false, ultima = Date.now(), enCurso = false;

  // ───── El rótulo: cuánta gente hay. En la plaza lo dice entero; en lo demás, solo el número ─────
  const T = window.TEXTOS?.T || ((k, d) => k); // los textos, en el idioma elegido (textos.js)
  const frase = (n) => (n > 1 ? T('gente_n', { n }) : T('gente_solo'));
  const ponRotulo = () => {
    const s = lee();
    boton.hidden = false;
    boton.classList.toggle('apagado', !activo);
    boton.classList.toggle('largo', !!s && s.tipo === 'plaza' && activo && total > 0);
    const dice = !activo ? T('gente_oculta') : total ? frase(total) : T('gente_nose');
    texto.textContent = !activo || !total ? '' : s && s.tipo === 'plaza' ? frase(total) : String(total);
    boton.setAttribute('aria-label', dice + '. ' + T('saber_mas')); boton.title = dice;
    cuantos.textContent = !activo ? T('gente_cuantos_no') : total > 1 ? T('gente_cuantos_n', { n: total }) : total ? T('gente_cuantos_solo') : T('gente_cuantos_nose');
    cambia.textContent = T(activo ? 'gente_no' : 'gente_si');
  };

  // ───── Las figuras (1.28.0): las personas de IES Bilateria, cada una dibujada una sola vez en un lienzo pequeño de
  // tamaño fijo, con el contorno oscuro del resto de los dibujos del campus. Un dibujo a la medida de la pantalla
  // reservaría cerca de 1 MB por figura en un móvil denso; el lienzo fijo, unos 0,2, y el navegador mueve una pieza por
  // figura en lugar de unas 50 (ADR 0005). La figura está siempre de cara a quien la ve, y desde la 1.34.0 se dibuja de
  // frente si esa persona le tiene en su pantalla y de espaldas si no. Cada persona sale distinta de las demás
  // y siempre igual para todo el mundo: su semilla son las primeras cifras de su número
  const ROPA = ['#e8695d', '#f2b632', '#58b89a', '#5aa3dc', '#a48be0', '#f08a4b', '#d1568a', '#7fb24a', '#fffdf4', '#3b8f8a'];
  const PIERNAS = ['#3b4a6b', '#5a4632', '#2f6f6f', '#6b5a7a', '#47557a', '#7a4a3a'];
  const PIEL = ['#f6d3b3', '#e8b98f', '#c98f62', '#a06a43', '#6f4a2f'];
  const PELO = ['#2a1d14', '#5a3a1e', '#b8792e', '#d9d2c4', '#3a2a4a', '#8a2f2f'];
  const TRAZO = '#1d2b4a';
  const azar = (semilla) => {
    let a = 2166136261; for (const ch of String(semilla)) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
    return (min = 0, max = 1) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return min + (max - min) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); };
  };
  const TINTA = '#23304f'; // los ojos y las gafas
  const oscuro = (hex, f = 0.82) => '#' + [1, 3, 5].map((n) => Math.round(parseInt(hex.slice(n, n + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const rc = (x, y, w, h, color, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"${rx ? ` rx="${rx}"` : ''}/>`;
  const ci = (x, y, radio, color) => `<circle cx="${x}" cy="${y}" r="${radio}" fill="${color}"/>`;
  const el = (x, y, rx, ry, color) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
  const pa = (d, color) => `<path d="${d}" fill="${color}"/>`;
  const li = (d, color, ancho = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // La persona de IES Bilateria (jjdeharo.github.io, dibujos/piezas.mjs), de frente y con falda si toca. El origen son
  // los pies y mide unas 120 unidades
  const persona = ({ piel, pelo, peinado, ropa, pantalon, falda, zapato, gafas, barba, bi, bd }) => {
    const brazo = (b, lado) => li(`M${lado * 14} -82Q${b[0]} ${b[1]} ${b[2]} ${b[3]}`, oscuro(ropa), 9.5) + ci(b[2], b[3], 5.4, piel);
    const pierna = falda ? piel : pantalon, grueso = falda ? 9 : 12.5;
    const piernas = li('M-7 -46V-6', pierna, grueso) + li('M7 -46V-6', pierna, grueso) + rc(-17, -8, 16, 8, zapato, 4) + rc(1, -8, 16, 8, zapato, 4)
      + (falda ? pa('M-15-50H15L20-24Q0-20-20-24z', pantalon) : '');
    const detras = { melena: pa('M-17-106C-20-84-19-72-16-66H16C19-72 20-84 17-106z', pelo), coleta: pa('M-10-112C-26-112-28-92-22-78C-18-88-16-96-8-100z', pelo),
      mono: ci(0, -124, 8, pelo), rizado: [[-13, -112], [13, -112], [-15, -100], [15, -100], [0, -119], [-9, -118], [9, -118]].map(([a, b]) => ci(a, b, 8, pelo)).join('') }[peinado] || '';
    const delante = { corto: pa('M-14.5-101Q-16-118 0-118.5T14.5-101Q12-109 4-109.5Q-6-110-10-106Q-13-104-14.5-101z', pelo),
      melena: pa('M-15-98Q-18-119 0-119T15-98Q12-108 4-110Q-8-108-15-98z', pelo), coleta: pa('M-14.5-101Q-16-119 0-119T14.5-101Q8-110-2-110Q-11-109-14.5-101z', pelo),
      mono: pa('M-14.5-101Q-16-119 0-119T14.5-101Q8-111 0-111T-14.5-101z', pelo), rizado: pa('M-14-103Q-14-118 0-118T14-103Q8-110 0-109T-14-103z', pelo),
      flequillo: pa('M-15-96Q-18-119 0-119T15-96L13-104H-13z', pelo) }[peinado] || '';
    const cara = ci(-5, -101, 1.7, TINTA) + ci(5, -101, 1.7, TINTA) + li('M-4 -94.5q4 3.5 8 0', '#8c3b35', 1.8)
      + (barba ? pa('M-14-100Q-14-84 0-84T14-100Q11-92 6-95Q0-98-6-95Q-11-92-14-100z', pelo) + li('M-3 -91q3 2 6 0', '#f3d9c8', 1.6) : '')
      + (gafas ? `<g fill="none" stroke="${TINTA}" stroke-width="1.5"><circle cx="-5.5" cy="-101" r="4.3"/><circle cx="5.5" cy="-101" r="4.3"/><path d="M-1.2-101h2.4"/></g>` : '');
    return detras + piernas + rc(-4.5, -92, 9, 9, oscuro(piel)) + pa('M-17-74Q-17-88-5-88H5Q17-88 17-74L15-42H-15z', ropa)
      + el(0, -101, 14, 15, piel) + ci(-14, -100, 3, piel) + ci(14, -100, 3, piel) + cara + delante + brazo(bi, -1) + brazo(bd, 1);
  };
  // La misma persona de espaldas (1.34.0): sin cara, con el pelo por detrás y los brazos cambiados de lado. Sale así
  // cuando no tiene a quien mira en su pantalla, para que se sepa si te ve o no
  const espalda = ({ piel, pelo, peinado, ropa, pantalon, falda, zapato, bi, bd }) => {
    const brazo = (b, lado) => li(`M${lado * 14} -82Q${b[0]} ${b[1]} ${b[2]} ${b[3]}`, oscuro(ropa), 9.5) + ci(b[2], b[3], 5.4, piel);
    const espejo = (b) => [-b[0], b[1], -b[2], b[3]];
    const pierna = falda ? piel : pantalon, grueso = falda ? 9 : 12.5;
    const piernas = li('M-7 -46V-6', pierna, grueso) + li('M7 -46V-6', pierna, grueso) + rc(-17, -8, 16, 8, zapato, 4) + rc(1, -8, 16, 8, zapato, 4)
      + (falda ? pa('M-15-50H15L20-24Q0-20-20-24z', pantalon) : '');
    const casquete = pa('M-14.8-98Q-16-118.5 0-118.5T14.8-98Q14.5-90 8-88.5H-8Q-14.5-90-14.8-98z', pelo);
    const pelos = { corto: casquete, flequillo: casquete,
      melena: pa('M-16-100Q-19-119.5 0-119.5T16-100C18-86 19-74 16-66H-16C-19-74-18-86-16-100z', pelo),
      coleta: casquete + pa('M10-112C26-112 28-92 22-78C18-88 16-96 8-100z', pelo),
      mono: casquete + ci(0, -124, 8, pelo),
      rizado: [[-13, -112], [13, -112], [-15, -100], [15, -100], [0, -119], [-9, -118], [9, -118], [-10, -100], [10, -100], [0, -106], [-6, -93], [6, -93], [0, -96]].map(([a, b]) => ci(a, b, 8, pelo)).join(''),
      calvo: pa('M-14.3-103Q0-101.5 14.3-103Q14-88.5 0-86.5Q-14-88.5-14.3-103z', pelo) }[peinado] || casquete;
    return piernas + rc(-4.5, -92, 9, 9, piel) + pa('M-17-74Q-17-88-5-88H5Q17-88 17-74L15-42H-15z', ropa) + li('M0 -86V-46', oscuro(ropa), 1.4)
      + el(0, -101, 14, 15, piel) + ci(-14, -100, 3, piel) + ci(14, -100, 3, piel) + pelos + brazo(espejo(bd), -1) + brazo(espejo(bi), 1);
  };
  // Lo que ocupa el dibujo, con margen para el contorno, y los píxeles del lienzo por unidad: 170 × 350 por figura
  const VB = { x: -34, y: -136, w: 68, h: 140 }, KPX = 2.5, GROSOR = 1.5;
  const PEINADOS = ['corto', 'corto', 'melena', 'melena', 'coleta', 'mono', 'rizado', 'flequillo', 'calvo'];
  // Se dibuja en un taller común a todas y se pasa al lienzo de la figura sin copia: así cada una guarda una sola imagen.
  // Sin OffscreenCanvas (navegadores antiguos), con un lienzo normal y una copia
  let taller = null, silueta = null;
  const lienzoAparte = (W, H) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }));
  const pintaFigura = (lienzo, img) => {
    const W = lienzo.width, H = lienzo.height;
    if (!taller) { taller = lienzoAparte(W, H); silueta = lienzoAparte(W, H); }
    const gt = taller.getContext('2d'), gs = silueta.getContext('2d');
    gt.clearRect(0, 0, W, H);
    // El contorno: la silueta, en el color del trazo, desplazada un poco alrededor
    gs.globalCompositeOperation = 'source-over'; gs.clearRect(0, 0, W, H); gs.drawImage(img, 0, 0, W, H);
    gs.globalCompositeOperation = 'source-in'; gs.fillStyle = TRAZO; gs.fillRect(0, 0, W, H);
    const b = KPX * GROSOR;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; gt.drawImage(silueta, Math.cos(a) * b, Math.sin(a) * b); }
    gt.drawImage(img, 0, 0, W, H);
    if (taller.transferToImageBitmap) lienzo.getContext('bitmaprenderer').transferFromImageBitmap(taller.transferToImageBitmap());
    else lienzo.getContext('2d').drawImage(taller, 0, 0);
  };
  // Parpadear, solo si quien mira no ha pedido movimiento reducido, no está en el modo de reserva y el equipo no va justo
  const PARPADEA = !matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]seguro/.test(location.search)
    && !(navigator.deviceMemory && navigator.deviceMemory <= 2) && !(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  const figuras = new Map(); // de cada persona: su figura, dónde está y sus rasgos
  const hazFigura = (quien, ojos) => {
    const r = azar(quien), h = ojos * r(0.98, 1.13);
    const elige = (lista) => lista[Math.floor(r(0, lista.length))];
    const peinado = elige(PEINADOS), falda = r() < 0.25;
    const rasgos = { piel: elige(PIEL), pelo: elige(PELO), peinado, ropa: elige(ROPA), pantalon: elige(PIERNAS), falda,
      zapato: elige(['#2a2a35', '#5a3a1e', '#7a2f2f', '#e8e8ee']), gafas: r() < 0.22, barba: !falda && (peinado === 'corto' || peinado === 'calvo') && r() < 0.35,
      bi: [-22 - r(0, 3), -66, -20 - r(0, 3), -46 + r(-2, 2)], bd: [22 + r(0, 3), -66, 20 + r(0, 3), -46 + r(-2, 2)] };
    const e = document.createElement('div'), cara = document.createElement('div');
    e.className = 'figura nueva'; e.setAttribute('aria-hidden', 'true'); cara.className = 'cara-figura'; e.append(cara);
    const u = h / 120; // píxeles de la escena por unidad del dibujo
    const marco = document.createElement('i'), lienzo = document.createElement('canvas');
    lienzo.width = Math.round(VB.w * KPX); lienzo.height = Math.round(VB.h * KPX);
    marco.style.cssText = `width:${Math.round(VB.w * u)}px;height:${Math.round(VB.h * u)}px;transform:translate3d(${Math.round(VB.x * u)}px, ${Math.round(VB.y * u)}px, 1px)`;
    marco.append(lienzo); cara.append(marco);
    // Los ojos parpadean de vez en cuando, cada figura a su ritmo: un párpado liso del color de la piel tapa cada ojo un
    // instante, sin animación, que es lo que menos cuesta (no con movimiento reducido ni en equipos justos)
    if (PARPADEA) for (const lado of [-1, 1]) {
      const v = document.createElement('i'), t = Math.max(2, Math.round(4.4 * u));
      v.className = 'parpado'; v.style.cssText = `width:${t}px;height:${t}px;background:${rasgos.piel};transform:translate3d(${Math.round((lado * 5 - 2.2) * u)}px, ${Math.round(-103.2 * u)}px, 3px)`;
      cara.append(v);
    }
    return { e, cara, ojos, h, r, lienzo, rasgos, espaldas: null, vez: 0, parpadeo: performance.now() + r(1000, 6000) };
  };
  // De frente o de espaldas: se vuelve a pintar el mismo lienzo, así cada figura sigue guardando una sola imagen
  // («vez»: si entretanto se ha vuelto a girar, este dibujo ya no vale y no se pinta)
  const dibuja = (f, vez, luego) => {
    const img = new Image(), { lienzo } = f;
    img.onload = () => { if (vez !== f.vez) return; pintaFigura(lienzo, img); luego?.(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" width="${lienzo.width}" height="${lienzo.height}">${(f.espaldas ? espalda : persona)(f.rasgos)}</svg>`);
  };
  // Darse la vuelta: la figura se estrecha hasta ser una raya, cambia de cara y se vuelve a ensanchar
  const vuelve = (f, espaldas) => {
    if (f.espaldas === espaldas) return;
    const vez = ++f.vez, primera = f.espaldas === null;
    f.espaldas = espaldas; f.e.classList.toggle('de-espaldas', espaldas);
    if (primera || QUIETO.matches || f.e.classList.contains('nueva') || f.e.classList.contains('oculto') || !f.e.isConnected) { f.lienzo.style.transform = ''; dibuja(f, vez); return; }
    f.lienzo.style.transform = 'scaleX(0)';
    setTimeout(() => { if (vez === f.vez) dibuja(f, vez, () => { f.lienzo.style.transform = ''; }); }, 160);
  };
  // Un solo reloj para todas: a quien le toca, cierra los ojos un instante; entre parpadeo y parpadeo no hay nada en marcha
  if (PARPADEA) setInterval(() => {
    if (document.hidden) return;
    const ahora = performance.now();
    for (const f of figuras.values()) {
      if (ahora < f.parpadeo) continue;
      f.parpadeo = ahora + 4000 + Math.random() * 5000;
      if (f.e.classList.contains('oculto')) continue;
      f.e.classList.add('parpadeo'); setTimeout(() => f.e.classList.remove('parpadeo'), 200);
    }
  }, 300);
  // ───── La nubecilla: quien llega a un sitio o se va de él aparece o desaparece dentro de una nube que se hincha y se
  // desvanece en medio segundo; dentro del mismo sitio, en cambio, se desliza hasta su nuevo sitio. Sin animaciones si
  // quien mira las ha pedido reducidas. Son unos pocos círculos lisos que duran lo que la animación ─────
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
  const NUBE = 650; // lo que dura, en milisegundos
  const nube = (f) => {
    const piezas = [];
    for (let k = 0; k < 7; k++) {
      const d = Math.round(f.h * (0.26 + Math.random() * 0.18)), x = (Math.random() - 0.5) * 0.5 * f.h, y = -f.h * (0.1 + Math.random() * 0.85);
      const b = document.createElement('b');
      b.className = 'nube';
      b.style.cssText = `width:${d}px;height:${d}px;left:${Math.round(x - d / 2)}px;top:${Math.round(y - d / 2)}px;background:${k % 2 ? '#dfe6f2' : '#fffdf4'};animation-delay:${Math.round(Math.random() * 110)}ms`;
      piezas.push(b);
    }
    f.cara.append(...piezas);
    setTimeout(() => { for (const b of piezas) b.remove(); }, NUBE + 150);
  };
  // Quitar la figura de alguien: si ha entrado por una puerta de este corredor, anda hasta ella y se desvanece en ella
  // («puerta»: dónde está); si se ha ido de otra forma, con nube; sin nada si es quien mira el que cambia de sitio
  const quita = (quien, seVa = false, puerta = '') => {
    const f = figuras.get(quien);
    figuras.delete(quien);
    if (!f) return;
    if (!seVa || QUIETO.matches || f.e.classList.contains('oculto') || !f.e.isConnected) { f.e.remove(); return; }
    if (puerta) {
      f.e.classList.remove('llega', 'por-puerta'); f.e.classList.add('a-la-puerta'); f.e.style.transform = puerta;
      setTimeout(() => { f.e.classList.add('se-va'); setTimeout(() => f.e.remove(), 450); }, 1700);
      return;
    }
    f.e.classList.remove('llega'); f.e.classList.add('se-va'); nube(f);
    setTimeout(() => f.e.remove(), NUBE + 150);
  };
  const vacia = () => { for (const k of [...figuras.keys()]) quita(k); };
  let llegoYo = true; // quien mira acaba de entrar en el sitio: los que ya estaban no llegan, están

  const lee = () => { try { return campus.sitio(); } catch { return null; } };
  // La puerta de este corredor por la que se va a otro sitio: en la calle de un nivel (calle-<nivel>), la de cada edificio
  // (p-<nivel>-<edificio>); en el pasillo de un edificio, la de cada aula (a-<nivel>-<edificio>-<aula>). -1 si a ese sitio no
  // se va por una puerta de aquí
  const puertaDe = (s, otro) => {
    if (!s || s.tipo !== 'corredor' || !otro) return -1;
    const pre = 'p-' + s.nivel + '-';
    if (s.id.startsWith('calle-') && otro.startsWith(pre)) return s.anclas.indexOf(otro.slice(pre.length));
    if (s.id.startsWith('p-') && otro.startsWith('a-' + s.id.slice(2) + '-')) return s.anclas.indexOf(otro.slice(s.id.length + 1));
    return -1;
  };
  // Dónde queda esa puerta, a ras de la pared, como en campus.js al entrar por ella
  const enPuerta = (s, j) => `translate3d(${Math.round((j % 2 ? 1 : -1) * (s.ancho / 2 - 30))}px, ${Math.round(s.suelo)}px, ${-Math.round(s.zDe(j))}px)`;
  // Dónde va la figura de cada persona en la escena en la que se está. Nadie queda justo donde está quien mira:
  // en la plaza, cada figura va a unos pasos de donde está su persona, hacia el poste; en una calle o un pasillo, unos pasos más adelante
  const coloca = (s, o, f) => {
    const [, ancla, x, z] = o, r = azar('sitio' + o[0]);
    if (s.tipo === 'plaza') {
      // La figura va hacia el poste desde donde está su persona, algo a un lado: así, quien llega a la plaza ve delante a quien acaba de llegar
      const haciaPoste = Math.atan2(-x, -s.D - z), ang = (Math.hypot(x, z + s.D) > 1 ? haciaPoste : 0) + r(-0.7, 0.7), rad = r(560, 900), m = 120;
      let px = Math.max(-s.P + m, Math.min(s.P - m, x + Math.sin(ang) * rad)), pz = Math.max(-s.D - s.P + m, Math.min(-s.D + s.P - m, z + Math.cos(ang) * rad));
      const d = Math.hypot(px, pz + s.D); // el poste está en medio
      if (d < 260) { const k = d ? 260 / d : 1; px = d ? px * k : 260; pz = -s.D + (d ? (pz + s.D) * k : 0); }
      // Nadie se queda entre la entrada y el poste, para no tapar sus carteles a quien llega
      if (pz > -s.D && Math.abs(px) < 340) px = (px < 0 ? -1 : 1) * r(340, 520);
      const g = s.giro * Math.PI / 180;
      f.t = `translate3d(${Math.round(px)}px, ${Math.round(s.suelo)}px, ${Math.round(pz)}px)`;
      f.visto = (px - s.x) * Math.sin(g) - (pz - s.z) * Math.cos(g) > 400;
      f.mira = -s.giro;
      return true;
    }
    if (s.tipo === 'corredor') {
      const j = s.anclas.indexOf(ancla);
      if (j < 0) return false; // está delante de un edificio o de un aula que en esta calle no sale
      const zf = Math.min(s.tope + 470, s.zDe(j) + z + r(520, 1000)), xf = (r() < 0.5 ? -1 : 1) * s.ancho * r(0.2, 0.36);
      const g = s.giro * Math.PI / 180;
      f.t = `translate3d(${Math.round(xf)}px, ${Math.round(s.suelo)}px, ${-Math.round(zf)}px)`;
      f.visto = xf * Math.sin(g) + (zf - s.z) * Math.cos(g) > 400;
      f.mira = -s.giro;
      return true;
    }
    // En un aula, cada persona está en un rincón de la pared que mira, pegada a él para tapar lo menos posible los cuadros
    const k = Math.max(0, s.paredDe(ancla)), angulo = (k + (r() < 0.5 ? -0.5 : 0.5) + r(-0.02, 0.02)) * s.alfa;
    f.t = `rotateY(${(-angulo).toFixed(2)}deg) translate3d(0px, ${Math.round(s.suelo)}px, ${-Math.round(s.R * r(0.93, 0.98))}px)`;
    f.visto = Math.cos((s.vista - angulo) * Math.PI / 180) > -0.09; f.mira = 0; // quien queda a la espalda no se dibuja
    return true;
  };
  const pinta = () => {
    const s = lee();
    if (!s || !activo || s.id !== sitioEnviado) { vacia(); return; }
    const vistos = new Set();
    for (const o of otros.slice(0, TOPE)) {
      const quien = o[0];
      let f = figuras.get(quien);
      if (f && Math.abs(f.ojos - s.ojos) > 2) { quita(quien); f = null; }
      let llega = false, puerta = -1;
      if (!f) { f = hazFigura(quien, s.ojos); figuras.set(quien, f); llega = !llegoYo; if (llega) puerta = puertaDe(s, o[4]); }
      if (!coloca(s, o, f)) { quita(quien); continue; }
      vistos.add(quien);
      if (f.e.parentNode !== s.mundo) { f.e.classList.add('nueva'); s.mundo.append(f.e); }
      if (puerta >= 0 && !QUIETO.matches) {
        // Quien sale de un edificio o de un aula aparece en su puerta y echa a andar hasta su sitio
        const g = f; g.andando = true; g.e.style.transform = enPuerta(s, puerta); g.e.classList.add('por-puerta');
        requestAnimationFrame(() => requestAnimationFrame(() => { g.e.classList.remove('nueva'); g.e.style.transform = g.t; g.andando = false; setTimeout(() => g.e.classList.remove('por-puerta'), 700); }));
      } else if (!f.andando && f.e.style.transform !== f.t) f.e.style.transform = f.t;
      const mira = `rotateY(${Math.round(f.mira)}deg)`;
      if (f.cara.style.transform !== mira) f.cara.style.transform = mira;
      f.e.classList.toggle('oculto', !f.visto);
      // o[5]: 1 si esa persona tiene tu figura en su pantalla, 0 si no; sin el dato (un campus de antes de la 1.34.0), de frente
      vuelve(f, o[5] === 0);
      if (llega && puerta < 0 && f.visto && !QUIETO.matches) { const g = f; g.e.classList.add('llega'); nube(g); setTimeout(() => g.e.classList.remove('llega'), NUBE + 150); }
      if (f.e.classList.contains('nueva')) requestAnimationFrame(() => requestAnimationFrame(() => f.e.classList.remove('nueva')));
    }
    // Quien ya no está en el sitio se ha ido (salvo si lo que falla es el servidor: entonces nadie se va, se deja de ver)
    for (const k of [...figuras.keys()]) {
      if (vistos.has(k)) continue;
      const ida = idas.find((x) => x[0] === k), j = ida ? puertaDe(s, ida[1]) : -1;
      quita(k, !fallos && !llegoYo, j >= 0 ? enPuerta(s, j) : '');
    }
    llegoYo = false;
  };

  // ───── Avisar de dónde se está y recibir quién más hay ─────
  // A quién se tiene en la pantalla (1.34.0): las figuras que se ven, aunque sea en parte, en el sitio que se ha avisado.
  // Se manda con cada aviso, y así esas personas te ven de frente y las demás, de espaldas
  const enPantalla = (s) => {
    if (s.id !== sitioEnviado) return [];
    const W = innerWidth, H = innerHeight, si = [];
    for (const [quien, f] of figuras) {
      if (!f.e.isConnected || !f.visto || f.e.classList.contains('se-va')) continue;
      const b = f.lienzo.getBoundingClientRect();
      if (b.width > 0 && b.right > 0 && b.left < W && b.bottom > 0 && b.top < H) si.push(quien);
    }
    return si;
  };
  const cuerpo = (s, fin) => {
    let ancla = s.ancla || '', x = s.x || 0, z = s.z || 0;
    if (s.tipo === 'corredor') {
      // En una calle o un pasillo se dice delante de qué puerta se está y a qué distancia: la misma calle, con otro nivel, tiene las puertas en otro sitio
      const i = Math.max(0, Math.min(s.anclas.length - 1, Math.round((s.z - s.zDe(0)) / s.paso)));
      ancla = s.anclas[i] || ''; x = 0; z = s.z - s.zDe(i);
    } else if (s.tipo === 'aula') { x = 0; z = 0; }
    const c = new URLSearchParams({ id, e: s.id, a: String(ancla), x: String(Math.round(x)), z: String(Math.round(z)), n: s.nivel || '', v: fin ? '' : enPantalla(s).join(',') });
    if (fin) c.set('fin', '1');
    return c;
  };
  const manda = (c, mas = {}) => fetch(SERVIDOR, { method: 'POST', body: c, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', ...mas });
  const avisa = async () => {
    clearTimeout(reloj);
    if (!activo || dormido || document.hidden || enCurso) return;
    const s = lee();
    if (!s) { reloj = setTimeout(avisa, 5000); return; }
    let espera = 5;
    enCurso = true;
    try {
      const corte = new AbortController(), tope = setTimeout(() => corte.abort(), 8000);
      const r = await manda(cuerpo(s), { signal: corte.signal });
      clearTimeout(tope);
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      if (sitioEnviado !== s.id) llegoYo = true;
      fallos = 0; total = Number(d.n) || 0; otros = Array.isArray(d.o) ? d.o : []; idas = Array.isArray(d.i) ? d.i : []; sitioEnviado = s.id;
      espera = Math.max(1.5, Math.min(60, Number(d.r) || 5));
    } catch {
      // Si el servidor no responde, el campus sigue como si no hubiera nadie y se insiste cada vez más despacio
      fallos++; total = 0; otros = []; idas = [];
      espera = Math.min(120, 10 * 2 ** (fallos - 1)) * (0.8 + 0.4 * Math.random());
    }
    enCurso = false;
    if (!activo) return;
    pinta(); ponRotulo();
    // Si entretanto se ha cambiado de sitio, se avisa ya
    const ahora = lee();
    reloj = setTimeout(avisa, ahora && ahora.id !== s.id && !fallos ? 0 : espera * 1000);
  };
  // Para el plano (1.21.0): dónde está cada una de las demás personas del campus, sin su número. Solo si se ve a la gente
  window.genteEnElCampus = async () => {
    const s = lee();
    if (!activo || !s) return null;
    try {
      const c = cuerpo(s); c.set('mapa', '1');
      const corte = new AbortController(), tope = setTimeout(() => corte.abort(), 6000);
      const r = await manda(c, { signal: corte.signal });
      clearTimeout(tope);
      if (!r.ok) return null;
      const d = await r.json();
      return Array.isArray(d.m) ? d.m.map(([e, a, n, x, z]) => ({ e, a, n, x, z })) : null;
    } catch { return null; }
  };
  const adios = () => {
    clearTimeout(reloj);
    const s = lee();
    if (s && sitioEnviado) manda(cuerpo(s, true), { keepalive: true }).catch(() => {});
    sitioEnviado = ''; otros = []; vacia();
  };
  // Entre aviso y aviso: si se ha cambiado de sitio se avisa enseguida, y se esconden las figuras que quedan a la espalda
  let visto = '';
  setInterval(() => {
    if (!activo) return;
    if (!dormido && Date.now() - ultima > REPOSO) { dormido = true; adios(); return; }
    if (dormido || document.hidden) return;
    const s = lee();
    if (!s) return;
    if (s.id !== visto) { visto = s.id; ponRotulo(); if (sitioEnviado && s.id !== sitioEnviado) { vacia(); if (!fallos) avisa(); } return; }
    if (figuras.size) pinta();
  }, 250);
  const despierta = () => { ultima = Date.now(); if (dormido) { dormido = false; if (activo) avisa(); } };
  for (const que of ['pointerdown', 'keydown', 'wheel']) addEventListener(que, despierta, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (!activo) return; if (document.hidden) adios(); else { ultima = Date.now(); dormido = false; avisa(); } });
  addEventListener('pagehide', () => { if (activo) adios(); });
  addEventListener('pageshow', (e) => { if (e.persisted && activo) avisa(); });

  // ───── El rótulo abre la explicación, con el botón para no ver ni ser visto ─────
  boton.addEventListener('click', () => { if (!document.querySelector('dialog[open]')) { ponRotulo(); info.showModal(); info.scrollTop = 0; } }); // en un móvil se abre desde arriba, no bajada hasta el botón que tiene el foco
  info.querySelector('.cerrar').addEventListener('click', () => info.close());
  info.addEventListener('click', (e) => { if (e.target === info) info.close(); });
  cambia.addEventListener('click', () => {
    activo = !activo;
    if (activo) { recuerda(''); ultima = Date.now(); dormido = false; avisa(); }
    else { recuerda('no'); adios(); total = 0; }
    ponRotulo();
  });
  ponRotulo();
  if (activo) avisa();
};
