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
  let total = 0, otros = [], sitioEnviado = '', reloj = 0, fallos = 0, dormido = false, ultima = Date.now(), enCurso = false;

  // ───── El rótulo: cuánta gente hay. En la plaza lo dice entero; en lo demás, solo el número ─────
  const frase = (n) => (n > 1 ? `${n} personas en el campus` : 'Ahora solo estás tú');
  const ponRotulo = () => {
    const s = lee();
    boton.hidden = false;
    boton.classList.toggle('apagado', !activo);
    boton.classList.toggle('largo', !!s && s.tipo === 'plaza' && activo && total > 0);
    const dice = !activo ? 'La gente del campus está oculta' : total ? frase(total) : 'No se sabe cuánta gente hay ahora';
    texto.textContent = !activo || !total ? '' : s && s.tipo === 'plaza' ? frase(total) : String(total);
    boton.setAttribute('aria-label', dice + '. Saber más'); boton.title = dice;
    cuantos.textContent = !activo ? 'Ahora no ves a nadie y nadie te ve.' : total > 1 ? `Ahora hay ${total} personas en el campus, contándote a ti.` : total ? 'Ahora solo estás tú en el campus.' : 'Ahora no se puede saber cuánta gente hay.';
    cambia.textContent = activo ? 'No ver ni que me vean' : 'Ver y que me vean';
  };

  // ───── Las figuras: piezas lisas de un solo color, cada una en su plano, que no gastan memoria gráfica (ADR 0004) ─────
  // Cada pieza lleva detrás otra oscura un poco mayor, que le hace el contorno, como en el resto de los dibujos del campus.
  // La figura mira siempre a quien la ve. Cada persona sale distinta de las demás y siempre igual para todo el mundo:
  // su semilla son las primeras cifras de su número
  const ROPA = ['#e8695d', '#f2b632', '#58b89a', '#5aa3dc', '#a48be0', '#f08a4b', '#d1568a', '#7fb24a', '#fffdf4', '#3b8f8a'];
  const PIERNAS = ['#3b4a6b', '#5a4632', '#2f6f6f', '#6b5a7a', '#47557a', '#7a4a3a'];
  const PIEL = ['#f6d3b3', '#e8b98f', '#c98f62', '#a06a43', '#6f4a2f'];
  const PELO = ['#2a1d14', '#5a3a1e', '#b8792e', '#d9d2c4', '#3a2a4a', '#8a2f2f'];
  const TRAZO = '#1d2b4a';
  const azar = (semilla) => {
    let a = 2166136261; for (const ch of String(semilla)) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
    return (min = 0, max = 1) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return min + (max - min) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); };
  };
  const figuras = new Map(); // de cada persona: su figura, dónde está y sus rasgos
  const hazFigura = (quien, ojos) => {
    const r = azar(quien), h = ojos * r(0.98, 1.13), ancho = r(0.9, 1.16), talle = r(0.44, 0.5);
    const elige = (lista) => lista[Math.floor(r(0, lista.length))];
    const ropa = elige(ROPA), piernas = elige(PIERNAS), piel = elige(PIEL), pelo = elige(PELO);
    const gorro = r() < 0.25, calva = !gorro && r() < 0.1, falda = r() < 0.3, melena = !gorro && !calva && r() < 0.4, manga = r() < 0.7;
    const e = document.createElement('div'), cara = document.createElement('div');
    e.className = 'figura nueva'; e.setAttribute('aria-hidden', 'true'); cara.className = 'cara-figura'; e.append(cara);
    const borde = Math.max(2, Math.round(h * 0.011));
    const plano = (x0, y0, w, t, capa, color) => { const p = document.createElement('i'); p.style.cssText = `width:${w}px;height:${t}px;background:${color};transform:translate3d(${x0}px, ${y0}px, ${capa}px)`; cara.append(p); };
    // Una pieza: «x», su centro; «y», su borde de abajo sobre el suelo; «w» y «t», ancho y alto; todo en partes de la altura
    const pieza = (x, y, w, t, color, contorno = true) => {
      const W = Math.max(2, Math.round(w * h)), T = Math.max(2, Math.round(t * h)), x0 = Math.round(x * h - W / 2), y0 = -Math.round(y * h) - T;
      if (contorno) plano(x0 - borde, y0 - borde, W + 2 * borde, T + 2 * borde, 0, TRAZO);
      plano(x0, y0, W, T, 1, color);
    };
    const cab = 0.17, tronco = 0.27 * ancho, hombro = talle + 0.3, pierna = falda ? talle * 0.52 : talle, brazo = 0.055;
    pieza(-0.068 * ancho, 0, 0.1, pierna, falda ? piel : piernas); pieza(0.068 * ancho, 0, 0.1, pierna, falda ? piel : piernas);
    if (falda) pieza(0, pierna, tronco * 1.16, talle - pierna, piernas);
    for (const lado of [-1, 1]) {
      const x = lado * (tronco / 2 + brazo / 2 + 0.012);
      pieza(x, hombro - 0.25, brazo, 0.05, piel); pieza(x, hombro - 0.2, brazo, manga ? 0.2 : 0.09, ropa); if (!manga) pieza(x, hombro - 0.2, brazo, 0.11, piel, false);
    }
    pieza(0, talle, tronco, 0.3, ropa);
    if (melena) pieza(0, hombro - 0.03, cab * 1.3, cab + 0.03, pelo);
    pieza(0, hombro + 0.018, cab, cab, piel);
    if (!calva) pieza(0, hombro + 0.018 + cab * (gorro ? 0.82 : 0.76), gorro ? cab * 1.3 : cab * 1.08, gorro ? 0.055 : cab * 0.3, gorro ? ropa : pelo);
    if (gorro) pieza(0, hombro + 0.018 + cab * 0.82 + 0.055, cab * 0.86, 0.05, ropa);
    // Los ojos, dos puntos oscuros por delante de la cara
    const ojo = Math.max(2, Math.round(h * 0.022));
    for (const lado of [-1, 1]) plano(Math.round(lado * cab * 0.24 * h - ojo / 2), -Math.round((hombro + 0.018 + cab * 0.42) * h) - ojo, ojo, ojo, 2, TRAZO);
    return { e, cara, ojos, r };
  };
  const quita = (quien) => { figuras.get(quien)?.e.remove(); figuras.delete(quien); };
  const vacia = () => { for (const k of [...figuras.keys()]) quita(k); };

  const lee = () => { try { return campus.sitio(); } catch { return null; } };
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
      f.visto = s.aerea || xf * Math.sin(g) + (zf - s.z) * Math.cos(g) > 400;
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
      if (!f) { f = hazFigura(quien, s.ojos); figuras.set(quien, f); }
      if (!coloca(s, o, f)) { quita(quien); continue; }
      vistos.add(quien);
      if (f.e.parentNode !== s.mundo) { f.e.classList.add('nueva'); s.mundo.append(f.e); }
      if (f.e.style.transform !== f.t) f.e.style.transform = f.t;
      const mira = `rotateY(${Math.round(f.mira)}deg)`;
      if (f.cara.style.transform !== mira) f.cara.style.transform = mira;
      f.e.classList.toggle('oculto', !f.visto);
      if (f.e.classList.contains('nueva')) requestAnimationFrame(() => requestAnimationFrame(() => f.e.classList.remove('nueva')));
    }
    for (const k of [...figuras.keys()]) if (!vistos.has(k)) quita(k);
  };

  // ───── Avisar de dónde se está y recibir quién más hay ─────
  const cuerpo = (s, fin) => {
    let ancla = s.ancla || '', x = s.x || 0, z = s.z || 0;
    if (s.tipo === 'corredor') {
      // En una calle o un pasillo se dice delante de qué puerta se está y a qué distancia: la misma calle, con otro nivel, tiene las puertas en otro sitio
      const i = Math.max(0, Math.min(s.anclas.length - 1, Math.round((s.z - s.zDe(0)) / s.paso)));
      ancla = s.anclas[i] || ''; x = 0; z = s.z - s.zDe(i);
    } else if (s.tipo === 'aula') { x = 0; z = 0; }
    const c = new URLSearchParams({ id, e: s.id, a: String(ancla), x: String(Math.round(x)), z: String(Math.round(z)) });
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
      fallos = 0; total = Number(d.n) || 0; otros = Array.isArray(d.o) ? d.o : []; sitioEnviado = s.id;
      espera = Math.max(1.5, Math.min(60, Number(d.r) || 5));
    } catch {
      // Si el servidor no responde, el campus sigue como si no hubiera nadie y se insiste cada vez más despacio
      fallos++; total = 0; otros = [];
      espera = Math.min(120, 10 * 2 ** (fallos - 1)) * (0.8 + 0.4 * Math.random());
    }
    enCurso = false;
    if (!activo) return;
    pinta(); ponRotulo();
    // Si entretanto se ha cambiado de sitio, se avisa ya
    const ahora = lee();
    reloj = setTimeout(avisa, ahora && ahora.id !== s.id && !fallos ? 0 : espera * 1000);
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
