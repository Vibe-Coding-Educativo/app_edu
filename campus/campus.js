// SPDX-License-Identifier: AGPL-3.0-or-later
// El campus de Vibe Coding Educativo (ADR 0004): el repositorio de aplicaciones como una calle con un edificio por tema, un pasillo en cada edificio con una
// puerta por aula, y aulas cuyas paredes se giran y a las que uno se puede acercar.
// Todo son elementos normales de la página colocados en perspectiva (transformaciones 3D de CSS), sin motor gráfico.
// En cada escena, «cabeza» pone el ojo y sigue un poco al ratón, y «mundo» se mueve y gira al revés que quien mira.
(async () => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const crea = (etiqueta, props = {}, ...hijos) => {
    const e = document.createElement(etiqueta);
    for (const [k, v] of Object.entries(props)) { if (k === 'class') e.className = v; else if (k in e) e[k] = v; else e.setAttribute(k, v); }
    e.append(...hijos);
    return e;
  };
  // Los textos, en el idioma elegido (textos.js): T, los de la interfaz; Tn, los nombres de edificios, aulas, paredes y niveles
  const { T } = window.TEXTOS, Tn = window.TEXTOS.N;
  const dibujo = (clase, svg) => { const e = crea('div', { class: clase }); e.innerHTML = svg; e.setAttribute('aria-hidden', 'true'); return e; };

  // ───── Los datos: los recursos del repositorio (../datos/recursos.json, que escribe el bot) y su sitio en el campus
  // (clasificacion.json: edificios, aulas y paredes, con cada recurso señalado por los números de su fecha de alta) ─────
  const NIVEL = { 'Formación para Adultos / Autoaprendizaje': 'Personas adultas', 'Formación del profesorado': 'Profesorado', 'Formación Profesional': 'FP' };
  const TIPO = { 'Herramienta de creación': 'Herramienta', 'Juego / Gamificación': 'Juego', 'Simulador / Laboratorio virtual': 'Simulador', 'Cuestionario / Test / Evaluación': 'Cuestionario',
    'Visualización de datos / Mapa interactivo': 'Visualización', 'Tutorial / Guía paso a paso': 'Guía', 'Asistente / Tutor con IA': 'Asistente con IA',
    'Colección / Repositorio / Biblioteca': 'Colección', 'Presentación / Infografía interactiva': 'Presentación' };
  const llano = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const lista = (v) => (Array.isArray(v) ? v : String(v ?? '').split(',')).map((x) => String(x).trim()).filter(Boolean);
  const limpio = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();
  const corta = (t, n) => (t.length <= n ? t : t.slice(0, n - 3).replace(/\s+\S*$/, '') + '…');
  // El nombre de una aplicación en su cuadro: el título sin el subtítulo, si en la clasificación no hay otro
  const nombreCorto = (titulo) => {
    let t = limpio(titulo);
    for (const sep of [': ', ' - ', ' – ', ' — ', ' · ', ' | ', ' (', '. ']) { const k = t.indexOf(sep); if (k >= 4) { t = t.slice(0, k); break; } }
    return t.length <= 46 ? t : t.slice(0, 44).replace(/\s+\S*$/, '') + '…';
  };
  const pide = async (ruta) => { const r = await fetch(ruta, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${ruta}: ${r.status}`); return r.json(); };
  // Lo que se traía de la calle o de la lista (ADR 0009): la búsqueda, los filtros y los recursos a los que se reducen («solo»).
  // Se mantiene en la dirección mientras se anda por el campus, para volver a lo mismo
  const TRAIDO = ['b', 'fv', 'fp', 'fs', 'fi', 'de', 't', 'solo'], pedida = new URLSearchParams(location.search), traido = new URLSearchParams(TRAIDO.filter((k) => pedida.get(k)).map((k) => [k, pedida.get(k)]));
  const deB36 = (s) => { let n = 0n; for (const c of s) { const v = parseInt(c, 36); if (Number.isNaN(v)) return ''; n = n * 36n + BigInt(v); } return String(n); };
  const SOLO = traido.get('solo') ? new Set(traido.get('solo').split('.').map(deB36)) : null;
  const conTraido = (q) => { const s = traido.toString(); return !s ? q : q ? `${q}&${s}` : '?' + s; };
  const junta = (datos, clas) => {
    const recursos = {}, puestos = new Set(), nombres = clas.nombres || {}, sinCaptura = clas.sin_captura || {};
    for (const r of datos.recursos || []) {
      const id = String(r.fecha || '').replace(/\D/g, ''), url = limpio(r.url);
      if (!id || !/^https?:\/\//i.test(url) || (SOLO && !SOLO.has(id))) continue;
      recursos[id] = { nombre: nombres[id] || nombreCorto(r.titulo), titulo: limpio(r.titulo), url, autor: limpio(r.autor), texto: corta(limpio(r.descripcion), 230),
        niveles: lista(r.niveles).map((n) => NIVEL[n] || n), tipos: lista(r.tipo).map((t) => TIPO[t] || t), idiomas: lista(r.idiomas), licencia: limpio(r.licencia),
        semaforo: limpio(r.semaforo), motivo: limpio(r.motivo_semaforo), fsem: limpio(r.fecha_semaforo), img: false,
        busca: llano([r.titulo, r.autor, r.descripcion, lista(r.palabras_clave), lista(r.tipo), lista(r.areas), r.plataforma].flat().join(' ')) };
    }
    // De la clasificación solo vale lo que sigue en el repositorio; lo que quede vacío no se dibuja
    const edificios = (clas.edificios || []).map((e) => ({ ...e, aulas: (e.aulas || []).map((a) => ({ ...a, paredes: (a.paredes || [])
      .map((p) => ({ ...p, apps: (p.apps || []).filter((id) => recursos[id] && (puestos.add(id), recursos[id].img = !(id in sinCaptura), true)) })).filter((p) => p.apps.length) }))
      .filter((a) => a.paredes.length) })).filter((e) => e.aulas.length);
    // Los nombres, en el idioma elegido; los identificadores (las direcciones, la gente) siguen siendo los mismos
    for (const e of edificios) { e.nombre = Tn(e.nombre); e.frase = Tn(e.frase || ''); e.zona = Tn(e.zona || ''); for (const a of e.aulas) { a.nombre = Tn(a.nombre); for (const p of a.paredes) p.rotulo = Tn(p.rotulo); } }
    // Lo que el bot todavía no ha colocado espera en su propio edificio, al principio de la calle
    const nuevas = Object.keys(recursos).filter((id) => !puestos.has(id));
    if (nuevas.length) edificios.unshift({ id: 'novedades', nombre: T('novedades'), zona: Tn('Para dar clase'), color: '#e0457b', frase: T('novedades_frase'),
      aulas: [{ id: 'recien', nombre: T('recien'), paredes: [{ rotulo: T('recien'), apps: nuevas }] }] });
    return { edificios, recursos };
  };
  let CAMPUS;
  try {
    CAMPUS = junta(...await Promise.all([pide('../datos/recursos.json'), pide('clasificacion.json')]));
    if (!CAMPUS.edificios.length) throw new Error('sin recursos');
  } catch (error) {
    console.error(error);
    $('#sub').textContent = T('no_abre');
    $('#fallo').hidden = false;
    for (const e of document.querySelectorAll('#buscar, #mandos, #completa')) e.hidden = true;
    return;
  }
  const TODO = CAMPUS.edificios, REC = CAMPUS.recursos;
  let E = TODO, TOTAL = 0, nivel = ''; // «nivel»: el nivel educativo por el que se ha entrado; vacío, todos
  // El semáforo de privacidad, con los textos y los colores del repositorio tradicional (su ADR 2)
  const SEM = {
    VERDE: { nombre: T('sem_VERDE'), que: T('que_VERDE'), alumnado: T('alu_VERDE') },
    AMARILLO: { nombre: T('sem_AMARILLO'), que: T('que_AMARILLO'), alumnado: T('alu_AMARILLO') },
    ROJO: { nombre: T('sem_ROJO'), que: T('que_ROJO'), alumnado: T('alu_ROJO') },
    GRIS: { nombre: T('sem_GRIS'), que: T('que_GRIS') },
  };
  const luces = (app) => { const v = String(app.semaforo || '').toUpperCase().split('/').map((x) => x.trim()).filter((x) => SEM[x]); return v.length ? v : ['GRIS']; };
  const nombreLuces = (app) => !app.semaforo ? T('sem_PENDIENTE') : luces(app).map((l, i) => (i ? SEM[l].nombre.toLowerCase() : SEM[l].nombre)).join(T('o'));
  const clasesLuz = (app) => { const l = luces(app).map((x) => x.toLowerCase()); return l.length > 1 ? `${l[0]} y-${l[1]}` : l[0]; };
  const privacidad = (app) => {
    const l = luces(app), doble = l.length > 1, pendiente = !app.semaforo;
    const pastilla = crea('span', { class: 'semaforo' }, crea('i'), nombreLuces(app));
    const que = pendiente ? T('que_PENDIENTE') : doble ? T('que_DOBLE') : SEM[l[0]].que;
    const alumnado = doble ? T('alu_DOBLE') : SEM[l[0]].alumnado;
    const caja = crea('div', { class: 'privacidad ' + clasesLuz(app) }, crea('p', {}, crea('strong', {}, T('privacidad') + ': '), pastilla, ' ', que));
    if (alumnado && !pendiente) caja.append(crea('p', {}, crea('strong', {}, T('con_alumnado') + ' '), alumnado));
    if (!pendiente) {
      const nota = crea('p', { class: 'nota' }, T('nota_a'),
        crea('a', { href: 'https://intef.es/wp-content/uploads/2026/07/Orientaciones_sobre_el_uso_de_herramientas_digital.pdf', target: '_blank', rel: 'noopener' }, T('nota_enlace')), T('nota_b'));
      const fecha = app.fsem ? window.TEXTOS.fecha(new Date(app.fsem + 'T12:00')) : '';
      caja.append(crea('details', {}, crea('summary', {}, T('por_que')),
        ...(app.motivo ? [crea('p', {}, app.motivo)] : []), ...(fecha ? [crea('p', {}, T('evaluada', { f: fecha }))] : []), nota));
    }
    return caja;
  };
  const PALETA = ['#f2b632', '#58b89a', '#e8695d', '#a48be0', '#f08a4b', '#5aa3dc', '#d1568a', '#7fb24a'];
  const NIVELES = ['Infantil', 'Primaria', 'Secundaria', 'Bachillerato', 'FP', 'Universidad', 'Personas adultas', 'Profesorado'];
  // Un azar con semilla: cada edificio sale distinto de los demás, pero siempre igual en cada visita
  const azar = (semilla) => {
    let a = 2166136261; for (const ch of String(semilla)) a = Math.imul(a ^ ch.charCodeAt(0), 16777619);
    return (min = 0, max = 1) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return min + (max - min) * (((t ^ (t >>> 14)) >>> 0) / 4294967296); };
  };
  const clave = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-');
  // El campus de un nivel es el mismo, solo con lo que sirve para ese nivel: las paredes, aulas y edificios que se quedan vacíos no se montan
  const filtra = () => { ({ E, TOTAL } = filtraPara(nivel)); };
  const filtraPara = (nivel) => {
    let E, TOTAL;
    const vale = (id) => !nivel || REC[id].niveles.includes(nivel), unicas = (aulas) => new Set(aulas.flatMap((a) => a.paredes.flatMap((p) => p.apps))).size;
    E = TODO.map((e) => {
      const aulas = e.aulas.map((a, i) => ({ ...a, color: PALETA[i % PALETA.length], paredes: a.paredes.map((p) => ({ ...p, apps: p.apps.filter(vale) })).filter((p) => p.apps.length) }))
        .filter((a) => a.paredes.length);
      const ed = { ...e, aulas, n: unicas(aulas) };
      for (const a of aulas) { a.edificio = ed; a.n = unicas([a]); }
      return ed;
    }).filter((e) => e.n);
    TOTAL = new Set(E.flatMap((e) => e.aulas.flatMap((a) => a.paredes.flatMap((p) => p.apps)))).size;
    return { E, TOTAL };
  };
  filtra();
  const apl = (n) => (n === 1 ? T('apl_1') : T('apl_n', { n }));
  // ───── La Biblioteca digital de ChatGPT-IA-edu (ADR 0007): un edificio de la plaza con un aula por tema de su Sala de
  // lectura, y en cada aula, la Sala misma con ese tema. Las aulas salen de la propia Sala (sus temas y sus fichas), así que
  // se ponen al día solas. No entra en E ni en TODO: no es un tema del repositorio. En local, para probar, la Sala se sirve
  // en el puerto 8766 de la misma máquina ─────
  const SALA = location.hostname.endsWith('github.io') ? 'https://chatgpt-ia-edu.github.io/biblioteca/' : `${location.protocol}//${location.hostname}:8766/biblioteca/`;
  const BIB = { id: 'biblioteca-digital', bib: true, nombre: Tn('Biblioteca digital de ChatGPT-IA-edu'), color: '#9a6a3e', aulas: [], n: 0 };
  const doc = (n) => (n === 1 ? T('doc_1') : T('doc_n', { n }));
  const cuentaDe = (e) => (e?.bib ? doc : apl);
  const bibLista = Promise.all(['fuente/temas.json', 'datos/libros.json'].map((r) => fetch(SALA + r, { cache: 'no-cache' }).then((x) => { if (!x.ok) throw new Error(r); return x.json(); })))
    .then(([t, libros]) => {
      BIB.aulas = Object.entries(t.temas).map(([id, nombre]) => {
        const suyos = libros.filter((l) => l.tema === id);
        return { id, nombre: Tn(nombre), color: t.colores[id] || '#5a5a5a', n: suyos.length, libros: suyos.map((l) => ({ p: l.paginas || 40, t: l.corto || l.titulo })), paredes: [] };
      }).filter((a) => a.n);
      BIB.n = BIB.aulas.reduce((k, a) => k + a.n, 0);
      return true;
    }).catch(() => false);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tactil = matchMedia('(pointer: coarse)').matches;
  const espera = (ms) => new Promise((ok) => setTimeout(ok, quieto ? 0 : ms));
  // Modo de reserva, con «?seguro» en la dirección: se quita lo que queda detrás de quien mira, no se gira la cabeza en el
  // pasillo y el aula se ve desde fuera de la pared de atrás. Es para un navegador que dibujase mal lo que queda detrás
  const seguro = /[?&]seguro/.test(location.search);
  const cuadro = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));

  const lienzo = $('main'), aula = $('#aula'), guia = $('#guia'), pista = $('#pista');
  const mundoA = $('.mundo', aula);
  let edificio = null; // el edificio en el que se está, o null en la calle del campus
  let dentro = null;   // el aula en la que se está, o null en un pasillo o en la calle
  let ocupado = false; // mientras dura la animación de entrar o salir

  // ───── Dibujos del mobiliario (SVG planos, con el mismo trazo que el resto) ─────
  const TRAZO = 'stroke="#1d2b4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const MUEBLE = {
    planta: `<svg viewBox="0 0 120 220"><g ${TRAZO}><path d="M60 150C40 110 14 96 8 60c22 6 40 26 52 60M60 150c-6-50 0-98 4-140 20 40 16 96-4 140M60 150c20-40 46-54 52-90-22 6-40 26-52 60" fill="#5fae6b"/><path d="M60 150C52 120 30 110 22 92M60 150c10-34 30-44 40-62" fill="none"/><path d="M28 150h64l-9 62H37z" fill="#c8734a"/><path d="M22 138h76v16H22z" fill="#de8a5c"/></g></svg>`,
    planta2: `<svg viewBox="0 0 120 220"><g ${TRAZO}><circle cx="60" cy="74" r="44" fill="#4f9d62"/><circle cx="34" cy="104" r="26" fill="#6dbb78"/><circle cx="88" cy="106" r="24" fill="#6dbb78"/><path d="M60 110v44" fill="none" stroke-width="6"/><path d="M30 152h60l-8 60H38z" fill="#7a8fb8"/><path d="M24 140h72v16H24z" fill="#93a8cf"/></g></svg>`,
    estanteria: `<svg viewBox="0 0 170 300"><g ${TRAZO}><rect x="6" y="6" width="158" height="288" rx="4" fill="#b98350"/><rect x="18" y="18" width="134" height="58" fill="#7c5330"/><rect x="18" y="88" width="134" height="58" fill="#7c5330"/><rect x="18" y="158" width="134" height="58" fill="#7c5330"/><rect x="18" y="228" width="134" height="54" fill="#7c5330"/><g stroke-width="2"><rect x="24" y="28" width="14" height="48" fill="#e8695d"/><rect x="38" y="34" width="12" height="42" fill="#f2b632"/><rect x="50" y="24" width="16" height="52" fill="#5aa3dc"/><rect x="66" y="32" width="12" height="44" fill="#58b89a"/><rect x="84" y="40" width="40" height="12" fill="#a48be0"/><rect x="88" y="52" width="44" height="12" fill="#fffdf4"/><rect x="82" y="64" width="50" height="12" fill="#f08a4b"/><rect x="24" y="100" width="18" height="46" fill="#58b89a"/><rect x="42" y="96" width="12" height="50" fill="#d1568a"/><rect x="54" y="104" width="14" height="42" fill="#fffdf4"/><circle cx="112" cy="124" r="20" fill="#5aa3dc"/><path d="M98 118c8-8 16 4 24-4M100 132c10 6 18-6 26 0" fill="none" stroke="#58b89a" stroke-width="4"/><rect x="26" y="170" width="52" height="46" rx="3" fill="#f2b632"/><rect x="90" y="176" width="14" height="40" fill="#e8695d"/><rect x="104" y="168" width="12" height="48" fill="#a48be0"/><rect x="116" y="172" width="16" height="44" fill="#5aa3dc"/><rect x="26" y="240" width="116" height="42" rx="3" fill="#d8c3a0"/><path d="M70 256h28" fill="none"/></g></g></svg>`,
    globo: `<svg viewBox="0 0 130 250"><g ${TRAZO}><path d="M65 150v70M30 232c10-16 60-16 70 0z" fill="#b98350"/><path d="M24 40a58 58 0 1 0 84 78" fill="none" stroke-width="5"/><circle cx="62" cy="80" r="50" fill="#6db8e6"/><path d="M30 60c14-14 30-4 34 8s-10 18-22 14-18-12-12-22zM70 94c12-4 26 4 24 16s-18 14-26 6-6-18 2-22zM78 40c8 0 16 6 18 14-8 4-18 0-18-14z" fill="#6dbb78" stroke-width="2"/></g></svg>`,
    perchero: `<svg viewBox="0 0 130 280"><g ${TRAZO}><path d="M65 14v246M30 268c10-14 60-14 70 0z" fill="#b98350" stroke-width="5"/><path d="M65 34c-18 0-30-8-36-18M65 34c18 0 30-8 36-18M65 60c-16 0-24-6-30-12M65 60c16 0 24-6 30-12" fill="none" stroke-width="5"/><path d="M22 60h34v70c0 10-34 10-34 0z" fill="#e8695d"/><path d="M28 60c0-16 22-16 22 0" fill="none"/><rect x="28" y="92" width="22" height="20" rx="3" fill="#fffdf4" stroke-width="2"/><path d="M78 52l28 10-4 84H76z" fill="#5aa3dc"/><path d="M90 58v84" fill="none" stroke-width="2"/></g></svg>`,
    pupitre: `<svg viewBox="0 0 200 170"><g ${TRAZO}><path d="M150 60h36v18h-36zM156 78v84M180 78v84M150 116h36" fill="#58b89a"/><path d="M10 64h126v16H10z" fill="#d9a465"/><path d="M20 80v82M126 80v82" fill="none" stroke-width="6"/><path d="M26 92h94v26H26z" fill="#b98350"/><path d="M48 52h44l6 12H42z" fill="#fffdf4" stroke-width="2"/><rect x="100" y="48" width="8" height="16" fill="#e8695d" stroke-width="2"/></g></svg>`,
    arbol: `<svg viewBox="0 0 220 360"><g ${TRAZO}><path d="M100 220h24l8 134H92z" fill="#8a5a36"/><circle cx="110" cy="96" r="78" fill="#4f9d62"/><circle cx="58" cy="158" r="50" fill="#63b274"/><circle cx="166" cy="162" r="48" fill="#63b274"/><circle cx="112" cy="186" r="46" fill="#57a868"/></g></svg>`,
    abeto: `<svg viewBox="0 0 200 360"><g ${TRAZO}><path d="M90 290h20v64H90z" fill="#8a5a36"/><path d="M100 8l52 96h-28l44 86h-30l46 104H16l46-104H32l44-86H48z" fill="#3f8f5f"/></g></svg>`,
    farola: `<svg viewBox="0 0 80 360"><g ${TRAZO}><path d="M36 70h8v278h-8z" fill="#3b4a6b"/><path d="M24 352h32" stroke-width="8"/><path d="M18 30h44l-8 40H26z" fill="#ffe9a0"/><path d="M12 30h56M30 14h20l6 16H24z" fill="#3b4a6b"/></g></svg>`,
    tablon: `<svg viewBox="0 0 240 160"><g ${TRAZO}><rect x="4" y="4" width="232" height="152" rx="6" fill="#c99a62" stroke-width="6" stroke="#8a5a36"/><g stroke-width="2"><rect x="20" y="20" width="56" height="70" fill="#fffdf4" transform="rotate(-4 48 55)"/><rect x="92" y="18" width="60" height="44" fill="#ffe08a"/><rect x="166" y="24" width="52" height="64" fill="#bfe3f7" transform="rotate(5 192 56)"/><rect x="88" y="76" width="66" height="62" fill="#f9c7d4" transform="rotate(-3 121 107)"/><rect x="24" y="104" width="50" height="38" fill="#c9eac0"/><rect x="170" y="102" width="46" height="40" fill="#fffdf4"/><path d="M30 36h34M30 46h28M30 56h34M100 30h42M100 40h30M174 40h34M174 50h26M98 92h44M98 102h36M98 112h44" fill="none" stroke="#47557388"/></g><g stroke-width="2"><circle cx="48" cy="24" r="5" fill="#e8695d"/><circle cx="122" cy="22" r="5" fill="#5aa3dc"/><circle cx="192" cy="28" r="5" fill="#58b89a"/><circle cx="121" cy="80" r="5" fill="#f2b632"/></g></g></svg>`,
    reloj: `<svg viewBox="0 0 100 100"><g ${TRAZO}><circle cx="50" cy="50" r="44" fill="#fffdf4" stroke-width="7"/><path d="M50 50V22M50 50l18 10" fill="none" stroke-width="5"/><g stroke-width="2"><path d="M50 10v8M50 82v8M10 50h8M82 50h8"/></g></g></svg>`,
    banco: `<svg viewBox="0 0 240 110"><g ${TRAZO}><path d="M22 58v46M218 58v46M40 104h-26M226 104h-26" fill="none" stroke-width="6"/><rect x="8" y="10" width="224" height="16" rx="4" fill="#d9a465"/><rect x="8" y="32" width="224" height="16" rx="4" fill="#d9a465"/><rect x="2" y="54" width="236" height="14" rx="4" fill="#c8975c"/><path d="M30 26v6M210 26v6M30 48v6M210 48v6" stroke-width="5"/></g></svg>`,
    extintor: `<svg viewBox="0 0 70 150"><g ${TRAZO}><path d="M30 20h10v16H30zM18 14h30l-4 10H24z" fill="#3b4a6b"/><path d="M48 18c12 0 14 10 14 22" fill="none"/><rect x="16" y="34" width="38" height="110" rx="14" fill="#e0453f"/><rect x="22" y="62" width="26" height="32" rx="3" fill="#fffdf4" stroke-width="2"/></g></svg>`,
  };

  // La calle de un nivel empieza a LV de la orilla de la calle de los niveles, y por cada bocacalle se ven los VISTOS
  // primeros edificios de la suya
  const LV = 300, VISTOS = 4;
  // El código QR de una dirección, en negro sobre blanco aunque sea de noche (si no, los lectores no lo reconocen). Lo
  // calcula qrcode-generator (MIT, en vendor/); el dibujo es un solo trazo
  // La señal de salida de emergencia: una persona que corre hacia una puerta, en blanco sobre verde
  const SENAL_EMERGENCIA = '<svg viewBox="0 0 48 32" aria-hidden="true"><rect x="31" y="3" width="13" height="26" fill="none" stroke="#fff" stroke-width="2.5"/>'
    + '<circle cx="21" cy="6" r="3.2" fill="#fff"/><path d="M14.5 19 19 11M19 11l5 3.5 3.5-2M19 11l-6 .5-3 3.5M14.5 19l5 3v6M14.5 19l-3 5H6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const qrSvg = (texto) => {
    const q = qrcode(0, 'M'); q.addData(texto); q.make();
    const n = q.getModuleCount(), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), fondo = document.createElementNS(NS, 'rect'), trazo = document.createElementNS(NS, 'path');
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
    svg.setAttribute('viewBox', `0 0 ${n + 4} ${n + 4}`); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('shape-rendering', 'crispEdges');
    fondo.setAttribute('width', n + 4); fondo.setAttribute('height', n + 4); fondo.setAttribute('fill', '#fff');
    trazo.setAttribute('d', d); trazo.setAttribute('fill', '#000');
    svg.append(fondo, trazo);
    return svg;
  };
  let compartir = () => {};
  let plegarUnRato = null, vuelveGuia = () => {}; // la lista de abajo, para las placas: se asignan con ella
  // ───── Los corredores: la calle del campus (al aire libre) y el pasillo de cada edificio ─────
  // Una puerta por elemento, alternando los lados, con su cartel. Las distancias son píxeles desde quien mira
  const hazCorredor = (seccion, exterior) => {
    const mundo = $('.mundo', seccion);
    // «PASO»: la distancia entre dos puertas seguidas. En la calle de los niveles es mayor, porque cada bocacalle es tan ancha
    // como una calle (1.22.1); «BASE», la de siempre, con la que se miden los edificios
    const Z0 = exterior ? 640 : 520, BASE = exterior ? 440 : 300;
    let PASO = BASE;
    const zDe = (i) => Z0 + i * PASO, zBase = (i) => Z0 + i * BASE;
    const c = { seccion, exterior, PASO, zDe, camara: { z: 0, x: 0, giro: 0, boca: -1 }, items: [], carteles: [], puertas: [], medidas: {}, alEntrar: null, alSalir: null, espaldas: false };
    const FONDO = BASE * 0.95, FRENTE = BASE * 1.4; // lo que mide cada edificio hacia atrás y a lo largo de la calle
    const ATRAS = exterior ? 1300 : 640, ZMIN = -200;
    // «inicio»: dónde empieza el suelo; «zMin»: hasta dónde se puede retroceder (en la calle, un poco más allá de donde se
    // pasa a la escena de detrás)
    let inicio = -ATRAS, zMin = ZMIN, vistasBoca = [];
    // Por la bocacalle en la que se entra se ve su calle entera: lo que se verá en ella al cruzar (de las demás, lo justo)
    const bocaEntera = (b) => {
      const v = vistasBoca[b];
      if (!v || v.dataset.entera) return;
      const w = vistaBoca(c.items[b], b, PASO, c.medidas, true); w.dataset.entera = '1';
      v.replaceWith(w); vistasBoca[b] = w;
    };
    let salida = null, trasGiro = 0;
    // Hacia dónde se mira: de espaldas es hacia la entrada. «junto» da el ángulo equivalente más cercano al actual, para no girar de más
    c.deEspaldas = () => Math.cos(c.camara.giro * Math.PI / 180) < 0;
    const junto = (g, actual = c.camara.giro) => g + 360 * Math.round((actual - g) / 360);
    let tramos = [], adornos = [], animacion = 0, largo = 0;
    // Hasta dónde se puede andar: hasta delante de la última puerta, para poder girarse y entrar por ella andando (1.33.3;
    // antes se paraba a Z0 de ella, más lejos de lo que deja entrar «puertaDelante», y solo se entraba pulsándola)
    c.tope = () => Math.max(0, zDe(c.items.length - 1));

    // Una caja apoyada en el suelo contra una de las paredes: frente, tapa y los dos costados
    const caja = (lado, z, w, h, d, clase, M = c.medidas) => {
      const { Cw, Ch } = M;
      const g = crea('div', { class: `mueble ${clase}` });
      g.style.transform = `translate3d(${lado * Cw / 2}px, ${Ch / 2}px, ${-z}px) rotateY(${lado < 0 ? 90 : -90}deg)`;
      const cara = (cl, ancho, alto, t) => { const e = crea('div', { class: cl }); e.style.cssText = `width:${ancho}px;height:${alto}px;transform:${t}`; return e; };
      g.append(cara('tapa', w, d, `translate3d(${-w / 2}px, ${-h}px, 0) rotateX(90deg)`), cara('costado', d, h, `translate3d(${-w / 2}px, ${-h}px, 0) rotateY(-90deg)`),
        cara('costado', d, h, `translate3d(${w / 2}px, ${-h}px, 0) rotateY(-90deg)`), cara('frente', w, h, `translate3d(${-w / 2}px, ${-h}px, ${d}px)`));
      return g;
    };
    // Un dibujo plano pegado a una pared (un tablón, un reloj), a la altura «y» de su borde de abajo sobre el suelo
    const enPared = (lado, z, w, h, y, nombre) => {
      const { Cw, Ch } = c.medidas, e = dibujo('adorno', MUEBLE[nombre]);
      e.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h}px;transform:translate3d(${lado * (Cw / 2 - 3)}px, ${Ch / 2 - y}px, ${-z}px) rotateY(${lado < 0 ? 90 : -90}deg)`;
      return e;
    };
    // Un dibujo plano de pie en el suelo, de cara a quien camina (una planta, un árbol), a «x» del centro
    const dePie = (x, z, w, h, nombre, cruzado, M = c.medidas) => {
      const { Ch } = M, g = crea('div', { class: 'adorno de-pie' });
      g.style.transform = `translate3d(${x}px, ${Ch / 2}px, ${-z}px)`;
      for (const giro of cruzado ? [0, 90] : [0]) { const e = dibujo('hoja-plana', MUEBLE[nombre]); e.style.cssText = `width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h}px;transform:rotateY(${giro}deg)`; g.append(e); }
      return g;
    };

    // Las medidas de la calle o del pasillo en esta pantalla
    const medidas = () => {
      const V = lienzo.clientWidth, Vh = lienzo.clientHeight;
      const Cw = Math.round(Math.max(250, Math.min(exterior ? 980 : 900, V * (exterior ? 0.7 : 0.64))));
      const Ch = Math.round(Math.min(Vh * 0.64, 560));
      const sw = Math.round(Math.min(270, Cw * 0.56));
      const dh = Math.round(Ch * 0.74), T = Math.round(Cw / 3);
      return { Cw, Ch, sw, dh, dw: Math.round(dh * 0.5), T };
    };
    c.medidasDe = medidas;
    const variables = (el, M, L) => {
      for (const [k, v] of Object.entries({ Cw: M.Cw, Ch: M.Ch, L, T: M.T, sw: M.sw, dh: M.dh, dw: M.dw, fw: FRENTE, fh: M.Ch * 1.7, fd: FONDO, A: ATRAS, fs: Math.max(12, M.sw / 11.5), pw: Math.round(M.dw * 0.5) })) el.style.setProperty('--' + k, v + 'px');
    };
    // El suelo de una calle, de «desde» a «hasta», en tramos del ancho de una baldosa (el primero, más corto si hace
    // falta). «n», los tramos de la calle entera: los del fondo se oscurecen un poco
    const suelos = (desde, hasta, T, n) => {
      const out = [];
      for (let k = Math.floor(desde / T); k * T < hasta; k++) {
        const z0 = Math.max(desde, k * T), l = (k + 1) * T - z0;
        for (const clase of ['suelo bordillo', 'suelo']) {
          const e = crea('div', { class: `plano ${clase}${k % 2 && clase !== 'suelo bordillo' ? ' par' : ''}` });
          e.style.setProperty('--zc', z0 + l / 2 + 'px'); e.style.setProperty('--osc', (Math.max(0, k) / n * 0.12).toFixed(3));
          if (l < T) { e.style.height = l + 1 + 'px'; e.style.top = -l / 2 + 'px'; }
          out.push({ e, cerca: z0 });
        }
      }
      return out;
    };
    // Los árboles, las farolas y los bancos de una calle, en la acera de enfrente de cada puerta. Van al borde de la calle y a
    // su escala, delante de la línea de los edificios y por debajo de los carteles: así nunca quedan detrás de un edificio
    // (Chrome no ordena bien lo que queda tapado) ni tapan un cartel. Sin repetir un patrón y siempre los mismos en cada
    // visita; nada en la entrada de una bocacalle
    const mueblesCalle = (items, zDeF, paso, M) => {
      const { Cw, Ch } = M, alto = (f) => Math.round(Ch * f), out = [];
      items.forEach((_, i) => {
        const lado = i % 2 ? -1 : 1, z = zDeF(i);
        // A la escala de los ojos (1.33.2): un árbol, de 3 a 3,75 m (una vez y media o más la altura de una puerta), y una
        // farola, de 3,5 m. Antes medían menos que una puerta, y en una pantalla estrecha, la mitad. Un árbol no tapa más
        // de dos quintos de la calle: donde no cabe (la calle estrecha del móvil, un callejón), una maceta a su tamaño
        const r = azar('acera' + i), k = Math.max(0.5, Math.min(1, Cw / 760)), ah = alto(r(1, 1.25)), aw = ah * 0.6, estrecha = aw > Cw * 0.5;
        const libre = (zz) => !items.some((it, j) => it.boca && (j % 2 ? 1 : -1) === lado && Math.abs(zz - zDeF(j)) < Cw / 2 + 70);
        const za = z + paso * r(-0.12, 0.12), zf = z + paso * r(0.3, 0.42), zb = z - paso * r(0.3, 0.42);
        if (r() < 0.85 && libre(za)) {
          const pino = r() < 0.4, mh = alto(pino ? 0.33 : 0.31);
          out.push(estrecha ? dePie(lado * (Cw / 2 - mh * 0.3), za, mh * 0.55, mh, pino ? 'planta2' : 'planta', false, M)
            : dePie(lado * (Cw / 2 - aw * 0.3), za, aw, ah, pino ? 'abeto' : 'arbol', false, M));
        }
        const q = r();
        if (q < 0.45 && libre(zf)) out.push(dePie(lado * (Cw / 2 - 22 * k), zf, alto(0.27), alto(1.17), 'farola', false, M));
        else if (q >= 0.45 && q < 0.85 && libre(zb)) out.push(caja(lado, zb, 150 * k, alto(0.12), 44 * k, 'banco', M));
      });
      return out;
    };
    c.mide = () => {
      const M = c.medidas = medidas(), { Cw, Ch, T } = M;
      variables(seccion, M, largo);
      c.colocaCarteles();
      // El suelo, el techo y las paredes van por tramos del tamaño de una baldosa: el que queda junto a quien mira ya está fuera de la pantalla
      for (const t of tramos) t.e.remove();
      for (const a of adornos) a.remove();
      tramos = []; adornos = [];
      const n = Math.ceil(largo / T);
      if (exterior) { tramos = suelos(inicio, largo, T, n); for (const t of tramos) mundo.prepend(t.e); }
      else for (let k = -Math.ceil(ATRAS / T); k < n; k++) for (const clase of ['suelo', 'techo', 'lado izq', 'lado der']) {
        const e = crea('div', { class: `plano ${clase}${k % 2 ? ' par' : ''}${clase === 'techo' && k % 3 === 1 ? ' luz' : ''}` });
        e.style.setProperty('--zc', k * T + T / 2 + 'px'); e.style.setProperty('--osc', (Math.max(0, k) / n * 0.36).toFixed(3));
        mundo.prepend(e); tramos.push({ e, cerca: k * T });
      }
      // El mobiliario: frente a cada puerta, en la pared de enfrente
      const pon = (...es) => { for (const e of es) { mundo.append(e); adornos.push(e); } };
      const alto = (f) => Math.round(Ch * f);
      if (exterior) pon(...mueblesCalle(c.items, zDe, PASO, M));
      else c.items.forEach((_, i) => {
        const lado = i % 2 ? -1 : 1, z = zDe(i);
        if (i % 3 === 0) {
          pon(caja(lado, z, 230, alto(0.6), 30, 'taquillas'), dePie(lado * (Cw / 2 - 40), z + 170, alto(0.17), alto(0.31), 'planta'));
        } else if (i % 3 === 1) {
          pon(enPared(lado, z, alto(0.42), alto(0.28), alto(0.42), 'tablon'), caja(lado, z, 170, alto(0.13), 46, 'banco'));
        } else {
          pon(enPared(lado, z - 40, alto(0.14), alto(0.14), alto(0.66), 'reloj'), enPared(lado, z + 110, alto(0.085), alto(0.18), alto(0.2), 'extintor'), dePie(lado * (Cw / 2 - 44), z - 40, alto(0.18), alto(0.33), 'planta2'));
        }
      });
      if (!exterior) pon(dePie(-(Cw / 2 - 44), 250, alto(0.18), alto(0.33), 'planta2'), dePie(Cw / 2 - 44, 330, alto(0.17), alto(0.31), 'planta'));
    };
    // Los carteles miran a quien viene: de cara a la entrada o, si se ha dado la vuelta, de cara al fondo
    // El de una bocacalle, sobre un poste en su esquina del fondo: en la de delante quedaba encima de quien llega
    const sitioCartel = (it, i, z, M, espaldas) => {
      const { Cw, Ch, sw } = M, lado = i % 2 ? 1 : -1, zz = it?.boca ? z + Cw / 2 + sw / 2 + 20 : z;
      return `translate3d(${lado * (Cw / 2 - sw / 2 - 4)}px, ${-Ch / 2 + Ch * 0.1}px, ${-zz}px)${espaldas ? ' rotateY(180deg)' : ''}`;
    };
    c.colocaCarteles = () => { c.carteles.forEach((el, i) => { el.style.transform = sitioCartel(c.items[i], i, zDe(i), c.medidas, c.espaldas); }); };
    c.pinta = (modo) => {
      mundo.classList.toggle('anda', modo === 'anda'); mundo.classList.toggle('suelta', modo === 'suelta');
      // Al dejar la placa, la vista vuelve a la altura de siempre y la lista, como estaba
      if (c.frentePlaca && (Math.abs(c.camara.z - c.frentePlaca.z) > 3 || Math.abs(c.camara.x - c.frentePlaca.x) > 3 || Math.abs(c.camara.giro - c.frentePlaca.giro) > 1)) { c.frentePlaca = null; c.camara.y = 0; vuelveGuia(); }
      mundo.style.transform = `translateZ(0px) rotateX(0deg) rotateY(${c.camara.giro}deg) translate3d(${-c.camara.x}px, ${-(c.camara.y || 0)}px, ${c.camara.z}px)`;
      // Al darse la vuelta, los carteles se giran para leerse desde el otro lado: a mitad del giro, cuando no se ven
      const esp = c.deEspaldas();
      if (esp !== c.espaldas) {
        c.espaldas = esp; clearTimeout(trasGiro);
        if (modo === 'suelta' || quieto) c.colocaCarteles(); else trasGiro = setTimeout(c.colocaCarteles, modo === 'anda' ? 140 : 450);
        ponVuelta();
      }
      // Un cartel que queda pegado a la cara o detrás no se ve
      c.carteles.forEach((el, i) => el.classList.toggle('pasado', (zDe(i) - c.camara.z) * (esp ? -1 : 1) < 240));
      if (seguro) {
        for (const t of tramos) t.e.classList.toggle('oculto', t.cerca - c.camara.z < 12);
        c.puertas.forEach((p, i) => p.classList.toggle('oculto', zDe(i) - c.medidas.dw / 2 - c.camara.z < 12));
      }
      c.alPintar?.(modo);
    };
    // Llevar la cámara a un sitio. En el modo de reserva se mueve fotograma a fotograma, para ir quitando lo que queda atrás
    c.lleva = (destino, ms = 900) => new Promise((ok) => {
      if (!seguro) {
        if ('giro' in destino) destino.giro = junto(destino.giro);
        if (!('y' in destino)) destino.y = 0; // la altura de los ojos solo cambia ante una placa
        Object.assign(c.camara, destino);
        // Lo que dura el paso, el que se pide
        mundo.style.transitionDuration = ms >= 400 ? ms + 'ms' : '';
        c.pinta(ms < 400 ? 'anda' : undefined);
        setTimeout(() => { mundo.style.transitionDuration = ''; ok(); }, quieto ? 0 : ms);
        return;
      }
      cancelAnimationFrame(animacion);
      const z0 = c.camara.z, z1 = destino.z ?? c.camara.z, t0 = performance.now();
      c.camara.giro = 0; c.camara.x = 0;
      if (quieto || !ms) { c.camara.z = z1; c.pinta('suelta'); ok(); return; }
      const paso = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / ms));
        c.camara.z = z0 + (z1 - z0) * (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2); c.pinta('suelta');
        if (p < 1) animacion = requestAnimationFrame(paso); else ok();
      };
      animacion = requestAnimationFrame(paso);
    });
    // Darse la vuelta: de mirar al fondo a mirar a la entrada, y al revés
    c.daLaVuelta = async () => {
      if (ocupado || seguro) return;
      ocultaPista();
      await c.lleva({ giro: c.deEspaldas() ? 0 : 180 }, 900);
    };
    // Salir por la puerta de la entrada: se va hasta ella, se abre y se pasa. Quien sale andando hacia atrás (1.33.3) no se
    // da la vuelta: sale de espaldas y, fuera, queda de cara a la puerta por la que ha salido
    c.sale = async () => {
      if (ocupado || !c.alSalir) return;
      const atras = !c.deEspaldas();
      ocupado = true; ocultaPista();
      if (!seguro && !quieto) { salida?.classList.add('abierta'); await c.lleva({ z: ZMIN, x: 0, giro: atras ? 0 : 180 }, 750); }
      ocupado = false;
      await c.alSalir(atras);
      salida?.classList.remove('abierta');
    };
    // La puerta que se tiene delante: girado hacia un lado (como mucho unos 37° de más o de menos) y a su altura. Las
    // puertas de la izquierda son las pares, como en «entra»
    c.puertaDelante = () => {
      const s = Math.sin(c.camara.giro * Math.PI / 180);
      if (Math.abs(s) < 0.8) return -1;
      let mejor = -1, d = PASO * 0.95;
      c.items.forEach((it, i) => { const k = Math.abs(zDe(i) - c.camara.z); if (!it.boca && i % 2 === (s > 0 ? 1 : 0) && k < d) { d = k; mejor = i; } });
      return mejor;
    };
    // La bocacalle que se tiene delante, girado hacia ella y en su entrada
    c.bocaDelante = () => {
      const s = Math.sin(c.camara.giro * Math.PI / 180);
      if (Math.abs(s) < 0.7) return -1;
      // Se entra aunque no se esté justo delante: en el móvil la bocacalle es estrecha y un paso la salta
      let mejor = -1, d = Math.max(c.medidas.Cw / 2 - 30, PASO / 2 - 20);
      c.items.forEach((it, i) => { const k = Math.abs(zDe(i) - c.camara.z); if (it.boca && i % 2 === (s > 0 ? 1 : 0) && k < d) { d = k; mejor = i; } });
      return mejor;
    };
    c.limites = () => [zMin, c.tope()];
    c.bocaEntera = bocaEntera;
    let empuje = 0, empujeDe = -1, empujeSale = 0;
    c.anda = (z, modo = 'anda') => {
      if (ocupado) return;
      // De cara a una puerta, avanzar es entrar por ella: hace falta empujar un poco, para no entrar sin querer al girarse
      const i = seguro ? -1 : c.puertaDelante(), avance = (z - c.camara.z) * (c.deEspaldas() ? -1 : 1);
      if (i >= 0 && avance > 0 && c.alEntrar) {
        empuje = (empujeDe === i ? empuje : 0) + avance; empujeDe = i;
        if (empuje > 70) { empuje = 0; c.entra(i); }
        return;
      }
      empuje = 0;
      // Quien sigue andando hacia la puerta de la entrada, sale por ella: de cara a ella o andando hacia atrás, y también con
      // el dedo (1.33.3; antes solo de cara a ella, y con el dedo no se salía). Hace falta empujar un poco pasada la entrada,
      // como para entrar por una puerta. En la calle no hay puerta: andando hacia atrás se pasa a la escena de la que sale
      // (salvo en el modo de reserva)
      const desde = seguro ? 0 : zMin;
      if (z < desde && c.alSalir && (!exterior || seguro)) {
        empujeSale += desde - z;
        if (empujeSale > 30) { empujeSale = 0; c.sale(); return; }
      } else empujeSale = 0;
      z = Math.max(desde, Math.min(c.tope(), z));
      // Fuera de una bocacalle se anda por el medio de la calle
      if (c.camara.boca < 0 && c.camara.x) c.camara.x = Math.abs(c.camara.x) < 8 ? 0 : c.camara.x * 0.5;
      if (seguro && modo !== 'suelta') c.lleva({ z }, 280); else { cancelAnimationFrame(animacion); c.camara.z = z; c.pinta(modo); }
      c.alMover?.(modo);
    };
    // Avanzar «d» hacia donde se mira (hacia atrás, si es negativo). En la calle de los niveles, de cara a una bocacalle, se
    // entra por ella andando; dentro de ella se anda a lo largo de ella, y al pasar de su orilla se está en su calle (1.23.0)
    c.avanza = (d, modo = 'anda') => {
      if (ocupado || !d) return;
      const cam = c.camara, s = Math.sin(cam.giro * Math.PI / 180);
      if (exterior && !seguro) {
        if (cam.boca >= 0) {
          const l = cam.boca % 2 ? 1 : -1, dir = Math.abs(s) >= 0.3 ? Math.sign(s) : -l;
          let x = Math.max(-c.medidas.Cw / 2 - LV, Math.min(c.medidas.Cw / 2 + LV, cam.x + d * dir));
          if (x * l <= 0) { x = 0; cam.boca = -1; }
          cam.x = x; cancelAnimationFrame(animacion); c.pinta(modo); c.alMover?.(modo);
          return;
        }
        const b = d > 0 ? c.bocaDelante() : -1;
        if (b >= 0) {
          cam.boca = b; cam.z = zDe(b); cam.x = (b % 2 ? 1 : -1) * Math.min(d, 200); bocaEntera(b);
          cancelAnimationFrame(animacion); c.pinta(modo); c.alMover?.(modo);
          return;
        }
      }
      c.anda(cam.z + d * (c.deEspaldas() ? -1 : 1), modo);
    };

    // Montar el corredor con sus puertas: cada elemento es { nombre, sub, color }
    c.vacia = () => { mundo.replaceChildren(); c.carteles = []; c.puertas = []; };
    // Cada calle se ve desde las demás tal como es (1.23.0): una calle vista desde otra se dibuja con lo mismo que por dentro
    // (sus edificios, puertas, carteles, árboles, farolas, bancos y suelo), en su sitio y a su escala
    // Los edificios de la calle de los niveles: entre una bocacalle y la siguiente del mismo lado, uno sin puerta, tan ancho
    // como cabe; antes de las dos primeras, uno que llega hasta el principio de la calle, si cabe
    const entreBocas = (items, paso, Cw) => items.flatMap((it, j) => {
      const lado = j % 2 ? 'der' : 'izq', zc = Z0 + j * paso, kw = (2 * paso - Cw - 60) / FRENTE, color = (k) => PALETA[(j * 3 + k) % PALETA.length];
      const es = [{ lado, zc: zc + paso, semilla: 'entre' + it.nombre, color: color(1), kw }];
      const z0 = 30, z1 = zc - Cw / 2 - 30;
      if (j < 2 && z1 - z0 > 200) es.push({ lado, zc: (z0 + z1) / 2, semilla: 'antes' + it.nombre, color: color(2), kw: (z1 - z0) / FRENTE });
      return es;
    });
    // Una calle vista desde fuera, con sus medidas «M»: «d» dice sus elementos, su paso, su título y lo de debajo. Opciones:
    // «limite», cuántos elementos se dibujan; «inicio», dónde empieza su suelo; «hijos», si se ven las calles de sus
    // bocacalles; «sin», la bocacalle que no se dibuja (la calle en la que se está)
    c.vista = (d, M, op = {}) => {
      const g = crea('div', { class: 'vista-calle' }), n = d.items.length, zV = (i) => Z0 + i * d.paso, largoV = zV(n - 1) + 700;
      const lim = Math.min(n, op.limite ?? n), hasta = lim < n ? zV(lim - 1) + d.paso * 0.6 : largoV;
      variables(g, M, largoV);
      const its = d.items.slice(0, lim), els = suelos(op.inicio ?? 0, hasta, M.T, Math.ceil(largoV / M.T)).map((t) => t.e);
      if (lim === n) els.push(crea('div', { class: 'plano fondo' }, crea('div', { class: 'cartel-fondo' }, d.titulo, crea('small', {}, d.sub))));
      its.forEach((it, i) => {
        const lado = i % 2 ? 'der' : 'izq';
        if (it.boca) { if (op.hijos !== false && i !== op.sin) els.push(vistaBoca(it, i, d.paso, M)); }
        else {
          els.push(...bloque(lado, zV(i), it.nombre, it.color));
          const puerta = crea('div', { class: `puerta-aula ${lado}` }, crea('span', { class: 'hoja' }, crea('i')));
          puerta.style.setProperty('--color', it.color); puerta.style.setProperty('--zc', zV(i) + 'px');
          els.push(puerta);
        }
        const cartel = crea('div', { class: 'cartel' + (it.boca ? ' boca' : '') }, crea('b', {}, it.nombre), crea('span', {}, it.sub));
        cartel.style.setProperty('--color', it.color); cartel.style.transform = sitioCartel(it, i, zV(i), M, false);
        els.push(cartel);
      });
      if (its[0]?.boca) for (const e of entreBocas(d.items, d.paso, M.Cw)) if (e.zc < hasta + d.paso) els.push(...bloque(e.lado, e.zc, e.semilla, e.color, e.kw));
      els.push(...mueblesCalle(its, zV, d.paso, M));
      g.append(...els);
      return g;
    };
    // La calle de una bocacalle, en su sitio de la calle de los niveles: sus primeros edificios
    const vistaBoca = (it, j, paso, M, entera) => {
      const v = c.vista(it.calle, M, { limite: entera ? undefined : VISTOS, inicio: inicioBoca(M.Cw), hijos: false });
      v.style.transform = deHijo(unionBoca(j, paso, M.Cw));
      return v;
    };
    // Un edificio de la calle: un bloque con fachada, parte de atrás y dos flancos. Cada cara va suelta y solo se dibuja
    // si mira a la cámara: Chrome no ordena bien las que quedan detrás. Cada edificio, distinto de los demás y siempre
    // igual: su alto, su fondo, su ancho, sus ventanas, su cornisa y si lleva toldo
    const bloque = (lado, zc, semilla, color, kw) => {
      const r = azar(semilla), ka = r(0.8, 1.15), cols = 3 + Math.floor(r(0, 3)), filas = ka > 1.02 && cols < 5 ? 3 : 2;
      const cuadradas = r() < 0.35 ? ' cuadradas' : '';
      const ventanas = (n) => crea('div', { class: 'ventanas' + cuadradas }, ...Array.from({ length: n }, () => crea('i')));
      const caras = [crea('div', { class: `plano cara trasera ${lado}` }, ventanas(cols * 2)), crea('div', { class: `plano cara flanco cercano ${lado}` }, ventanas(6)),
        crea('div', { class: `plano cara flanco lejano ${lado}` }, ventanas(6)),
        crea('div', { class: `plano cara fachada ${lado}${r() < 0.4 ? ' sin-toldo' : ''}` }, crea('div', { class: 'tejado' }), ventanas(cols * filas), crea('div', { class: 'toldo' }))];
      const forma = { '--ka': ka.toFixed(3), '--kd': r(0.72, 1).toFixed(3), '--kw': r(0.82, 1).toFixed(3), '--cols': cols, '--cornisa': r(5, 11).toFixed(1) + '%', '--tono-m': Math.round(r(24, 46)) + '%' };
      if (kw) forma['--kw'] = kw.toFixed(3);
      for (const cara of caras) {
        for (const [k, v] of Object.entries(forma)) cara.style.setProperty(k, v);
        cara.style.setProperty('--color', color); cara.style.setProperty('--zc', zc + 'px');
      }
      return caras;
    };
    c.monta = (items, titulo, sub, opciones = {}) => {
      mundo.replaceChildren(); tramos = []; adornos = [];
      PASO = c.PASO = opciones.paso || BASE; inicio = opciones.inicio ?? -ATRAS; zMin = opciones.zMin ?? ZMIN;
      c.items = items; c.carteles = []; c.puertas = []; c.placaFondo = null; c.puertaEmergencia = null; c.espaldas = false;
      if (exterior) mundo.append(crea('div', { class: 'plano terreno' }));
      largo = zDe(items.length - 1) + (exterior ? 700 : 560);
      const fondo = crea('div', { class: 'plano fondo' }, crea('div', { class: 'cartel-fondo' }, titulo, crea('small', {}, sub)), crea('div', { class: 'ventana' }));
      mundo.append(fondo);
      // En un pasillo, en medio de la pared del fondo, entre el rótulo y la ventana, la placa con el código QR del edificio (1.26.0): dentro hay
      // sitio para ponerse delante de ella, de frente, a la distancia que haga falta
      const pl = opciones.placa;
      if (!exterior && pl) {
        const placa = crea('button', { type: 'button', class: 'placa-qr' }, qrSvg(new URL(pl.ir, location.href).href), crea('span', {}, pl.placa));
        placa.setAttribute('aria-label', `${pl.placa}: ${titulo}`);
        placa.addEventListener('click', () => { compartir(pl.ir, placa); c.aPlaca(); });
        fondo.insertBefore(placa, fondo.lastChild); c.placaFondo = placa;
      }
      // Detrás de donde se empieza: en un pasillo, la pared de la entrada con la puerta de salir. En la calle no hay nada que
      // la cierre (1.23.0): detrás se ve la escena de la que sale, que pone «opciones.detras»
      if (exterior) salida = null;
      else {
        salida = crea('button', { type: 'button', class: 'puerta-campus', tabIndex: -1 }, crea('i'), crea('i'));
        salida.setAttribute('aria-label', T('salir_campus'));
        salida.addEventListener('click', () => c.sale());
        mundo.append(crea('div', { class: 'plano fondo atras' }, crea('div', { class: 'cartel-fondo salida' }, T('salida'), crea('small', {}, T('al_campus'))), salida));
      }
      items.forEach((it, i) => {
        const lado = i % 2 ? 'der' : 'izq';
        if (exterior && !it.boca) mundo.append(...bloque(lado, zDe(i), it.nombre, it.color));
        // La puerta se ve de lado; quien la nombra, también para el teclado y los lectores de pantalla, es el cartel
        const puerta = crea('button', { type: 'button', class: `puerta-aula ${lado}${it.boca ? ' boca' : ''}`, tabIndex: -1 }, crea('span', { class: 'hoja' }, crea('i')));
        puerta.setAttribute('aria-hidden', 'true');
        puerta.style.setProperty('--color', it.color); puerta.style.setProperty('--zc', zDe(i) + 'px');
        const cartel = crea('button', { type: 'button', class: 'cartel' + (it.boca ? ' boca' : '') }, crea('b', {}, it.nombre), crea('span', {}, it.sub));
        cartel.style.setProperty('--color', it.color);
        mundo.append(puerta, cartel);
        c.puertas.push(puerta); c.carteles.push(cartel);
        for (const e of [puerta, cartel]) {
          e.addEventListener('click', () => c.entra(i));
          e.addEventListener('pointerenter', () => { puerta.classList.add('marcada'); cartel.classList.add('marcada'); });
          e.addEventListener('pointerleave', () => { puerta.classList.remove('marcada'); cartel.classList.remove('marcada'); });
        }
        // Con el tabulador, se avanza hasta el cartel que tiene el foco
        cartel.addEventListener('focus', () => { if (!ocupado && cartel.matches(':focus-visible')) { c.camara.giro = junto(0); c.anda(zDe(i) - Z0); } });
      });
      // En un pasillo, al final, en la pared donde tocaría la puerta siguiente, la salida de emergencia (1.27.0): con su
      // señal verde encima y la barra para empujar, lleva directamente a la entrada del campus, delante del poste
      if (!exterior) {
        const lado = items.length % 2 ? 'der' : 'izq', z = largo - 170;
        const senal = crea('span', { class: 'senal' }, crea('b', {}, T('emergencia')));
        senal.insertAdjacentHTML('afterbegin', SENAL_EMERGENCIA);
        const e = crea('button', { type: 'button', class: `puerta-aula emergencia ${lado}` }, crea('span', { class: 'hoja' }, crea('i')), senal);
        e.setAttribute('aria-label', `${T('emergencia')}: ${T('a_entrada')}`);
        e.title = `${T('emergencia')}: ${T('a_entrada')}`;
        e.style.setProperty('--zc', z + 'px'); e.dataset.z = z;
        e.addEventListener('click', () => c.emergencia());
        mundo.append(e); c.puertaEmergencia = e;
      }
      const M = medidas();
      if (exterior && items[0]?.boca) for (const e of entreBocas(items, PASO, M.Cw)) mundo.append(...bloque(e.lado, e.zc, e.semilla, e.color, e.kw));
      Object.assign(c.camara, { z: 0, x: 0, giro: 0, boca: -1 });
      c.mide();
      // Lo que se ve de las otras calles: por cada bocacalle, la suya, y detrás, la escena de la que sale esta
      if (exterior) {
        vistasBoca = items.map((it, j) => it.boca ? vistaBoca(it, j, PASO, c.medidas) : null);
        mundo.append(...vistasBoca.filter(Boolean));
        if (opciones.detras) mundo.append(opciones.detras(c.medidas));
      }
      c.pinta('suelta');
    };

    // Entrar: se camina hasta la puerta, se gira hacia ella, se abre y se pasa
    c.entra = async (i) => {
      if (ocupado || seccion.hidden) return;
      ocupado = true; ocultaPista();
      const lado = i % 2 ? 1 : -1;
      // Por una bocacalle se entra andando, sin cortes: hasta pasar su orilla, y la calle sigue (1.23.0)
      if (c.items[i]?.boca && !seguro && c.alUnir) {
        if (c.camara.boca !== i) { if (c.camara.boca >= 0) await c.lleva({ x: 0 }, 450); await c.lleva({ z: zDe(i), x: 0, giro: 90 * lado }, 1000); }
        c.camara.boca = i; bocaEntera(i);
        await c.lleva({ x: lado * (c.medidas.Cw / 2 + 80), giro: 90 * lado }, 800);
        ocupado = false;
        await c.alUnir();
        return;
      }
      if (seguro) { await c.lleva({ z: zDe(i) - Z0 }, 700); c.puertas[i].classList.add('abierta'); await espera(950); }
      else {
        c.puertas[i].classList.add('abierta');
        await c.lleva({ z: zDe(i), x: 0, giro: 90 * lado }, 1000);
        await c.lleva({ x: lado * (c.medidas.Cw / 2 - 30) }, 380);
      }
      seccion.classList.add('fuera');
      await espera(300);
      await c.alEntrar(i);
      seccion.classList.remove('fuera');
      ponDireccion();
      ocupado = false;
    };
    // Salir por la puerta de emergencia: se va hasta ella, se gira hacia ella, se abre y se pasa, y se está en la entrada
    c.emergencia = async () => {
      const p = c.puertaEmergencia;
      if (ocupado || seccion.hidden || !p || !c.alEmergencia) return;
      ocupado = true; ocultaPista();
      const lado = p.classList.contains('der') ? 1 : -1, z = Number(p.dataset.z);
      p.classList.add('abierta');
      if (seguro) { await c.lleva({ z: Math.max(0, z - Z0) }, 700); await espera(950); }
      else if (!quieto) {
        await c.lleva({ z, x: 0, giro: 90 * lado, boca: -1 }, Math.max(1000, Math.min(2200, 500 + Math.abs(z - c.camara.z) * 0.6)));
        await c.lleva({ x: lado * (c.medidas.Cw / 2 - 30) }, 380);
      }
      ocupado = false;
      await c.alEmergencia();
      p.classList.remove('abierta');
    };
    // Ponerse delante de la placa del fondo del pasillo, de frente, para escanear el código (1.25.8, 1.26.0): los ojos, a la
    // altura del código, y a la distancia con la que la placa cabe entera, con su aviso, entre la cabecera y lo de abajo (la
    // lista y, en un móvil, los botones de moverse), sin que el código pase del 40 % del sitio libre ni baje de 120 píxeles.
    // Si no cabe con la lista desplegada, la lista se pliega mientras se mira la placa y vuelve en cuanto se anda
    c.aPlaca = async () => {
      const placa = c.placaFondo;
      if (ocupado || seccion.hidden || !placa) return;
      const V = lienzo.clientWidth, H = lienzo.clientHeight, fondo = placa.parentElement;
      const rotulo = placa.querySelector('span:not(.copiado)'), nota = placa.querySelector('.copiado');
      // Del centro del código al borde de arriba de la placa, y de ahí a lo más bajo del aviso
      const arriba = rotulo.offsetTop / 2 + 2, abajo = Math.max(placa.offsetHeight, nota ? nota.offsetTop + nota.offsetHeight : 0) - arriba;
      const qx = placa.offsetLeft + placa.offsetWidth / 2 - fondo.offsetWidth / 2, qy = placa.offsetTop + arriba - fondo.offsetHeight / 2;
      const codigo = placa.offsetWidth * 0.86;
      const cab = $('header').getBoundingClientRect().bottom + 8, y0 = H / 2, mando = $('#lejos');
      const mandos = mando.getBoundingClientRect().top > y0 ? mando.offsetHeight + 8 : 0;
      const quiere = (pie) => Math.max(700 * arriba / Math.max(1, y0 - cab), 700 * abajo / Math.max(1, H - pie - mandos - 16 - y0),
        700 * placa.offsetWidth * 2.2 / V, 700 * codigo / (0.4 * Math.max(1, Math.min(V, H - pie - mandos - cab))));
      const tope = 700 * codigo / 120;
      let d = quiere(guia.offsetHeight);
      if (d > tope && plegarUnRato) { const pl = altoGuiaPlegada(); if (pl < guia.offsetHeight) { d = quiere(pl); plegarUnRato(); } }
      d = Math.max(60, Math.min(tope, d));
      // En el modo de reserva solo se anda en línea recta: lo bastante lejos para ver la pared entera
      if (seguro) d = Math.max(d, 700 * c.medidas.Cw * 1.05 / V);
      // Si el aviso no cabe por abajo, los ojos un poco más bajos, para que la placa suba por el hueco que deja la cabecera
      const suelo = H - (guia.classList.contains('abierta') ? guia.offsetHeight : altoGuiaPlegada()) - mandos - 10;
      const sobra = y0 + 700 * abajo / d - suelo, hueco = y0 - 700 * arriba / d - cab;
      const y = qy + Math.max(0, Math.min(sobra, hueco)) * d / 700;
      const z = largo - d, x = qx;
      c.frentePlaca = null;
      ocupado = true; ocultaPista();
      const ms = Math.max(700, Math.min(2400, 450 + Math.hypot(z - c.camara.z, x - c.camara.x) * 0.35));
      await c.lleva({ z, x, y, giro: 0, boca: -1 }, ms);
      ocupado = false;
      c.frentePlaca = { z: c.camara.z, x: c.camara.x, giro: c.camara.giro };
    };
    // Volver a aparecer delante de la puerta «i», de espaldas a ella, y girarse hacia el corredor
    // «atras»: se ha salido andando hacia atrás, y se aparece de cara a la puerta, no de espaldas (1.33.3)
    c.reaparece = async (i, andando, atras) => {
      const lado = i % 2 ? 1 : -1, pie = Math.max(0, zDe(i) - Z0), animado = andando !== false && !quieto;
      c.puertas[i]?.classList.remove('abierta'); c.mide();
      if (animado) {
        Object.assign(c.camara, seguro ? { z: pie, x: 0, giro: 0, boca: -1 } : { z: zDe(i), x: 0, giro: (atras ? 90 : -90) * lado, boca: -1 }); c.pinta('suelta');
        seccion.classList.add('fuera');
        await cuadro();
        seccion.classList.remove('fuera');
      }
      Object.assign(c.camara, { z: pie, x: 0, giro: 0, boca: -1 }); c.pinta(animado ? undefined : 'suelta');
      c.carteles[i]?.focus({ preventScroll: true });
      await espera(animado ? 900 : 0);
    };
    return c;
  };
  const calle = hazCorredor($('#campus'), true), pas = hazCorredor($('#pasillo'), false), plazaSec = $('#plaza');
  // ───── Las uniones (1.23.0): de la plaza salen la avenida y las dos calles de los niveles, y de cada calle de los niveles, la
  // de cada nivel. Cada unión dice dónde empieza la calle en la escena de la que sale («ox», «oz»), hacia dónde va
  // («phi») y a qué escala se ve («k»: la plaza y las calles tienen los ojos a distinta altura). Así cada escena puede
  // dibujar la de al lado tal como es, y al cruzar la unión se pasa de una a otra sin que se note: quien mira queda en el
  // mismo sitio y mirando a lo mismo. «umbral»: dónde se cruza, en la calle
  const deHijo = (J) => `translate3d(${J.ox}px, ${J.dy || 0}px, ${J.oz}px) rotateY(${J.phi}deg) scale3d(${J.k}, ${J.k}, ${J.k})`;
  const dePadre = (J) => `scale3d(${1 / J.k}, ${1 / J.k}, ${1 / J.k}) rotateY(${-J.phi}deg) translate3d(${-J.ox}px, ${-(J.dy || 0)}px, ${-J.oz}px)`;
  const giraXZ = (x, z, g) => { const r = g * Math.PI / 180, co = Math.cos(r), si = Math.sin(r); return [x * co + z * si, -x * si + z * co]; };
  // Dónde está quien mira en la calle, sabiendo dónde está en la escena de la que sale, y al revés
  const alHijo = (J, cam) => { const [X, Z] = giraXZ(cam.x - J.ox, -cam.z - J.oz, -J.phi); return { x: X / J.k, z: -Z / J.k, giro: cam.giro + J.phi }; };
  const alPadre = (J, cam) => { const [X, Z] = giraXZ(cam.x * J.k, -cam.z * J.k, J.phi); return { x: X + J.ox, z: -(Z + J.oz), giro: cam.giro - J.phi }; };
  // La calle de la bocacalle «b» de una calle de los niveles: empieza a LV de su orilla, y se pasa a ella un poco después
  const unionBoca = (b, paso, Cw) => { const s = b % 2 ? 1 : -1; return { ox: s * (Cw / 2 + LV), oz: -(640 + b * paso), phi: -90 * s, k: 1, umbral: -LV + 40 }; };
  // Su suelo empieza donde acaba el bordillo de la calle de los niveles
  const inicioBoca = (Cw) => Math.round(-LV + 0.078 * Cw) + 1;
  const corredor = () => (edificio ? pas : calle);
  const muestraEscena = (cual) => { for (const s of [plazaSec, calle.seccion, pas.seccion, aula]) s.hidden = s !== cual; if (cual !== aula) quitaSala(); };

  // El título de arriba, el botón de volver y la dirección dicen dónde se está
  const ponTitulo = () => {
    const [t, s, v] = dentro ? [dentro.nombre, `${edificio.nombre} · ${cuentaDe(edificio)(dentro.n)}`, T('pasillo')]
      : edificio ? [edificio.nombre, `${T('aulas_n', { n: edificio.aulas.length })} · ${cuentaDe(edificio)(edificio.n)}`, T(edificio.bib ? 'plaza' : 'calle')]
        : plaza ? [T('campus'), `${T(fueraP() ? 'entrada' : 'plaza')} · ${apl(Object.keys(REC).length)}`, T(fueraP() ? 'lista' : 'entrada')]
          : cruce ? [T('calle_niveles'), `${T('calles_n', { n: nivelesDe(cruce).length })} · ${apl(cuentaNiveles(nivelesDe(cruce)))}`, T('plaza')]
            : [nivel ? T('calle_de', { n: Tn(nivel) }) : T('todo'), `${T('edif_n', { n: E.length })} · ${apl(TOTAL)}`, T(nivel ? 'niveles' : 'plaza')];
    $('#rotulo').textContent = t; $('#sub').textContent = s;
    $('#volver').hidden = !v; $('#volver span').textContent = v;
    ponLejos();
    document.title = t === T('campus') ? t : `${t} · ${T('campus')}`;
  };
  const ponDireccion = (recurso, sustituye) => {
    const h = edificio ? '#' + edificio.id + (dentro ? '/' + dentro.id + (recurso ? '/' + recurso : '') : '') : '', q = plaza || edificio?.bib ? '' : cruce ? '?calle=niveles-' + cruce : '?nivel=' + (nivel ? clave(nivel) : 'todos');
    if (location.hash === h && location.search === conTraido(q)) return;
    history[sustituye ? 'replaceState' : 'pushState'](null, '', location.pathname + conTraido(q) + h);
  };
  // Lo que ocupa la barra de abajo, para que el aviso quede siempre encima de ella
  new ResizeObserver(() => lienzo.style.setProperty('--pie', guia.offsetHeight + 'px')).observe(guia);
  // Y lo que ocupa la cabecera, para que en un móvil los mandos queden siempre debajo de ella
  new ResizeObserver(() => lienzo.style.setProperty('--cab', $('header').offsetHeight + 'px')).observe($('header'));
  // El botón de ver el campus desde lejos, solo en la calle
  const botonLejos = $('#lejos');
  const ponLejos = () => {
    botonLejos.hidden = false; // el plano, siempre a mano (1.21.0: sustituye a la vista desde lejos)
    ponVuelta();
  };
  // ───── La plaza de la entrada: un poste con un cartel por calle, la de todo el campus y la de cada nivel educativo ─────
  // Cada calle es la misma, solo con lo que sirve para su nivel (ADR 0004)
  const COLOR_NIVEL = { Infantil: '#f08a4b', Primaria: '#f2b632', Secundaria: '#58b89a', Bachillerato: '#5aa3dc', FP: '#a48be0', Universidad: '#7b83d9', 'Personas adultas': '#d1568a', Profesorado: '#e8695d' };
  // Las calles de los niveles: a la izquierda de la plaza (al oeste) los niveles pares del poste y a la derecha (al este) los
  // impares, como apuntan sus carteles. De la calle de los niveles de cada lado sale la de cada uno de sus niveles
  const cuentaNiveles = (ns) => Object.values(REC).filter((r) => r.niveles.some((n) => ns.includes(n))).length;
  const nivelesCon = NIVELES.filter((n) => cuentaNiveles([n]));
  const nivelesDe = (lado) => nivelesCon.filter((n, i) => (i % 2 === 0) === (lado === 'oeste'));
  const ladoDe = (n) => (nivelesDe('oeste').includes(n) ? 'oeste' : 'este');
  // Las bocacalles de la calle de los niveles de un lado, cada una con los edificios de su calle, para verlos al asomarse.
  // Lo ancho que es una calle (como en «mide») decide lo separadas que van: cada bocacalle es tan ancha como una calle
  const anchoCalle = () => Math.round(Math.max(250, Math.min(980, lienzo.clientWidth * 0.7)));
  // La placa de la puerta de un edificio o de un aula: la dirección de ese sitio, con el nivel por el que se va, y el título con
  // que se comparte (1.25.0)
  const placaDe = (n, e, a) => ({
    ir: `${e.bib ? '' : `?nivel=${n ? clave(n) : 'todos'}`}#${e.id}${a ? '/' + a.id : ''}`,
    placa: T(a ? 'placa_aula' : 'placa_edif'),
    titulo: [a?.nombre, e.nombre, T('campus')].filter(Boolean).join(' · '),
  });
  const pasoCruce = (Cw) => Math.max(440, Math.round((Cw + 520) / 2));
  // Lo que lleva cada calle: sus elementos, su paso, su título y lo de debajo
  const datosNivel = (n) => {
    const { E: es, TOTAL: t } = filtraPara(n);
    return { items: es.map((e) => ({ nombre: e.nombre, sub: apl(e.n), n: e.n, color: e.color, ...placaDe(n, e) })), paso: 440, titulo: 'Vibe Coding Educativo', sub: `${n ? Tn(n) + ' · ' : ''}${T('edif_n', { n: es.length })} · ${apl(t)}` };
  };
  const bocasDe = (lado) => nivelesDe(lado).map((n) => ({ nombre: T('calle_de', { n: Tn(n) }), sub: apl(cuentaNiveles([n])), n: cuentaNiveles([n]), color: COLOR_NIVEL[n] || '#9ca3af', boca: true, calle: datosNivel(n) }));
  const datosCruce = (lado) => {
    const ns = nivelesDe(lado);
    return { items: bocasDe(lado), paso: pasoCruce(anchoCalle()), titulo: T('calle_niveles'), sub: `${T('calles_n', { n: ns.length })} · ${apl(cuentaNiveles(ns))}` };
  };
  // De dónde sale la calle en la que se está: la avenida y las calles de los niveles, de la plaza; la de un nivel, de su
  // calle de los niveles, por la bocacalle «b»
  const padreDe = () => {
    if (cruce) return { tipo: 'plaza', d: cruce, J: unionPlaza(cruce) };
    if (!nivel) return { tipo: 'plaza', d: 'norte', J: unionPlaza('norte') };
    const lado = ladoDe(nivel), b = nivelesDe(lado).indexOf(nivel), Cw = anchoCalle();
    return { tipo: 'cruce', lado, b, J: unionBoca(b, pasoCruce(Cw), Cw) };
  };
  const montaCalle = () => {
    const p = padreDe(), d = cruce ? datosCruce(cruce) : datosNivel(nivel);
    let recorta = null;
    calle.alPintar = null;
    calle.monta(d.items, d.titulo, d.sub, {
      paso: d.paso, inicio: p.tipo === 'cruce' ? inicioBoca(anchoCalle()) : 0, zMin: p.J.umbral - 60,
      // Detrás, la escena de la que sale: la plaza o la calle de los niveles
      detras: (M) => {
        if (p.tipo === 'cruce') { const v = calle.vista(datosCruce(p.lado), M, { sin: p.b }); v.style.transform = dePadre(p.J); return v; }
        const v = plazaVista(p.d); v.el.style.transform = dePadre(p.J); recorta = v.recorta; return v.el;
      },
    });
    if (recorta) { calle.alPintar = (modo) => recorta(alPadre(p.J, calle.camara), modo); calle.alPintar('suelta'); }
  };
  // La plaza es una escena en perspectiva como la calle: el poste en medio, un seto alrededor y, por las tres salidas
  // (delante y a los lados), las calles con sus edificios. Quien mira empieza en la entrada, de cara al poste, y puede
  // andar, girarse y darse la vuelta. Todo lo grande son planos de un solo color (ADR 0004, «La memoria gráfica»)
  const mundoP = $('.mundo', plazaSec);
  // Se llega a la plaza a unos 950 píxeles del poste, cerca del seto de la entrada, para verlo entero con la plaza alrededor;
  // andando se puede uno acercar hasta tenerlo casi encima
  const INICIO_P = { x: 0, z: -250, giro: 0 };
  // Al abrir el campus se llega por fuera, por el camino, delante del arco de la entrada y de cara a él (1.20.0). Dónde
  // depende del ancho de la pantalla, para que el arco quepa: lo calcula montaPlaza
  let ENTRADA_P = { x: 0, z: -2200, giro: 0 };
  const pcam = { ...INICIO_P }; // dónde está quien mira: «z», lo que ha andado hacia el poste desde donde está el poste a 700
  // «G»: la medida con que se dibuja la plaza (el suelo está a G por debajo del centro de la escena); «E», la altura de los
  // ojos sobre ese suelo (1.33.2). Antes los ojos estaban a G, y la plaza se veía como desde casi tres metros: la puerta de la
  // biblioteca quedaba por debajo de ellos. Con E = 0,53·G se ven como en los pasillos y las calles, a dos tercios de la
  // altura de una puerta; la cámara baja G − E y todo lo demás sigue igual
  const OJOS_P = 0.53;
  const PL = { D: 700, P: 1100, S: 420, G: 300, E: 159 }; // distancia al poste, medio lado de la plaza, lado de un edificio, medida de la plaza y altura de los ojos
  const juntoP = (g, actual = pcam.giro) => g + 360 * Math.round((actual - g) / 360);
  const deEspaldasP = () => Math.cos(pcam.giro * Math.PI / 180) < 0;
  // Lo que queda a la espalda de quien mira no se dibuja: Safari lo pinta al revés encima de lo demás. «sitiosP» guarda dónde está cada pieza
  let sitiosP = [], carasPoste = [], arcoPartes = [], posteEntrada = null, dorsoTablon = null, trasMoverP = 0;
  // Fuera de la plaza: en el camino de la entrada, pasado el seto
  const fueraP = () => -pcam.z > -PL.D + PL.P + 30;
  const plano = (clase, w, h, t, extra = {}) => { const e = crea('div', { class: 'plano ' + clase, ...extra }); e.style.cssText = `width:${w}px;height:${h}px;transform-origin:0 0;transform:${t}`; return e; };
  // La Biblioteca digital (ADR 0007): un edificio de piedra con pórtico, distinto de los demás. Delante, tres escalones; sobre
  // ellos, las columnas, el friso con su nombre y el frontón; detrás, el cuerpo del edificio, más alto, con su puerta. Va todo
  // en un grupo, que se recorta entero si queda a la espalda. Tocarlo lleva hasta su puerta y dentro. Planos de un solo color
  const montaBiblioteca = (G, C, P, bx, LBw, en, suelo) => {
    const g = en(crea('div', { class: 'pl-bib' }), bx, C - P - 120);
    const sh = Math.round(G * 0.05), sd = 26, zS0 = C - P - 24, zPod = zS0 - 2 * sd, zC = zPod - 20, zF = zC - 90, LD = 420;
    const nc = LBw >= 560 ? 6 : 4, Wp = Math.round(LBw * 0.86), cw = Math.round(G * 0.12), colH = Math.round(G * 1.1), fr = Math.round(G * 0.3), ov = Math.round(cw * 0.35);
    const yCol = G - 3 * sh - colH, yE = yCol - fr, pd = Math.round((Wp + 2 * ov) * 0.17), LH = Math.round(3 * sh + colH + fr + pd + G * 0.3);
    const pon = (clase, w, h, t) => { const e = plano(clase, Math.round(w), Math.round(h), t); g.append(e); return e; };
    // El cuerpo: la fachada, con la puerta, y los dos costados
    const frente = pon('bib-muro frente', LBw, LH, `translate3d(${bx - LBw / 2}px, ${G - LH}px, ${zF}px)`);
    pon('bib-muro', LD, LH, `translate3d(${bx + LBw / 2}px, ${G - LH}px, ${zF}px) rotateY(90deg)`);
    pon('bib-muro', LD, LH, `translate3d(${bx - LBw / 2}px, ${G - LH}px, ${zF - LD}px) rotateY(270deg)`);
    const puerta = crea('button', { type: 'button', class: 'bib-puerta', 'aria-label': T('bib_entra') });
    puerta.style.cssText = `width:${Math.round(G * 0.46)}px;height:${Math.round(G * 0.78)}px;bottom:${3 * sh}px`;
    frente.append(puerta);
    // Los escalones (cada uno, su huella y su tabica) y el suelo del pórtico, que es la huella de arriba
    const SW = Wp + 2 * ov + 50;
    for (let k = 0; k < 3; k++) {
      g.append(suelo('bib-huella', Math.round(bx - SW / 2), zF, SW, zS0 - k * sd - zF, G - (k + 1) * sh));
      pon('bib-tabica', SW, sh, `translate3d(${bx - SW / 2}px, ${G - (k + 1) * sh}px, ${zS0 - k * sd}px)`);
    }
    // El techo del pórtico, que se ve desde abajo entre las columnas
    pon('bib-techo', Wp + 2 * ov, zC - zF, `translate3d(${bx - Wp / 2 - ov}px, ${yCol}px, ${zF}px) rotateX(90deg)`);
    // Las columnas, de dos planos cruzados para que tengan cuerpo vistas de lado, con su basa y su capitel
    for (let i = 0; i < nc; i++) {
      const x = bx - Wp / 2 + cw / 2 + i * (Wp - cw) / (nc - 1);
      pon('bib-columna', cw, colH, `translate3d(${x - cw / 2}px, ${yCol}px, ${zC}px)`);
      pon('bib-columna', cw, colH, `translate3d(${x}px, ${yCol}px, ${zC + cw / 2}px) rotateY(90deg)`);
      pon('bib-capitel', cw * 1.5, cw * 0.32, `translate3d(${x - cw * 0.75}px, ${yCol}px, ${zC + cw / 2 + 1}px)`);
      pon('bib-capitel', cw * 1.4, cw * 0.26, `translate3d(${x - cw * 0.7}px, ${G - 3 * sh - cw * 0.26}px, ${zC + cw / 2 + 1}px)`);
    }
    // El friso, con el nombre grabado, y el frontón
    const friso = pon('bib-friso', Wp + 2 * ov, fr, `translate3d(${bx - Wp / 2 - ov}px, ${yE}px, ${zC + cw / 2 + 2}px)`);
    friso.append(crea('div', { class: 'bib-nombre' }, crea('b', {}, T('bib_placa')), crea('span', {}, 'ChatGPT-IA-edu')));
    friso.style.setProperty('--fr', fr + 'px');
    const fronton = pon('bib-fronton', Wp + 4 * ov, pd, `translate3d(${bx - Wp / 2 - 2 * ov}px, ${yE - pd + 1}px, ${zC + cw / 2 + 2}px)`);
    fronton.append(dibujo('bib-emblema', '<svg viewBox="0 0 48 30"><path d="M24 7c-5-4-13-5-20-3v22c7-2 15-1 20 3 5-4 13-5 20-3V4c-7-2-15-1-20 3Z"/><path d="M24 7v22"/></svg>'));
    // Tocar cualquier parte lleva hasta su puerta y dentro
    g.addEventListener('click', () => vaBiblioteca());
    return g;
  };
  const montaPlaza = () => {
    const V = plazaSec.clientWidth || innerWidth, Vh = plazaSec.clientHeight || innerHeight;
    const G = PL.G = Math.round(Vh * 0.44), E = PL.E = Math.round(G * OJOS_P);
    // Las calles que salen de la plaza se ven tal como son (1.23.0): a su escala, con los ojos a la misma altura. Sus caminos
    // son tan anchos como ellas, con su bordillo («Wc», la mitad del camino; «Ac», con el bordillo), y la plaza crece si
    // hace falta para que quede seto entre uno y otro
    const M = calle.medidasDe(), k = PL.k = E / (M.Ch / 2), Wc = PL.Wc = Math.round(M.Cw * k / 2), Ac = PL.Ac = Math.round(M.Cw * 1.156 * k / 2);
    PL.P = Math.max(1100, Ac + 420);
    const { D, P, S } = PL, C = -D; // C: el centro de la plaza, donde está el poste
    const cab = $('header').getBoundingClientRect().bottom;
    plazaSec.style.setProperty('--G', G + 'px');
    plazaSec.style.setProperty('--pw', Math.round(Math.min(600, V * 0.94)) + 'px');
    plazaSec.style.setProperty('--ph', Math.round(Vh - cab - Vh * 0.06 - 14) + 'px');
    const suelo = (clase, x0, z0, w, d, y = G) => plano(clase, w, d, `translate3d(${x0}px, ${y}px, ${z0}px) rotateX(90deg)`);
    const piezas = []; sitiosP = [];
    const en = (e, x, z) => { e.dataset.p = sitiosP.length; sitiosP.push({ e, x, z }); return e; };
    // El terreno, la plaza (con su bordillo) y las cuatro salidas: la avenida, las dos calles de los lados y la entrada
    const terreno = crea('div', { class: 'plano terreno-plaza' }); terreno.style.transform = `translate3d(0, ${G + 3}px, ${C}px) rotateX(90deg) scale(44)`;
    const A = 260, L = 3200;
    // El suelo va en baldosas: así lo que queda detrás de quien mira se puede quitar (Safari no pinta bien un plano que pasa por detrás)
    const baldosas = (clase, x0, z0, w, d, y) => {
      const nx = Math.ceil(w / 450), nz = Math.ceil(d / 450), bw = w / nx, bd = d / nz;
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) piezas.push(en(suelo(clase, Math.round(x0 + i * bw), Math.round(z0 + k * bd), Math.ceil(bw) + 1, Math.ceil(bd) + 1, y), x0 + (i + 0.5) * bw, z0 + (k + 0.5) * bd));
    };
    piezas.push(terreno);
    for (const [x0, z0, w, d] of [[-P - 24, C - P - 24, 2 * P + 48, 24], [-P - 24, C + P, 2 * P + 48, 24], [-P - 24, C - P, 24, 2 * P], [P, C - P, 24, 2 * P]]) baldosas('pl-bordillo', x0, z0, w, d);
    baldosas('pl-suelo', -P, C - P, 2 * P, 2 * P);
    // Los de las calles, hasta donde empieza cada una: el camino y, a sus lados, el bordillo
    const Sl = SALE_P - 24;
    baldosas('pl-camino', -Wc, C - P - SALE_P, 2 * Wc, Sl); for (const x0 of [-Ac, Wc]) baldosas('pl-bordillo', x0, C - P - SALE_P, Ac - Wc, Sl);
    for (const x0 of [-P - SALE_P, P + 24]) { baldosas('pl-camino', x0, C - Wc, Sl, 2 * Wc); for (const z0 of [C - Ac, C + Wc]) baldosas('pl-bordillo', x0, z0, Sl, Ac - Wc); }
    // La Biblioteca digital, en la fila de delante, a la derecha de la avenida: su puerta («bx») queda ante un hueco del seto
    // de 2·bh. Tan ancha como quepa entre el camino de la avenida y la esquina de la plaza, donde empiezan los edificios del
    // lado derecho (a P + b); así el hueco queda siempre dentro del seto
    const LBw = Math.round(Math.min(640, P - Ac - 20)), bh = PL.bh = 120, bibX = PL.bx = Math.round(Ac + 60 + LBw / 2);
    // El seto alrededor, con un hueco en cada salida
    const h = Math.round(G * 0.22);
    const seto = (x0, z0, largo, giro) => en(plano('pl-seto', largo, h, `translate3d(${x0}px, ${G - h}px, ${z0}px) rotateY(${giro}deg)`), giro ? x0 : x0 + largo / 2, giro ? z0 - largo / 2 : z0);
    for (const lado of [-1, 1]) {
      if (lado < 0) piezas.push(seto(-P, C - P, P - Ac, 0)); // delante, y a la derecha, con el hueco de la biblioteca
      else piezas.push(seto(Ac, C - P, bibX - bh - Ac, 0), seto(bibX + bh, C - P, P - bibX - bh, 0));
      piezas.push(seto(lado < 0 ? -P : A, C + P, P - A, 0)); // detrás
      piezas.push(seto(lado * P, C + P, P - Ac, 90), seto(lado * P, C - Ac, P - Ac, 90)); // los lados
    }
    // Los edificios: alrededor de la plaza, detrás del seto, y a lo largo de las tres calles. Cada uno con su ancho, su fondo,
    // su altura, sus ventanas y su cornisa. Solo tienen las caras que se pueden ver: la de delante, con ventanas y puerta,
    // y los dos costados, lisos; la de atrás no se ve nunca. Lo que queda a la espalda no se dibuja
    const r = azar('plaza'), colores = TODO.map((e) => e.color);
    let ultimo = '';
    const edificio = (cx, cz, fx, fz, ancho, fondo, alto, mira, todas = false) => {
      // «mira»: hacia dónde da la fachada (0: +z, 90: +x, 180: -z, 270: -x)
      let color; do color = colores[Math.floor(r(0, colores.length))]; while (color === ultimo && colores.length > 1); ultimo = color;
      const y = G - alto, cols = Math.max(2, Math.min(4, Math.round(ancho / 125))), filas = Math.max(1, Math.min(4, Math.floor((alto * 0.88 - G * 0.95) / (G * 0.6)))); // una fila por piso, sobre el portal (1.33.2)
      const tono = Math.round(r(24, 44)), cornisa = r(4, 10).toFixed(1) + '%', cuadradas = r() < 0.4;
      const caras = { 0: [cx - fx / 2, cz + fz / 2, fx], 90: [cx + fx / 2, cz + fz / 2, fz], 180: [cx + fx / 2, cz - fz / 2, fx], 270: [cx - fx / 2, cz - fz / 2, fz] };
      // Los de detrás de la plaza se ven también desde el camino de la entrada: esos llevan también la cara de atrás
      for (const g of [mira, (mira + 90) % 360, (mira + 270) % 360, ...(todas ? [(mira + 180) % 360] : [])]) {
        const [x0, z0, w] = caras[g], frente = g === mira;
        const cara = plano('pl-cara' + (frente ? ' frente' : ''), Math.round(w), Math.round(alto), `translate3d(${Math.round(x0)}px, ${Math.round(y)}px, ${Math.round(z0)}px) rotateY(${g}deg)`);
        cara.style.cssText += `;--color:${color};--tono-m:${tono}%;--cornisa:${cornisa}`;
        // La fachada lleva ventanas y puerta; la cara de atrás, cuando la hay, solo ventanas
        if (frente || g === (mira + 180) % 360) {
          const v = crea('div', { class: 'ventanas' + (cuadradas ? ' cuadradas' : '') }, ...Array.from({ length: cols * filas }, () => crea('i')));
          // El alto de cada ventana, el que cabe en su casilla a lo alto y a lo ancho (1.33.4): con los pisos más altos de
          // la 1.33.2, la ventana que tomaba el ancho de su alto era más ancha que su columna y se salía por el costado
          const celW = w * 0.8 / cols, celH = (alto * (0.95 - parseFloat(cornisa) / 100) - G * 0.95) / filas;
          const vh = cuadradas ? Math.min(celH * 0.62, celW * 0.78) : Math.min(celH * 0.72, celW * 0.78 * 4 / 3);
          v.style.setProperty('--cols', cols); v.style.setProperty('--filas', filas); v.style.setProperty('--vh', Math.max(0, Math.floor(vh)) + 'px');
          cara.append(v);
          if (frente) { cara.append(crea('div', { class: 'portal' })); cara.style.setProperty('--px', Math.round(r(22, 62)) + '%'); }
        }
        const rad = g * Math.PI / 180, mx = x0 + Math.cos(rad) * w / 2, mz = z0 - Math.sin(rad) * w / 2;
        piezas.push(en(cara, mx, mz));
      }
    };
    // Una fila de edificios a lo largo de una línea: «eje» x o z, de «desde» a «hasta», con la fachada en la línea y el
    // fondo hacia «fuera» (+1 o -1)
    // «evita»: el tramo que ocupa la biblioteca; el que caiga en él se calcula igual pero no se pone, para que los demás
    // edificios y los árboles salgan como antes de que la hubiera
    const fila = (eje, desde, hasta, linea, fuera, bajos = 1.7, altos = 3.2, todas = false, evita = null) => {
      let t = desde + r(0, 60);
      while (t < hasta - 240) {
        const ancho = Math.min(r(300, 500), hasta - t), fondo = r(300, 470), alto = G * r(bajos, altos), sale = r(0, 50);
        const c = t + ancho / 2, d = linea + fuera * (fondo / 2 + sale), n0 = piezas.length;
        if (eje === 'x') edificio(c, d, ancho, fondo, ancho, fondo, alto, fuera < 0 ? 0 : 180, todas);
        else edificio(d, c, fondo, ancho, ancho, fondo, alto, fuera < 0 ? 90 : 270, todas);
        if (evita && c + ancho / 2 > evita[0] && c - ancho / 2 < evita[1]) piezas.length = n0;
        t += ancho + r(30, 130);
      }
    };
    // Los de alrededor de la plaza no llegan más allá de 610 del seto: las calles empiezan a SALE_P
    const b = 90;
    fila('x', -P - 420, -Ac - 50, C - P - b, -1); fila('x', Ac + 50, P + 420, C - P - b, -1, 1.7, 3.2, false, [Ac + 20, bibX + LBw / 2 + 320]); // delante
    fila('x', -P - 420, -A - 50, C + P + b, 1, 1.7, 3.2, true); fila('x', A + 50, P + 420, C + P + b, 1, 1.7, 3.2, true); // detrás
    fila('z', C - P - 40, C - Ac - 50, -P - b, -1); fila('z', C + Ac + 50, C + P + 40, -P - b, -1); // izquierda
    fila('z', C - P - 40, C - Ac - 50, P + b, 1); fila('z', C + Ac + 50, C + P + 40, P + b, 1); // derecha
    // Las tres calles, tal como son: la avenida, al frente, y las de los niveles, a los lados (1.23.0)
    for (const d of ['norte', 'oeste', 'este']) {
      const J = unionPlaza(d), v = calle.vista(d === 'norte' ? datosNivel('') : datosCruce(d), M);
      v.dataset.hijo = d; v.style.transform = deHijo(J);
      piezas.push(en(v, J.ox, J.oz));
    }
    // Árboles, farolas, bancos y macetas, de pie en el suelo, repartidos sin simetría
    const dePie = (nombre, x, z, alto, giro = 0, cruzado = false) => {
      const [vw, vh] = MUEBLE[nombre].match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number), w = alto * vw / vh;
      const g = en(crea('div', { class: 'adorno de-pie' }), x, z); g.style.transform = `translate3d(${Math.round(x)}px, ${G}px, ${Math.round(z)}px) rotateY(${giro}deg)`;
      for (const q of cruzado ? [0, 90] : [0]) { const e = dibujo('hoja-plana', MUEBLE[nombre]); e.style.cssText = `width:${Math.round(w)}px;height:${Math.round(alto)}px;left:${-Math.round(w / 2)}px;top:${-Math.round(alto)}px;transform:rotateY(${q}deg)`; g.append(e); }
      return g;
    };
    const arbol = (x, z) => piezas.push(dePie(r() < 0.45 ? 'abeto' : 'arbol', x + r(-40, 40), z + r(-40, 40), G * r(1.1, 1.7), r(0, 40), true));
    // Junto al seto, por dentro: árboles y bancos alternados a trechos desiguales, sin tapar las salidas
    const borde = [];
    for (const [x0, z0, dx, dz, giro] of [[-P + 110, C - P + 110, 1, 0, 0], [P - 110, C - P + 110, 0, 1, -90], [P - 110, C + P - 110, -1, 0, 180], [-P + 110, C + P - 110, 0, -1, 90]]) {
      let t = r(40, 160);
      while (t < 2 * P - 220) {
        const x = x0 + dx * t, z = z0 + dz * t;
        const enSalida = Math.abs(x) < (z < C ? Ac : A) + 90 || Math.abs(z - C) < Ac + 90;
        if (!enSalida) borde.push([x, z, giro, z < C && Math.abs(x - bibX) < bh + 110]);
        t += r(230, 420);
      }
    }
    // Los dibujos (árboles, bancos, macetas) son lo que más memoria gráfica gasta: los justos, y no todos los huecos llevan uno
    // (ante el hueco de la biblioteca no se pone nada, pero se calcula igual, para que lo demás salga como antes)
    borde.forEach(([x, z, giro, hueco]) => { const n0 = piezas.length, q = r(); if (q < 0.3) arbol(x, z); else if (q < 0.58) piezas.push(dePie('banco', x, z, G * 0.32, giro)); else if (q < 0.72) piezas.push(dePie(r() < 0.5 ? 'planta' : 'planta2', x, z, G * r(0.4, 0.55))); if (hueco) piezas.length = n0; });
    piezas.push(montaBiblioteca(G, C, P, bibX, LBw, en, suelo));
    // Farolas alrededor del poste, a distancias y ángulos desiguales; 
    // ninguna entre quien llega a la plaza y la biblioteca: la que caería delante se gira alrededor del poste hasta dejarla a la vista
    const tapaBib = (x, z) => { const [x0, z0, x1, z1] = [INICIO_P.x, -INICIO_P.z, bibX, C - P - 120], t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2)));
      return Math.hypot(x - x0 - t * (x1 - x0), z - z0 - t * (z1 - z0)) < 260; };
    for (const ang of [35, 128, 215, 305]) {
      let a = (ang + r(-20, 20)) * Math.PI / 180; const d = r(430, 620), alto = G * r(1.2, 1.4);
      for (let k = 0; k < 8 && tapaBib(Math.sin(a) * d, C + Math.cos(a) * d); k++) a += Math.PI / 6;
      piezas.push(dePie('farola', Math.sin(a) * d, C + Math.cos(a) * d, alto, 0, true));
    }
    // La entrada: un arco en el camino. Por fuera, el escudo del grupo y la bienvenida, que es lo primero que se ve al llegar;
    // por dentro, lo mismo visto de espaldas (el escudo, por las dos caras, y el nombre del campus), que se ve al darse la
    // vuelta en la plaza. Cada cara se dibuja solo desde su lado
    const Za = PL.Za = C + P + 450, ha = Math.round(G * 1.6), wa = 2 * A + 120, es = Math.round(ha * 0.27); // los dos escudos, más pequeños que cuando era uno (1.33.0)
    // Los escudos de los dos grupos, ligeramente solapados: el campus es de Vibe Coding Educativo y de ChatGPT-IA-edu, que
    // tiene en él su Biblioteca digital (ADR 0007)
    const escudos = () => [crea('a', { class: 'escudo', href: 'https://vibe-coding-educativo.github.io/', target: '_blank', rel: 'noopener', title: T('escudo') }, crea('img', { src: 'escudo.webp', alt: T('escudo'), width: 240, height: 240 })),
      crea('a', { class: 'escudo cie', href: 'https://chatgpt-ia-edu.github.io/', target: '_blank', rel: 'noopener', title: T('escudo_cie') }, crea('img', { src: 'logo-chatgpt-ia-edu.webp', alt: T('escudo_cie'), width: 240, height: 240 }))];
    const arcoDentro = crea('div', { class: 'plano pl-arco fuera dentro' }, crea('i'), crea('i'), crea('div', { class: 'bienvenida' }, crea('span', {}, T('campus_bien'))), ...escudos());
    arcoDentro.style.cssText = `width:${wa}px;height:${ha + es}px;--e:${es}px;--ha:${ha}px;transform-origin:0 0;transform:translate3d(${A + 60}px, ${G - ha - es}px, ${Za - 4}px) rotateY(180deg)`;
    const bienvenida = crea('button', { type: 'button', class: 'bienvenida', title: T('entrar') }, crea('small', {}, T('bienvenida')), crea('span', {}, T('campus_bien')));
    bienvenida.addEventListener('click', () => entraPlaza());
    const arcoFuera = crea('div', { class: 'plano pl-arco fuera' }, crea('i'), crea('i'), bienvenida, ...escudos());
    arcoFuera.style.cssText = `width:${wa}px;height:${ha + es}px;--e:${es}px;--ha:${ha}px;transform-origin:0 0;transform:translate3d(${-A - 60}px, ${G - ha - es}px, ${Za + 4}px)`;
    for (const i of arcoFuera.querySelectorAll('i')) i.addEventListener('click', () => entraPlaza());
    arcoPartes = [arcoDentro, arcoFuera];
    piezas.push(arcoDentro, arcoFuera);
    // Un tablón para elegir el idioma y si es de día o de noche, sobre el césped a la derecha del camino y girado hacia
    // quien llega (1.20.3: en medio del camino no sería real). Se pone justo a la derecha del arco tal como se ve al
    // llegar, alto y estrecho, con las placas una debajo de otra. Va por delante de los edificios del lado del camino, que
    // llegan hasta 1010. En una pantalla estrecha (1.25.2), quien llega está más lejos del arco, lo justo para que el tablón
    // quepa a su lado con la letra de al menos 5,25 píxeles («LETRA»: la mitad de la de 1.25.1, que pedía tanta distancia
    // que el arco se quedaba pequeño); si aun así no cabe, queda a la derecha, fuera de la vista, y se ve al girarse
    const GT = 30, cg = Math.cos(GT * Math.PI / 180), Wv = V / 2 - 14, alto = true, LETRA = 5.25;
    // Girado, su extremo derecho queda un cuarto de su ancho más cerca que el centro y el izquierdo, más lejos: «sitio»
    // es el ancho mayor con el que el derecho aún cabe en la pantalla
    const enLlegada = (d) => { const p = Math.min(d - 240, (A + 50) / (320 / d + 12 / 700)); return { da: d, dp: p, sitio: (Wv * p - 700 * (A + 50)) / (700 * cg + Wv / 4) }; };
    // El ancho del tablón a esa distancia: el de siempre (165) si cabe; si no, el menor con el que se lea, hasta 480
    const anchoEn = ({ dp: p, sitio: s }) => { for (let w = 150; w <= Math.min(480, s); w += 5) if (w / 9 * 700 / p >= LETRA) return Math.max(w, Math.min(165, s)); return 0; };
    // Desde donde se llega, el arco cabe también a lo alto: su remate, por debajo de la cabecera y del aviso que sale debajo
    // de ella (1.33.2: con los ojos más bajos, el arco se alza más sobre ellos y de cerca quedaba tapado)
    const cabe = 700 * (ha + es - E) / Math.max(120, Vh / 2 - cab - 60);
    const base = Math.max(1000, cabe, Math.min(1800, 560 * 700 / (V * 0.94)));
    let ll = enLlegada(base), tw = anchoEn(ll);
    for (let d = base + 50; !tw && d <= 4000; d += 50) { ll = enLlegada(d); tw = anchoEn(ll); }
    let x0 = A + 50;
    PL.alLado = true; // si se ve al llegar
    if (!tw) { ll = enLlegada(base); tw = 165; x0 = Math.max(A + 50, (V / 2) * (ll.dp + tw / 4) / 700 + 30); PL.alLado = false; }
    const { da, dp } = ll, fs = tw / 9;
    const bx = x0 + tw * cg / 2, pata = Math.round(G * (alto ? 0.22 : 0.4)), giro = -GT;
    const Zs = PL.Zs = Za + da - dp;
    // El camino de la entrada, hasta bastante detrás de donde se llega, para que se vea al darse la vuelta (1.25.2)
    baldosas('pl-camino', -A, C + P, 2 * A, Math.max(L, Za + da + 1600 - C - P));
    // Árboles a los lados del camino de la entrada, pero no a menos de 600 de donde se llega: tan cerca, taparían el
    // arco y el tablón. Detrás de quien llega, otros, para cuando se da la vuelta
    for (let z = Za + 400; z < Za + da + 1600; z += r(550, 800)) {
      if (Math.abs(z - (Za + da)) < 600) continue;
      if (r() < 0.8) arbol(-A - r(100, 240), z);
      const zd = z + r(-150, 150); if (r() < 0.6 && (zd < Zs - 350 || zd > Za + da + 600)) arbol(A + r(100, 240), zd); // a la derecha, ni junto al tablón ni entre él y quien llega (1.25.2)
    }
    Object.assign(PL, { Bx: bx, Bw: tw });
    ENTRADA_P = { x: 0, z: -Math.round(Za + da), giro: 0 };
    const opcion = (texto, activa, alPulsar, icono = '') => {
      const b = crea('button', { type: 'button', class: 'placa' + (activa ? ' activa' : '') }, ...(icono ? [dibujo('icono', icono)] : []), crea('span', {}, texto));
      b.setAttribute('aria-pressed', String(activa));
      b.addEventListener('click', alPulsar);
      return b;
    };
    const SOL = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="#f2b632"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
    const LUNA = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="#ffe08a"/></svg>';
    const idiomas = window.TEXTOS.IDIOMAS.map((l) => { const b = opcion(window.TEXTOS.NOMBRE_IDIOMA[l], l === window.TEXTOS.idioma, () => eligeIdioma(l)); b.lang = l; return b; });
    const temas = [['dia', SOL], ['noche', LUNA]].map(([t, ic]) => { const b = opcion(T(t), window.TEXTOS.tema() === t, () => window.TEXTOS.eligeTema(t), ic); b.dataset.tema = t; return b; });
    posteEntrada = crea('nav', { class: 'tablon' + (alto ? ' alto' : ''), 'aria-label': `${T('idioma')} · ${T('tema')}` },
      crea('div', { class: 'grupo' }, crea('b', {}, T('idioma')), crea('div', { class: 'placas idiomas' }, ...idiomas)),
      crea('div', { class: 'grupo' }, crea('b', {}, T('tema')), crea('div', { class: 'placas' }, ...temas)),
      crea('i', { class: 'pata' }), crea('i', { class: 'pata' }));
    posteEntrada.style.cssText = `--tw:${Math.round(tw)}px;--tf:${fs.toFixed(1)}px;--pata:${Math.round(pata)}px`;
    // Por detrás, la tabla de madera con sus patas, para verla desde la plaza o al salir
    dorsoTablon = crea('div', { class: 'tablon-dorso', 'aria-hidden': 'true' }, crea('i', { class: 'pata' }), crea('i', { class: 'pata' }));
    dorsoTablon.style.cssText = posteEntrada.style.cssText;
    requestAnimationFrame(() => { dorsoTablon.style.height = posteEntrada.offsetHeight + 'px'; });
    const rad = giro * Math.PI / 180; Object.assign(PL, { Nx: Math.sin(rad), Nz: Math.cos(rad) }); // hacia dónde mira su cara
    const anclaE = crea('div', { class: 'ancla-poste ancla-tablon' }, posteEntrada, dorsoTablon); anclaE.style.transform = `translate3d(${Math.round(bx)}px, ${G}px, ${Math.round(Zs)}px) rotateY(${giro}deg)`;
    piezas.push(anclaE);
    // El poste, en medio: cuatro caras, una hacia cada camino, con los mismos carteles; en cada una, cada flecha apunta
    // a su calle tal como se ve desde ese lado (1.30.0). De lado no se leía: era un tablero plano con dos caras
    const niveles = NIVELES.map((n) => [n, Object.values(REC).filter((r) => r.niveles.includes(n)).length]).filter(([, k]) => k);
    // Hacia dónde queda cada camino (norte: la avenida; oeste y este: las calles de los niveles) mirando el poste desde cada cara
    const RUMBOS = { sur: { norte: 'recto', oeste: 'izq', este: 'der' }, norte: { norte: 'atras', oeste: 'der', este: 'izq' },
      este: { norte: 'der', oeste: 'recto', este: 'atras' }, oeste: { norte: 'izq', oeste: 'atras', este: 'recto' } };
    const FLECHAS = { recto: 'M12 20V5M5 11l7-7 7 7', izq: 'M20 12H5M11 5l-7 7 7 7', der: 'M4 12h15M13 5l7 7-7 7', atras: 'M7 20V10a5 5 0 0 1 10 0v6M13 13l4 4 4-4' };
    const flecha = (r) => dibujo('flecha', `<svg viewBox="0 0 24 24"><path d="${FLECHAS[r]}"/></svg>`);
    const cara = (lado) => {
      const rumbo = RUMBOS[lado];
      const cartel = (n, cuenta, camino) => {
        const r = rumbo[camino];
        const b = crea('button', { type: 'button', class: 'tabla ' + r }, crea('span', {}, crea('b', {}, ...(r === 'recto' || r === 'atras' ? [flecha(r)] : []), Tn(n)), crea('small', {}, apl(cuenta))));
        b.style.setProperty('--color', COLOR_NIVEL[n] || '#9ca3af');
        b.addEventListener('click', () => vaCalle(n, camino === 'oeste' ? 'izq' : 'der'));
        return { b, r };
      };
      const todo = crea('button', { type: 'button', class: 'tabla todo' }, crea('span', {},
        crea('b', {}, flecha(rumbo.norte), T('todo')), crea('small', {}, `${T('edif_n', { n: TODO.length })} · ${apl(Object.keys(REC).length)}`)));
      todo.addEventListener('click', () => vaCalle('', 'recto'));
      // Dos columnas: a la izquierda, lo que queda a la izquierda o de frente; a la derecha, lo que queda a la derecha o detrás
      const carteles = niveles.map(([n, c], k) => cartel(n, c, k % 2 ? 'este' : 'oeste')), cols = [[], []];
      for (const t of carteles) cols[t.r === 'izq' || t.r === 'recto' ? 0 : 1].push(t.b);
      cols.forEach((col, i) => col.forEach((b, f) => { b.style.gridColumn = i + 1; b.style.gridRow = f + 1; }));
      // La Biblioteca digital (1.33.0): su flecha, girada hacia donde queda vista desde esta cara (quien la mira de frente
      // mira hacia «MIRA»: el norte es 0)
      const MIRA = { sur: 0, norte: 180, este: 270, oeste: 90 }, rumboBib = Math.atan2(bibX, P + 160) * 180 / Math.PI - MIRA[lado];
      const flechaBib = dibujo('flecha', `<svg viewBox="0 0 24 24" style="transform:rotate(${Math.round(rumboBib)}deg)"><path d="${FLECHAS.recto}"/></svg>`);
      const bib = crea('button', { type: 'button', class: 'tabla bib' }, crea('span', {}, crea('b', {}, flechaBib, BIB.nombre), crea('small', { class: 'bib-n' }, BIB.n ? `${T('aulas_n', { n: BIB.aulas.length })} · ${doc(BIB.n)}` : '')));
      bib.style.setProperty('--color', BIB.color);
      bib.addEventListener('click', () => vaBiblioteca());
      const nav = crea('nav', { class: 'poste', 'data-cara': lado, 'aria-label': T('calles') }, crea('i', { class: 'palo' }), todo, crea('div', { class: 'tablas' }, ...cols.flat()), bib, crea('i', { class: 'base' }));
      if (lado !== 'sur') { nav.setAttribute('aria-hidden', 'true'); for (const b of nav.querySelectorAll('button')) b.tabIndex = -1; }
      return nav;
    };
    carasPoste = CARAS.map(cara);
    // El recuento de la biblioteca llega de la Sala, quizá después de montar la plaza
    bibLista.then((si) => { if (si) for (const e of carasPoste) { const n = e.querySelector('.bib-n'); if (n) n.textContent = `${T('aulas_n', { n: BIB.aulas.length })} · ${doc(BIB.n)}`; } });
    const ancla = crea('div', { class: 'ancla-poste' }, ...carasPoste); ancla.style.transform = `translate3d(0px, ${G}px, ${C}px)`;
    piezas.push(ancla);
    mundoP.replaceChildren(...piezas);
    pintaP('suelta');
  };
  // Quien mira: la escena se mueve y gira al revés. No se sale de la plaza ni se atraviesa el poste
  const acotaP = (cam = pcam) => {
    const { D, P } = PL, m = 140;
    let wz = -cam.z;
    // Por el camino de la entrada se puede andar desde el hueco del seto hasta un poco más atrás de donde se llega
    // El hueco del seto es tan ancho como el camino: quien lo cruza por un lado se queda dentro del camino
    const hueco = 260, camino = hueco - 30, fondo = -ENTRADA_P.z + 60; // 260: la mitad del ancho del camino («A» en montaPlaza)
    // Por los otros tres caminos se anda hasta su calle (1.22.0), y un poco más: al pasar de su principio se está en ella
    const hc = PL.Ac, cc = PL.Wc - 30, hasta = P + SALE_P + 100;
    // Por el hueco del seto de la biblioteca se anda hasta sus escalones: al cruzarlo, se entra (compruebaUnion)
    const bx = PL.bx ?? 1e9, bh = PL.bh ?? 0;
    if (wz > -D + P - m && Math.abs(cam.x) <= hueco) { cam.x = Math.max(-camino, Math.min(camino, cam.x)); wz = Math.min(fondo, wz); }
    else if (wz < -D - P + m && Math.abs(cam.x) <= hc) { cam.x = Math.max(-cc, Math.min(cc, cam.x)); wz = Math.max(-D - hasta, wz); }
    else if (wz < -D - P + m && Math.abs(cam.x - bx) <= bh) { cam.x = Math.max(bx - bh + 40, Math.min(bx + bh - 40, cam.x)); wz = Math.max(-D - P - 40, wz); }
    else if (Math.abs(cam.x) > P - m && Math.abs(wz + D) <= hc) { wz = Math.max(-D - cc, Math.min(-D + cc, wz)); cam.x = Math.max(-hasta, Math.min(hasta, cam.x)); }
    else {
      // Quien choca con el seto cerca de un camino se desliza hacia él, como al rozar una esquina: en el móvil los caminos son estrechos
      const sx = Math.abs(cam.x) - (P - m), sz = -D - P + m - wz, cerca = hc + 320;
      cam.x = Math.max(-P + m, Math.min(P - m, cam.x)); wz = Math.max(-D - P + m, Math.min(-D + P - m, wz));
      if (sx > 0 && Math.abs(wz + D) < cerca) wz += Math.sign(-D - wz) * Math.min(Math.abs(wz + D), sx);
      // (por delante, hacia el camino de la avenida o hacia el hueco de la biblioteca, el que quede más cerca)
      if (sz > 0) { const c = Math.abs(cam.x - bx) < Math.abs(cam.x) ? bx : 0, dc = Math.abs(cam.x - c); if (dc < (c ? bh + 260 : cerca)) cam.x -= Math.sign(cam.x - c) * Math.min(dc, sz); }
    }
    const dx = cam.x, dz = wz + D, d = Math.hypot(dx, dz), R = 240;
    if (d < R) { const k = d ? R / d : 1; cam.x = d ? dx * k : 0; wz = -D + (d ? dz * k : R); }
    cam.z = -wz;
  };
  // Dónde empieza cada calle que sale de la plaza: a SALE_P de su seto, pasados los edificios que la rodean
  const SALE_P = 650;
  const unionPlaza = (d) => {
    // «dy»: las calles tienen el suelo a la altura de sus ojos, E; el de la plaza está a G
    const { D, P, k, G, E } = PL, C = -D, dy = G - E;
    return d === 'norte' ? { ox: 0, oz: C - P - SALE_P, phi: 0, k, dy, umbral: 0 } : { ox: (d === 'oeste' ? -1 : 1) * (P + SALE_P), oz: C, phi: d === 'oeste' ? 90 : -90, k, dy, umbral: 0 };
  };
  // Dónde se aparece en la plaza al volver de una calle: en la boca de su camino, de cara al poste
  const bocaP = (d) => {
    const { D, P } = PL;
    return d === 'norte' ? { x: 0, z: D + P - 220, giro: 180 } : { x: (d === 'oeste' ? -1 : 1) * (P - 220), z: D, giro: d === 'oeste' ? 90 : -90 };
  };
  // Las caras del poste, en el orden de «carasPoste»: la del sur mira a la entrada. Se ve la que mira hacia quien está
  const CARAS = ['sur', 'norte', 'este', 'oeste'];
  const caraHacia = (x, z) => Math.abs(z) >= Math.abs(x) ? (z > 0 ? 0 : 1) : (x > 0 ? 2 : 3);
  // Qué se ve desde un sitio: lo que no queda detrás de quien mira, y del poste, la cara que tiene delante
  const vistoDesde = (cam, sitios = sitiosP) => {
    const g = cam.giro * Math.PI / 180, fx = Math.sin(g), fz = -Math.cos(g), cx = cam.x, cz = -cam.z;
    const ve = (x, z) => (x - cx) * fx + (z - cz) * fz > -60;
    return { piezas: sitios.map((p) => ve(p.x, p.z)), cara: caraHacia(cx, cz + PL.D), poste: ve(0, -PL.D), fuera: cz > PL.Za, arco: ve(0, PL.Za), entrada: (cx - PL.Bx) * PL.Nx + (cz - PL.Zs) * PL.Nz > 0 && ve(PL.Bx, PL.Zs), dorso: (cx - PL.Bx) * PL.Nx + (cz - PL.Zs) * PL.Nz <= 0 && ve(PL.Bx, PL.Zs) };
  };
  let vistoAntes = null;
  const refsP = () => ({ sitios: sitiosP, postes: carasPoste, arcos: arcoPartes, tablon: posteEntrada, dorso: dorsoTablon });
  const aplicaVisto = (v, w = v, r = refsP()) => {
    r.sitios.forEach((p, i) => p.e.classList.toggle('oculto', !v.piezas[i] && !w.piezas[i]));
    const poste = v.poste || w.poste;
    // La cara de ahora y, mientras se cruza al otro lado, la opuesta, que es paralela; dos caras contiguas se cortarían
    r.postes.forEach((e, i) => e?.classList.toggle('oculto', !poste || (i !== w.cara && !(i === v.cara && (v.cara ^ 1) === w.cara))));
    // El arco: por fuera se ve su cara de la bienvenida; por dentro, la del nombre. El poste de la entrada, solo desde fuera y de frente
    const arco = v.arco || w.arco;
    r.arcos[0]?.classList.toggle('oculto', !arco || (v.fuera && w.fuera)); r.arcos[1]?.classList.toggle('oculto', !arco || (!v.fuera && !w.fuera));
    r.tablon?.classList.toggle('oculto', !v.entrada && !w.entrada); r.dorso?.classList.toggle('oculto', !v.dorso && !w.dorso);
  };
  // La plaza vista desde una calle que sale de ella: una copia de la suya, sin la calle «excluye» (en la que se está), y que
  // se recorta igual, según dónde estaría quien mira en la plaza
  const plazaVista = (excluye) => {
    const g = crea('div', { class: 'vista-plaza' }), sitios = [];
    g.inert = true;
    for (const v of ['--G', '--pw', '--ph']) g.style.setProperty(v, plazaSec.style.getPropertyValue(v));
    for (const e of mundoP.children) {
      if (e.dataset.hijo === excluye || !(e.dataset.p !== undefined || e.matches('.ancla-poste, .pl-arco'))) continue;
      const k = e.cloneNode(true);
      for (const o of [k, ...k.querySelectorAll('.oculto')]) o.classList.remove('oculto');
      g.append(k);
      if (k.dataset.p !== undefined) { const p = sitiosP[k.dataset.p]; sitios.push({ e: k, x: p.x, z: p.z }); }
    }
    const r = { sitios, postes: CARAS.map((c) => g.querySelector(`.poste[data-cara="${c}"]`)), arcos: [g.querySelector('.pl-arco.dentro'), g.querySelector('.pl-arco:not(.dentro)')],
      tablon: g.querySelector('.tablon'), dorso: g.querySelector('.tablon-dorso') };
    let antes = null, reloj = 0;
    const recorta = (cam, modo) => {
      const v = vistoDesde(cam, sitios);
      clearTimeout(reloj);
      if (modo === 'suelta' || quieto || !antes) aplicaVisto(v, v, r);
      else { aplicaVisto(antes, v, r); reloj = setTimeout(() => aplicaVisto(v, v, r), modo === 'anda' ? 320 : 1000); }
      antes = v;
    };
    return { el: g, recorta };
  };
  const pintaP = (modo) => {
    mundoP.classList.toggle('anda', modo === 'anda'); mundoP.classList.toggle('suelta', modo === 'suelta');
    // Mientras la escena se mueve se ve lo que se veía antes y lo que se verá después; al acabar, solo lo de ahora
    const ahora = vistoDesde(pcam);
    clearTimeout(trasMoverP);
    if (modo === 'suelta' || quieto || !vistoAntes) aplicaVisto(ahora);
    else { aplicaVisto(vistoAntes, ahora); trasMoverP = setTimeout(() => aplicaVisto(ahora), modo === 'anda' ? 320 : 1000); }
    vistoAntes = ahora;
    mundoP.style.transform = `translateZ(0px) rotateY(${pcam.giro}deg) translate3d(${-pcam.x}px, ${PL.E - PL.G}px, ${pcam.z}px)`;
    if (plaza) { ponVuelta(); if (fueraP() !== estabaFuera) { estabaFuera = fueraP(); ponTitulo(); } }
  };
  let estabaFuera = null, antesFuera = null;
  // Salir: quien cruza el arco hacia fuera sigue andando hasta donde se llega, para ver el arco entero al darse la vuelta
  // (pegado a él, solo se vería la plaza a través del hueco, como si no se hubiera salido)
  const alCruzar = async () => {
    const f = fueraP(), antes = antesFuera; antesFuera = f;
    if (!f || antes !== false || ocupado || !deEspaldasP() || -pcam.z > -ENTRADA_P.z - 80) return;
    ocupado = true; antesFuera = true;
    mundoP.classList.add('lento'); mundoP.style.transitionDuration = '1.4s';
    await llevaP({ x: 0, z: ENTRADA_P.z }, quieto ? 0 : 1400);
    mundoP.classList.remove('lento'); mundoP.style.transitionDuration = '';
    ocupado = false;
  };
  // Entrar: se cruza el arco andando hasta la plaza, de cara al poste
  const entraPlaza = async () => {
    if (ocupado || !fueraP()) return;
    ocupado = true; ocultaPista();
    mundoP.classList.add('lento');
    await llevaP({ ...INICIO_P }, quieto ? 0 : 2300);
    mundoP.classList.remove('lento');
    ocupado = false;
    diPista('plaza', T(tactil ? 'pista_plaza_t' : 'pista_plaza_r'));
  };
  // Salir de la plaza por el arco, andando hacia atrás, hasta donde se llega: de cara al arco, como al llegar
  const saleACampo = async () => {
    ocupado = true; ocultaPista();
    mundoP.classList.add('lento');
    await llevaP({ ...ENTRADA_P }, quieto ? 0 : 2300);
    mundoP.classList.remove('lento');
    ocupado = false;
  };
  // El idioma: se recarga la página para rehacer todo con los textos nuevos, y se vuelve al mismo sitio
  const eligeIdioma = (l) => {
    if (!window.TEXTOS.cambiaIdioma(l)) return;
    try { sessionStorage.setItem('campus-sitio', JSON.stringify(plaza ? { x: pcam.x, z: pcam.z, giro: pcam.giro } : null)); } catch { /* nada */ }
    location.reload();
  };
  window.TEXTOS.alCambiarTema(() => {
    for (const b of document.querySelectorAll('[data-tema]')) { const si = b.dataset.tema === window.TEXTOS.tema(); b.classList.toggle('activa', si); b.setAttribute('aria-pressed', String(si)); }
  });
  const andaP = (paso, modo = 'anda') => {
    const g = pcam.giro * Math.PI / 180;
    pcam.x += paso * Math.sin(g); pcam.z += paso * Math.cos(g); acotaP(); pintaP(modo); alCruzar(); programaUnion(modo);
  };
  const llevaP = (destino, ms) => { if ('giro' in destino) destino.giro = juntoP(destino.giro); Object.assign(pcam, destino); pintaP(); antesFuera = fueraP(); return espera(ms); };
  let plaza = true; // en la plaza de la entrada, antes de elegir calle
  let cruce = ''; // en la calle de los niveles: la del oeste («oeste») o la del este («este»)
  // Ir a una calle: la de todo el campus («») o la de un nivel. Antes se vacía la calle anterior y se dejan pasar un par de
  // fotogramas, para que el navegador suelte su memoria gráfica (ADR 0004, 1.15.2)
  const entraCalle = (n, deDireccion) => new Promise((ok) => {
    if (ficha.open) { porDireccion = true; ficha.close(); porDireccion = false; }
    ocupado = true; plaza = false; cruce = ''; edificio = null; dentro = null; nivel = n; filtra();
    calle.vacia(); muestraEscena(calle.seccion); guia.replaceChildren();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      montaCalle(); ponTitulo(); guiaCorredor(); ocupado = false;
      if (!deDireccion) ponDireccion();
      ok();
    }));
  });
  const ponNivel = (n) => (!plaza && !cruce && n === nivel ? Promise.resolve() : entraCalle(n));
  // Ir a la calle de los niveles de un lado
  const entraCruce = (lado, deDireccion) => new Promise((ok) => {
    if (ficha.open) { porDireccion = true; ficha.close(); porDireccion = false; }
    ocupado = true; plaza = false; cruce = lado; edificio = null; dentro = null; nivel = ''; filtra();
    calle.vacia(); muestraEscena(calle.seccion); guia.replaceChildren();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      montaCalle(); ponTitulo(); guiaCorredor(); ocupado = false;
      if (!deDireccion) ponDireccion();
      ok();
    }));
  });
  // ───── Andar de una escena a otra (1.23.0): al cruzar una unión se pasa a la escena de al lado, con quien mira en el mismo
  // sitio y mirando a lo mismo. La escena nueva se monta en el acto, sin fundido: ya se estaba viendo
  const vaA = (lugar, cam) => {
    edificio = null; dentro = null;
    if (lugar.plaza) {
      plaza = true; cruce = ''; nivel = ''; filtra();
      calle.alPintar = null; calle.vacia();
      Object.assign(pcam, { x: cam.x, z: cam.z, giro: cam.giro }); acotaP();
      muestraEscena(plazaSec); antesFuera = fueraP(); pintaP('suelta');
    } else {
      plaza = false; cruce = lugar.cruce || ''; nivel = lugar.nivel || ''; filtra();
      muestraEscena(calle.seccion); montaCalle();
      Object.assign(calle.camara, { x: cam.x, z: cam.z, giro: cam.giro, boca: cam.boca ?? -1 });
      if (cam.boca >= 0) calle.bocaEntera(cam.boca);
      calle.pinta('suelta');
    }
    ponTitulo(); guiaCorredor(); ponDireccion(undefined, true);
  };
  // Si quien anda ha cruzado una unión, a la escena de al lado
  const compruebaUnion = () => {
    if (ocupado || edificio || seguro || document.querySelector('dialog[open]')) return false;
    if (plaza) {
      if (PL.bx !== undefined && -pcam.z < -PL.D - PL.P - 10 && Math.abs(pcam.x - PL.bx) < PL.bh) { entraBiblioteca(true); return true; }
      for (const d of ['norte', 'oeste', 'este']) {
        const J = unionPlaza(d), h = alHijo(J, pcam);
        if (h.z > J.umbral + 20 && Math.abs(h.x) < anchoCalle() / 2) { vaA(d === 'norte' ? { nivel: '' } : { cruce: d }, h); return true; }
      }
      return false;
    }
    const cam = calle.camara;
    if (cruce && cam.boca >= 0) {
      const J = unionBoca(cam.boca, calle.PASO, calle.medidas.Cw), h = alHijo(J, cam);
      if (h.z > J.umbral + 20) { vaA({ nivel: nivelesDe(cruce)[cam.boca] }, h); return true; }
      return false;
    }
    const p = padreDe();
    if (cam.z < p.J.umbral - 20) {
      const q = alPadre(p.J, cam);
      if (p.tipo === 'plaza') vaA({ plaza: true }, q); else vaA({ cruce: p.lado }, { ...q, boca: p.b });
      return true;
    }
    return false;
  };
  // Se mira al acabar el paso, para no cortar su movimiento
  let relojUnion = 0;
  const programaUnion = (modo) => { clearTimeout(relojUnion); relojUnion = setTimeout(compruebaUnion, modo === 'suelta' ? 0 : 320); };
  calle.alMover = programaUnion;
  // Por una bocacalle: al llegar a su calle, se sigue andando hasta donde empieza
  calle.alUnir = async () => { if (compruebaUnion()) { ocupado = true; await calle.lleva({ z: 0, x: 0 }, 900); ocupado = false; } };
  // De la calle de un nivel se vuelve a la de los niveles, delante de su bocacalle
  const vuelveCruce = async (n) => {
    const lado = ladoDe(n), i = nivelesDe(lado).indexOf(n);
    ocupado = true; ocultaPista();
    if (!quieto) { calle.seccion.classList.add('fuera'); await espera(380); }
    ocupado = false;
    await entraCruce(lado);
    calle.seccion.classList.remove('fuera');
    ocupado = true; await calle.reaparece(Math.max(0, i), true); ocupado = false;
  };
  // Desde el poste se camina hacia el lado al que apunta el cartel, por su camino, hasta su calle; para la de un nivel, se
  // sigue por la calle de los niveles hasta su bocacalle
  const vaCalle = async (n, lado) => {
    if (ocupado) return;
    if (plaza && fueraP()) { await entraPlaza(); return; } // desde fuera, primero hasta delante del poste, para leerlo
    ocultaPista();
    const d = lado === 'recto' ? 'norte' : lado === 'izq' ? 'oeste' : 'este', s = d === 'oeste' ? -1 : 1;
    if (quieto) { if (n) await entraCalle(n); else if (d === 'norte') await entraCalle(''); else await entraCruce(d); return; }
    ocupado = true;
    // Al lado del poste, de cara a su calle, y luego por su camino hasta ella
    const g = { norte: 0, oeste: -90, este: 90 }[d], { D, P } = PL;
    await llevaP(d === 'norte' ? { x: 420, z: D, giro: g } : { x: s * 420, z: D, giro: g }, 950);
    mundoP.style.transitionDuration = '1.6s';
    await llevaP(d === 'norte' ? { x: 0, z: D + P + SALE_P + 60 } : { x: s * (P + SALE_P + 60), z: D }, 1600);
    mundoP.style.transitionDuration = '';
    ocupado = false;
    compruebaUnion();
    if (n && cruce) await calle.entra(nivelesDe(cruce).indexOf(n));
    diPista('campus', T(tactil ? 'pista_calle_t' : 'pista_calle_r'));
  };
  // ───── La Biblioteca digital (ADR 0007). Tocarla lleva andando hasta el hueco del seto, de cara a ella, y por él dentro
  const vaBiblioteca = async () => {
    if (ocupado || !plaza) return;
    if (fueraP()) { await entraPlaza(); return; } // desde fuera, primero hasta la plaza
    ocultaPista();
    if (!quieto) {
      ocupado = true;
      const q = { x: PL.bx, z: PL.D + PL.P - 260, giro: 0 }, ms = Math.max(700, pasoDe(Math.hypot(q.x - pcam.x, q.z - pcam.z)));
      mundoP.style.transitionDuration = ms + 'ms'; await llevaP(q, ms);
      mundoP.style.transitionDuration = '900ms'; await llevaP({ x: PL.bx, z: PL.D + PL.P + 30 }, 900);
      mundoP.style.transitionDuration = ''; ocupado = false;
    }
    await entraBiblioteca(true);
  };
  // Dentro: su pasillo, con una puerta por aula. Si la Sala no responde, se dice y se queda uno fuera, ante el seto
  const entraBiblioteca = async (andando, deDireccion) => {
    if (ficha.open) { porDireccion = true; ficha.close(); porDireccion = false; }
    ocupado = true; ocultaPista();
    if (!(await bibLista)) {
      ocupado = false; avisa(T('bib_no_abre'));
      if (plaza) { Object.assign(pcam, { x: PL.bx, z: PL.D + PL.P - 260, giro: 0 }); pintaP(); }
      return false;
    }
    plaza = false; cruce = ''; nivel = ''; filtra();
    calle.alPintar = null; calle.vacia();
    await abreEdificio(BIB, andando);
    if (!deDireccion) ponDireccion();
    ocupado = false;
    return true;
  };
  // Al salir, a la plaza, unos pasos por delante del hueco del seto y de espaldas a la biblioteca, como al salir de un aula al
  // pasillo: al darse la vuelta se ve entera. Quien sale andando hacia atrás queda de cara a ella (1.33.3)
  const saleBiblioteca = async (andando = true, atras = false) => {
    ocupado = true; ocultaPista();
    const animado = andando !== false && !quieto;
    if (animado) { pas.seccion.classList.add('fuera'); await espera(380); }
    plaza = true; cruce = ''; edificio = null; dentro = null; nivel = ''; filtra();
    pas.vacia(); pas.seccion.classList.remove('fuera');
    Object.assign(pcam, { x: PL.bx, z: PL.D + PL.P - 700, giro: atras ? 0 : 180 }); acotaP();
    muestraEscena(plazaSec); antesFuera = fueraP(); pintaP('suelta'); ponTitulo(); guiaCorredor(); ponDireccion();
    if (animado) { plazaSec.classList.add('llega'); await cuadro(); plazaSec.classList.remove('llega'); await espera(400); }
    ocupado = false;
  };
  // Volver a la plaza, desde la calle o desde la dirección
  const vuelvePlaza = async (andando = true, deDireccion, desde) => {
    if (ficha.open) { porDireccion = true; ficha.close(); porDireccion = false; }
    ocupado = true; ocultaPista();
    const animado = andando && !quieto && !plaza;
    if (animado) { corredor().seccion.classList.add('fuera'); await espera(380); corredor().seccion.classList.remove('fuera'); }
    plaza = true; cruce = ''; edificio = null; dentro = null; nivel = ''; filtra();
    calle.vacia(); pas.vacia();
    // Quien vuelve andando de una calle aparece en la boca de su camino; por la dirección o el plano, junto al poste
    Object.assign(pcam, desde ? bocaP(desde) : INICIO_P);
    muestraEscena(plazaSec); pintaP('suelta'); ponTitulo(); guiaCorredor();
    if (!deDireccion) ponDireccion();
    if (animado) { plazaSec.classList.add('llega'); await cuadro(); plazaSec.classList.remove('llega'); await espera(400); }
    ocupado = false;
    $('.tabla.todo', plazaSec)?.focus({ preventScroll: true });
  };
  // Salir de una calle por su verja: de la avenida y de las de los niveles, a la plaza; de la de un nivel, a la de los niveles
  calle.alSalir = () => (cruce ? vuelvePlaza(true, false, cruce) : nivel ? vuelveCruce(nivel) : vuelvePlaza(true, false, 'norte'));
  // El botón de darse la vuelta, en la calle y en los pasillos
  const botonVuelta = $('#vuelta');
  const ponVuelta = () => {
    if (plaza) { botonVuelta.hidden = false; botonVuelta.querySelector('span').textContent = deEspaldasP() ? T(fueraP() ? 'mira_arco' : 'mira_poste') : T('vuelta'); return; }
    const c = corredor();
    botonVuelta.hidden = !!dentro || seguro;
    botonVuelta.querySelector('span').textContent = T(c.espaldas ? 'mira_fondo' : edificio ? 'mira_salida' : nivel ? 'mira_atras' : 'mira_plaza');
  };
  botonVuelta.addEventListener('click', () => {
    if (!plaza) { corredor().daLaVuelta(); return; }
    if (ocupado) return;
    ocultaPista(); llevaP({ giro: deEspaldasP() ? 0 : 180 }, 900);
  });
  botonLejos.addEventListener('click', () => abrePlano());
  // En un móvil, también apaisado, la lista de abajo de la calle o del pasillo se puede ocultar para que no tape media
  // pantalla (1.25.3; de serie, a la vista desde 1.25.4; oculta del todo desde 1.25.5): el botón del final la oculta, y
  // oculta queda solo el botón, que dice qué lista abre (los edificios, las calles o las aulas) y cuántos son. Lo elegido
  // se recuerda. Si la lista cabe en una fila, no hace falta: el botón no sale
  const pliega = crea('button', { type: 'button', class: 'pliega' });
  const movil = matchMedia('(max-width: 640px), (max-height: 500px)');
  let abierta = true, queLista = 'lista_edifs';
  try { abierta = localStorage.getItem('campus-guia') !== 'plegada'; } catch { /* sin almacén */ }
  // La flecha es una sola y gira al mostrar la lista; el rótulo cambia
  pliega.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
  const rotuloPliega = crea('span'), cuentaPliega = crea('small'); pliega.append(rotuloPliega, cuentaPliega);
  const ponPliega = () => {
    const ab = guia.classList.contains('abierta');
    rotuloPliega.textContent = T(ab ? 'ocultar' : queLista);
    cuentaPliega.textContent = String(guia.children.length - 1); cuentaPliega.hidden = ab;
    pliega.setAttribute('aria-expanded', String(ab));
  };
  const ajustaPliega = () => {
    if (!pliega.isConnected) return;
    guia.classList.remove('plegable'); guia.classList.add('abierta'); pliega.hidden = true;
    const sobra = movil.matches && guia.offsetHeight > 72;
    pliega.hidden = !sobra; guia.classList.toggle('plegable', sobra); guia.classList.toggle('abierta', !sobra || abierta);
    ponPliega();
  };
  // Al desplegar, la rejilla sube desde abajo como un cajón y las pastillas aparecen poco a poco; al plegar, baja y deja
  // la fila. Los botones de encima suben y bajan con ella, porque se apoyan en su alto («--pie»)
  const suave = matchMedia('(prefers-reduced-motion: no-preference)');
  let cajon = null;
  const aparecen = () => {
    [...guia.children].forEach((b, k) => b !== pliega && b.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 260, delay: Math.min(k, 12) * 18, easing: 'ease-out', fill: 'backwards' }));
  };
  // El cajón: abrirlo y cerrarlo con suavidad, sin tocar lo elegido
  const abreCajon = () => {
    cajon?.cancel();
    const antes = guia.offsetHeight;
    guia.classList.add('abierta'); guia.scrollLeft = 0; ponPliega();
    if (!suave.matches) return;
    cajon = guia.animate([{ height: antes + 'px' }, { height: guia.offsetHeight + 'px' }], { duration: 340, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    aparecen();
  };
  const altoGuiaPlegada = () => {
    if (!guia.classList.contains('abierta')) return guia.offsetHeight;
    guia.classList.remove('abierta'); const h = guia.offsetHeight; guia.classList.add('abierta'); return h;
  };
  const cierraCajon = () => {
    cajon?.cancel();
    if (!suave.matches) { guia.classList.remove('abierta'); guia.scrollLeft = 0; ponPliega(); return; }
    const antes = guia.offsetHeight, fila = altoGuiaPlegada();
    pliega.setAttribute('aria-expanded', 'false');
    // Se queda en el alto de la fila hasta cambiar a ella, para que no vuelva un instante al de la rejilla
    const c = cajon = guia.animate([{ height: antes + 'px' }, { height: fila + 'px' }], { duration: 300, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
    c.onfinish = () => { guia.classList.remove('abierta'); guia.scrollLeft = 0; ponPliega(); c.cancel(); if (cajon === c) cajon = null; aparecen(); };
  };
  pliega.addEventListener('click', () => {
    abierta = !guia.classList.contains('abierta'); plegadaUnRato = false;
    try { localStorage.setItem('campus-guia', abierta ? 'abierta' : 'plegada'); } catch { /* sin almacén */ }
    if (abierta) abreCajon(); else cierraCajon();
  });
  // Mientras se mira una placa de frente, la lista se pliega si no deja verla (1.25.8), sin cambiar lo elegido; al andar,
  // vuelve como estaba
  let plegadaUnRato = false;
  plegarUnRato = () => { if (!guia.classList.contains('plegable') || !guia.classList.contains('abierta')) return; plegadaUnRato = true; cierraCajon(); };
  vuelveGuia = () => { if (!plegadaUnRato) return; plegadaUnRato = false; if (abierta && guia.classList.contains('plegable') && !guia.classList.contains('abierta')) abreCajon(); };
  movil.addEventListener('change', ajustaPliega);
  new ResizeObserver(ajustaPliega).observe(lienzo);
  // Abajo, una pastilla por puerta del corredor en el que se está
  const guiaCorredor = () => {
    const c = corredor();
    guia.hidden = plaza;
    if (plaza) { guia.replaceChildren(); return; }
    guia.setAttribute('aria-label', T(edificio ? 'aulas_edif' : cruce ? 'calles' : 'edifs'));
    queLista = edificio ? 'lista_aulas' : cruce ? 'lista_calles' : 'lista_edifs';
    guia.replaceChildren(...c.items.map((it, i) => {
      const b = crea('button', { type: 'button' }, crea('i'), it.nombre, crea('small', {}, String(it.n)));
      b.style.setProperty('--color', it.color);
      b.addEventListener('click', () => c.entra(i));
      return b;
    }), pliega);
    guia.scrollLeft = 0; guia.classList.add('entera'); plegadaUnRato = false; ajustaPliega();
  };
  const abreEdificio = async (e, andando) => {
    edificio = e; dentro = null;
    muestraEscena(pas.seccion);
    pas.monta(e.aulas.map((a) => ({ nombre: a.nombre, sub: cuentaDe(e)(a.n), n: a.n, color: a.color })), e.nombre, `${T('aulas_n', { n: e.aulas.length })} · ${cuentaDe(e)(e.n)}`, { placa: placaDe(nivel, e) });
    pas.seccion.style.setProperty('--color', e.color);
    ponTitulo(); guiaCorredor();
    if (andando && !quieto) { pas.seccion.classList.add('fuera'); await cuadro(); pas.seccion.classList.remove('fuera'); await espera(350); }
    diPista('pasillo', T(tactil ? 'pista_pasillo_t' : 'pista_pasillo_r'));
  };
  calle.alEntrar = (i) => (cruce ? entraCalle(nivelesDe(cruce)[i]) : abreEdificio(E[i], true));
  pas.alEntrar = (i) => muestraAula(edificio.aulas[i], true);
  pas.alSalir = (atras) => salEdificio(true, atras);
  pas.alEmergencia = () => vuelvePlaza(true);
  // Salir del edificio a la calle
  const salEdificio = async (andando = true, atras = false) => {
    if (!edificio || dentro || ocupado) return;
    if (edificio.bib) return saleBiblioteca(andando, atras);
    ocupado = true; ocultaPista();
    const i = E.indexOf(edificio);
    if (andando !== false && !quieto) { pas.seccion.classList.add('fuera'); await espera(380); }
    edificio = null;
    muestraEscena(calle.seccion); pas.seccion.classList.remove('fuera');
    ponTitulo(); guiaCorredor(); ponDireccion();
    await calle.reaparece(i, andando, atras);
    ocupado = false;
  };

  // ───── El aula ─────
  let N = 4, alfa = 90, cara = 1, apotema = 500, paredesAula = [], medidaA = { W: 1000, H: 600 };
  // Lo cerca que se está de la pared que se mira: «s» es el aumento (1, desde el centro del aula) y «x», «y», el punto de la pared al que se mira
  const cerca = { s: 1, x: 0, y: 0 }, SMAX = 3;
  // Cuántas columnas y qué ancho de cuadro caben en una pared; null si no caben
  const encaja = (n, W, H, movil) => {
    const hueco = movil ? 12 : 14, ancho = W - (movil ? 28 : Math.max(64, W * 0.2)), alto = H - 132, placa = 44;
    let mejor = null;
    for (let cols = 1; cols <= 7; cols++) {
      const filas = Math.ceil(n / cols);
      const cw = Math.floor(Math.min((ancho - hueco * (cols - 1)) / cols, ((alto - hueco * (filas - 1)) / filas - placa) / 0.625, 250));
      if (!mejor || cw > mejor.cw) mejor = { cols, cw };
    }
    // En un móvil, el mínimo deja dos columnas desde 300 píxeles de ancho de pantalla: con una sola, cada pared se queda en un cuadro
    return mejor.cw >= (movil ? 112 : 140) ? mejor : null;
  };
  const reparte = (apps, W, H, movil) => {
    if (encaja(apps.length, W, H, movil)) return [apps];
    let cabe = apps.length; while (cabe > 1 && !encaja(cabe, W, H, movil)) cabe--;
    const trozos = Math.ceil(apps.length / cabe), por = Math.ceil(apps.length / trozos);
    return Array.from({ length: trozos }, (_, k) => apps.slice(k * por, (k + 1) * por));
  };

  const montaAula = (a) => {
    const V = aula.clientWidth, Vh = aula.clientHeight, movil = V < 700;
    const W = Math.round(Math.min(movil ? V * 0.9 : V * 0.72, 1300));
    const H = Math.round(Math.min(Vh * (movil ? 0.68 : 0.66), 640));
    medidaA = { W, H };
    paredesAula = [{ tipo: 'salida', nombre: T('puerta') }];
    // En la biblioteca, enfrente de la puerta, la Sala de lectura con el tema del aula
    if (edificio?.bib) paredesAula.push({ tipo: 'sala', nombre: T('sala'), n: a.n });
    for (const g of a.paredes) {
      const trozos = reparte(g.apps, W, H, movil);
      trozos.forEach((apps, k) => paredesAula.push({ tipo: 'cuadros', nombre: g.rotulo, parte: trozos.length > 1 ? T('parte', { k: k + 1, n: trozos.length }) : '', apps }));
    }
    while (paredesAula.length < 4) paredesAula.push({ tipo: 'ventana' });
    N = paredesAula.length; alfa = 360 / N;
    apotema = W / (2 * Math.tan(Math.PI / N));
    const R = apotema / Math.cos(Math.PI / N);
    lejos = seguro ? R + apotema * 0.12 : 0;
    for (const [k, v] of Object.entries({ W, H, P: apotema + lejos, R })) aula.style.setProperty('--' + k, v + 'px');
    aula.style.setProperty('--color', a.color);
    mundoA.replaceChildren();
    // El suelo y el techo, recortados con la forma de la sala
    const puntos = (signo) => Array.from({ length: N }, (_, j) => { const s = (j + 0.5) * alfa * Math.PI / 180; return `${50 - 50 * Math.sin(s)}% ${50 - signo * 50 * Math.cos(s)}%`; }).join(', ');
    const suelo = crea('div', { class: 'plano suelo' }), techo = crea('div', { class: 'plano techo' });
    suelo.style.clipPath = `polygon(${puntos(1)})`; techo.style.clipPath = `polygon(${puntos(-1)})`;
    mundoA.append(suelo, techo);
    paredesAula.forEach((p, i) => {
      const e = crea('div', { class: 'plano pared' });
      e.style.transform = `rotateY(${-i * alfa}deg) translateZ(${-apotema}px)`;
      if (p.tipo === 'salida') {
        e.classList.add('salida');
        const puerta = crea('button', { type: 'button', class: 'puerta-salida' }, crea('b', {}, T('pasillo')));
        puerta.addEventListener('click', sal);
        const lista = crea('ul');
        for (const g of a.paredes) lista.append(crea('li', {}, crea('span', {}, g.rotulo), crea('span', {}, String(g.apps.length))));
        if (edificio.bib) lista.append(crea('li', {}, crea('span', {}, T('sala')), crea('span', {}, String(a.n))));
        // En la pizarra, la placa con el código QR del aula (1.26.0): al tocarla, se copia su enlace y se mira la pizarra de
        // cerca, con el código en medio
        const pl = placaDe(nivel, edificio, a);
        const placa = crea('button', { type: 'button', class: 'placa-qr' }, qrSvg(new URL(pl.ir, location.href).href), crea('span', {}, pl.placa));
        placa.setAttribute('aria-label', `${pl.placa}: ${a.nombre}`);
        placa.addEventListener('click', () => { compartir(pl.ir, placa); aPlacaAula(placa, i); });
        e.append(puerta, crea('div', { class: 'pizarra' }, placa, crea('b', {}, a.nombre), edificio.bib ? T('bib_pizarra', { a: doc(a.n) }) : T('por_paredes', { a: apl(a.n) }), lista));
      } else if (p.tipo === 'sala') {
        e.classList.add('con-sala'); e.append(paredSala(a, W, H, i));
      } else if (p.tipo === 'ventana') {
        e.classList.add('con-ventana'); e.append(crea('div', { class: 'ventana' }));
      } else {
        const { cols, cw } = encaja(p.apps.length, W, H, movil) || { cols: 2, cw: 124 };
        p.margen = (W - cols * cw - (cols - 1) * (movil ? 12 : 14)) / 2;
        const cuadros = crea('div', { class: 'cuadros' });
        cuadros.style.setProperty('--cols', cols); cuadros.style.setProperty('--cw', cw + 'px');
        for (const id of p.apps) {
          const app = { id, ...REC[id] };
          const boton = crea('button', { type: 'button', class: 'cuadro' },
            app.img ? crea('img', { src: `capturas/${app.id}.webp`, alt: '', width: 640, height: 400, draggable: false }) : crea('div', { class: 'lamina' }, app.nombre),
            crea('span', {}, app.nombre), crea('i', { class: 'luz ' + clasesLuz(app), title: T('privacidad') + ': ' + nombreLuces(app).toLowerCase() }));
          boton.setAttribute('aria-label', `${app.nombre}. ${T('privacidad')}: ${nombreLuces(app).toLowerCase()}`);
          boton.dataset.id = id;
          boton.addEventListener('click', () => abreFicha(app, boton.firstElementChild));
          cuadros.append(boton);
        }
        e.append(crea('h2', { class: 'rotulo-pared' }, p.nombre, p.parte ? crea('small', {}, p.parte) : ''), cuadros);
      }
      p.elemento = e;
      mundoA.append(e);
    });
    // El mobiliario, en los rincones: de pie en el suelo y de cara al centro, para que no tape los cuadros
    // Cada mueble ocupa lo que dejan libre las dos paredes que se juntan en su rincón; si no cabe, no se pone
    const RINCON = ['planta', 'estanteria', 'globo', 'perchero', 'planta2', 'pupitre'];
    for (let j = 0; j < N; j++) {
      const nombre = RINCON[(j + a.nombre.length) % RINCON.length];
      const [vw, vh] = MUEBLE[nombre].match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
      const libre = Math.min(paredesAula[j].margen ?? W * 0.09, paredesAula[(j + 1) % N].margen ?? W * 0.09) * 0.88 - 8;
      let h = H * (nombre === 'estanteria' ? 0.6 : nombre === 'pupitre' ? 0.3 : nombre === 'perchero' ? 0.54 : 0.44), w = h * vw / vh;
      if (w > 2 * libre) { w = 2 * libre; h = w * vh / vw; }
      if (w < 46) continue;
      const e = dibujo('plano rincon', MUEBLE[nombre]);
      e.style.cssText = `width:${Math.round(w)}px;height:${Math.round(h)}px;left:${-Math.round(w / 2)}px;top:${Math.round(H / 2 - h)}px;transform:rotateY(${-(j + 0.5) * alfa}deg) translateZ(${-R * 0.88}px)`;
      mundoA.append(e);
    }
    // Abajo, una pastilla por pared
    guia.setAttribute('aria-label', T('paredes')); guia.classList.remove('entera');
    guia.replaceChildren(...paredesAula.flatMap((p, k) => {
      if (p.tipo === 'ventana') return [];
      const b = crea('button', { type: 'button' }, p.nombre, ...(p.parte ? [crea('small', {}, p.parte)] : []), ...(p.apps ? [crea('small', {}, String(p.apps.length))] : p.n ? [crea('small', {}, String(p.n))] : []));
      b.dataset.pared = k; b.addEventListener('click', () => hasta(k));
      return [b];
    }));
  };
  // Dónde está quien mira dentro del aula: 0 es el centro y -apotema, la pared de la puerta
  let fondo = 0, lejos = 0; // «lejos»: en Safari, lo que se aparta el ojo del centro para quedar fuera de la sala
  let vistaA = 0; // hacia dónde se mira en el aula, en grados: lo usa gente.js para no dibujar a quien queda a la espalda
  const pintaA = (grados, modo) => {
    vistaA = grados;
    mundoA.classList.toggle('suelta', modo === 'suelta'); mundoA.classList.toggle('anda', modo === 'anda');
    const avance = (apotema + lejos) * (1 - 1 / cerca.s) - lejos;
    mundoA.style.transform = `translate3d(${-cerca.x}px, ${-cerca.y}px, ${avance}px) rotateY(${grados}deg) translate3d(0, 0, ${-fondo}px)`;
    // De cerca y hacia arriba o hacia abajo, Chromium dibuja a veces el techo o el suelo delante de la pared (1.26.0): cuando
    // ya no pueden verse, porque la pared llena la pantalla por ese lado, se esconden
    // (al acercarse, cuando acaba el paso, para que no desaparezcan mientras aún se ven; al alejarse, enseguida)
    const mitad = aula.clientHeight / 2 / cerca.s, de = cerca.s > 1.02;
    const oculta = { techo: de && cerca.y - mitad > -medidaA.H / 2 + 2, suelo: de && cerca.y + mitad < medidaA.H / 2 - 2 };
    clearTimeout(pintaA.reloj);
    const aplica = (todo) => { for (const k in oculta) if (todo || !oculta[k]) mundoA.querySelector('.' + k)?.classList.toggle('oculto', oculta[k]); };
    aplica(false);
    pintaA.reloj = setTimeout(() => aplica(true), modo === 'suelta' ? 0 : modo === 'anda' ? 300 : 720);
  };
  // Acercarse a la pared: se avanza hacia ella sin perder el punto que hay bajo el cursor o entre los dedos (cx, cy desde el centro)
  const acota = () => {
    const mx = medidaA.W / 2 * (1 - 1 / cerca.s), my = medidaA.H / 2 * (1 - 1 / cerca.s);
    cerca.x = Math.max(-mx, Math.min(mx, cerca.x)); cerca.y = Math.max(-my, Math.min(my, cerca.y));
  };
  // De cerca, la pared que se mira se dibuja más grande y se reduce con una escala: el navegador la pinta al tamaño con que
  // se compuso, así que sin esto se vería borrosa al acercarse. Si un navegador no dejase la pared donde estaba, no se hace
  const AUMENTO = devicePixelRatio >= 2 ? 2 : 3;
  let sinNitidez = false;
  const nitida = (p, i, si) => {
    if (!!p.nitida === si || (si && sinNitidez)) return;
    const e = p.elemento, base = `rotateY(${-i * alfa}deg) translateZ(${-apotema}px)`;
    const caja = () => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
    const antes = si ? caja() : null;
    p.nitida = si;
    e.style.zoom = si ? AUMENTO : '';
    e.style.transform = si ? `rotateY(${-i * alfa}deg) translateZ(${-apotema / AUMENTO}px) scale(${1 / AUMENTO})` : base;
    if (si && caja().some((v, k) => Math.abs(v - antes[k]) > 2)) { sinNitidez = true; p.nitida = false; e.style.zoom = ''; e.style.transform = base; }
  };
  const ponCerca = () => {
    const de = cerca.s > 1.02, actual = ((cara % N) + N) % N;
    paredesAula.forEach((p, i) => { if (p.elemento) nitida(p, i, de && i === actual); });
    aula.classList.toggle('cerca', de);
    $('.zoom .mas').disabled = cerca.s >= SMAX - 0.01; $('.zoom .menos').disabled = cerca.s <= 1.01;
  };
  const acerca = (s, cx = 0, cy = 0, modo) => {
    s = Math.max(1, Math.min(SMAX, s));
    cerca.x += cx / cerca.s - cx / s; cerca.y += cy / cerca.s - cy / s; cerca.s = s;
    acota(); ponCerca(); pintaA(cara * alfa, modo);
  };
  // Mirar a una pared. «cara» no se reduce al dar la vuelta, para que el giro siga por el camino corto
  const mira = (n, modo) => {
    cara = n;
    const actual = ((cara % N) + N) % N;
    Object.assign(cerca, { s: 1, x: 0, y: 0 }); ponCerca();
    pintaA(cara * alfa, modo);
    paredesAula.forEach((p, i) => { p.elemento.inert = i !== actual; });
    for (const b of guia.children) b.setAttribute('aria-current', String(Number(b.dataset.pared) === actual));
    guia.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
  };
  const hasta = (i) => { const actual = ((cara % N) + N) % N; let d = i - actual; if (d > N / 2) d -= N; if (d < -N / 2) d += N; mira(cara + d); };
  // Mirar de frente la placa del aula: girarse hacia su pared y acercarse con el código en medio del sitio libre, sin que pase
  // del 45 % de ese sitio ni la placa, con su aviso, se salga (1.26.0)
  const aPlacaAula = (placa, i) => {
    let x = placa.offsetWidth / 2, y = 0, el = placa;
    for (; el && el !== paredesAula[i].elemento; el = el.offsetParent) { x += el.offsetLeft; y += el.offsetTop; }
    const nota = placa.querySelector('.copiado');
    const alto = Math.max(placa.offsetHeight, nota ? nota.offsetTop + nota.offsetHeight : 0), codigo = placa.offsetWidth * 0.86;
    const V = aula.clientWidth, Hs = aula.clientHeight, cab = $('header').getBoundingClientRect().bottom + 8;
    const libre = Math.max(1, Hs - guia.offsetHeight - 16 - cab);
    const s = Math.max(1, Math.min(SMAX, 0.45 * Math.min(V, libre) / codigo, 0.92 * libre / alto));
    // El centro de la placa (código y aviso), en medio del hueco entre la cabecera y la lista
    const cy = y + alto / 2 - medidaA.H / 2, cx = x - medidaA.W / 2, medio = (cab + Hs - guia.offsetHeight - 16) / 2 - Hs / 2;
    hasta(i);
    // Sin que asome el techo ni el suelo, que de tan cerca Chromium puede dibujar delante de la pared
    const mitad = Hs / 2 / s, lim = Math.max(0, medidaA.H / 2 - mitad - 2);
    cerca.s = s; cerca.x = cx; cerca.y = Math.max(-lim, Math.min(lim, cy - medio / s));
    acota(); ponCerca(); pintaA(cara * alfa);
  };

  // ───── La Sala de lectura en la pared de un aula de la biblioteca (ADR 0007). De lejos, la estantería de la Sala con los
  // libros del tema, dibujada aquí con sus datos (sus páginas dan el grueso de cada lomo); al tocarla, uno se acerca hasta
  // que llena la pantalla y en su lugar aparece la Sala de verdad, ya cargada, con el tema fijo. Su botón «Volver al aula»
  // la cierra (nos lo dice con postMessage) y uno se aleja de la pared. Mientras está abierta, la dirección lleva «/sala»
  let marcoSala = null, salaAbierta = false, salaEmpujada = false;
  const paredSala = (a, W, H, i) => {
    const b = crea('button', { type: 'button', class: 'sala-pared', 'aria-label': `${T('sala_entra')}: ${a.nombre}` });
    // Las baldas, llenas: según cuántos libros hay, una, dos o tres, y los lomos ensanchados hasta ocuparlas (como en la Sala,
    // cada uno con su grueso según sus páginas)
    const libros = a.libros.slice(0, 60), filas = libros.length <= 8 ? 1 : libros.length <= 22 ? 2 : 3, alto = H - 150, fila = Math.round(alto / filas);
    const grueso = libros.map((l) => 14 + Math.min(18, l.p / 14)), total = grueso.reduce((k, w) => k + w + 3, 0);
    const escala = Math.max(0.6, Math.min(3, (filas * (W - 128) * 0.9) / total));
    const baldas = crea('div', { class: 'sp-baldas' });
    baldas.style.setProperty('--fila', fila + 'px');
    libros.forEach((l, k) => {
      const lomo = crea('i', { class: 'sp-lomo' });
      lomo.style.cssText = `--w:${Math.round(Math.max(10, grueso[k] * escala))}px;--h:${Math.round(fila * (0.62 + ((k * 37) % 23) / 100))}px`;
      baldas.append(lomo);
    });
    b.style.setProperty('--c', a.color);
    b.append(crea('div', { class: 'sp-cab' }, crea('b', {}, a.nombre), crea('span', {}, `${T('sala')} · ${doc(a.n)}`)), baldas, crea('span', { class: 'sp-entra' }, T('sala_entra')));
    b.addEventListener('click', () => abreSala(i));
    return b;
  };
  const precargaSala = (a) => {
    quitaSala();
    const tema = window.TEXTOS.tema() === 'noche' ? 'dark' : 'light';
    marcoSala = crea('iframe', { class: 'marco-sala', title: `${T('sala')}: ${a.nombre}`, src: `${SALA}?aula=${encodeURIComponent(a.id)}&tema=${tema}&lang=${window.TEXTOS.idioma}`, tabIndex: -1 });
    marcoSala.dataset.aula = a.id;
    document.body.append(marcoSala);
  };
  const quitaSala = () => {
    if (!marcoSala) return;
    marcoSala.remove(); marcoSala = null; salaAbierta = false; salaEmpujada = false;
    document.body.classList.remove('con-sala');
  };
  const abreSala = async (i, deDireccion) => {
    if (salaAbierta || !dentro || !edificio?.bib) return;
    if (!marcoSala || marcoSala.dataset.aula !== dentro.id) precargaSala(dentro);
    salaAbierta = true; ocultaPista();
    if (!deDireccion) { ponDireccion('sala'); salaEmpujada = true; }
    // Hasta tener la pared delante, tan cerca que llena la pantalla
    const k = i ?? paredesAula.findIndex((p) => p.tipo === 'sala');
    if (((cara % N) + N) % N !== k) { hasta(k); await espera(700); }
    const s = Math.max(aula.clientWidth / medidaA.W, aula.clientHeight / medidaA.H) * 1.08;
    Object.assign(cerca, { s: Math.max(1, s), x: 0, y: 0 }); ponCerca(); pintaA(cara * alfa);
    await espera(750);
    if (!salaAbierta || !marcoSala) return;
    marcoSala.tabIndex = 0; document.body.classList.add('con-sala');
    marcoSala.focus();
  };
  const cierraSala = async (deDireccion) => {
    if (!salaAbierta) return;
    salaAbierta = false;
    if (marcoSala) { marcoSala.tabIndex = -1; document.body.classList.remove('con-sala'); }
    if (!deDireccion) { if (salaEmpujada) history.back(); else ponDireccion(undefined, true); }
    salaEmpujada = false;
    acerca(1);
    paredesAula[((cara % N) + N) % N]?.elemento?.querySelector('.sala-pared')?.focus({ preventScroll: true });
  };
  addEventListener('message', (e) => {
    if (!marcoSala || e.source !== marcoSala.contentWindow || e.data?.sala !== 'salir') return;
    cierraSala();
  });
  const muestraAula = async (a, andando) => {
    dentro = a;
    muestraEscena(aula); ponTitulo();
    montaAula(a);
    if (andando && !quieto) {
      // Se entra por la puerta, de espaldas a ella, y se camina hasta el centro girando hacia la primera pared
      fondo = seguro ? 0 : -apotema * 0.8; pintaA(180, 'suelta');
      aula.classList.add('fuera');
      await cuadro();
      aula.classList.remove('fuera');
      fondo = 0; mira(1);
      await espera(900);
    } else { fondo = 0; mira(1, 'suelta'); }
    if (edificio?.bib) { precargaSala(a); diPista('bib', T(tactil ? 'pista_bib_t' : 'pista_bib_r')); } else diPista('aula', T(tactil ? 'pista_aula_t' : 'pista_aula_r'));
  };

  // Salir del aula: se mira a la puerta, se camina hacia ella y se aparece en el pasillo, de espaldas a esa puerta
  // Quien sale andando hacia atrás (1.33.3) no se gira hacia la puerta: sale de espaldas y queda en el pasillo de cara a ella
  const sal = async (andando = true, atras = false) => {
    if (!dentro || ocupado) return;
    ocupado = true; ocultaPista();
    const i = edificio.aulas.indexOf(dentro);
    if (andando !== false && !quieto) {
      if (!atras && ((cara % N) + N) % N !== 0) { hasta(0); await espera(750); }
      if (!seguro && !atras) { fondo = -apotema * 0.75; pintaA(cara * alfa); await espera(350); }
      aula.classList.add('fuera');
      await espera(380);
    }
    dentro = null; fondo = 0;
    muestraEscena(pas.seccion); aula.classList.remove('fuera');
    ponTitulo(); guiaCorredor(); ponDireccion();
    await pas.reaparece(i, andando, atras);
    ocupado = false;
  };

  // ───── La ficha de una aplicación ─────
  const ficha = $('#ficha');
  let cuadroFicha = null, cerrando = false, porDireccion = false;
  // La ficha sale de su cuadro y vuelve a él. Esto da cómo queda encima del cuadro: movida y reducida hasta que su imagen
  // coincide con la del cuadro, y recortada por debajo para que solo se vea la imagen; el texto se despliega al llegar
  const ENTERA = 'inset(0px 0px 0px 0px round 10px)';
  const sobreElCuadro = () => {
    const o = cuadroFicha?.getBoundingClientRect();
    if (!o || !o.width) return { transform: 'scale(.85)', clipPath: ENTERA };
    const f = ficha.getBoundingClientRect(), d = (ficha.querySelector('img') || ficha).getBoundingClientRect();
    const k = o.width / d.width, visto = d.top - f.top + d.width * o.height / o.width;
    return {
      transform: `translate(${o.left - f.left - (d.left - f.left) * k}px, ${o.top - f.top - (d.top - f.top) * k}px) scale(${k})`,
      clipPath: `inset(0px 0px ${Math.max(0, f.height - visto)}px 0px round 10px)`,
    };
  };
  const abreFicha = (app, cuadro) => {
    const dato = (t, v) => v ? [crea('dt', {}, t), crea('dd', {}, v)] : [];
    const cerrar = crea('button', { type: 'button', class: 'cerrar' }, T('cerrar'));
    cerrar.addEventListener('click', cierraFicha);
    const texto = crea('div', { class: 'texto' },
      crea('h2', { id: 'ficha-titulo' }, app.titulo), crea('p', { class: 'autor' }, app.autor), crea('p', {}, app.texto),
      crea('dl', {}, ...dato(T('tipo'), (app.tipos || []).map(Tn).join(', ')), ...dato(T('niveles'), app.niveles.map(Tn).join(', ')), ...dato(T('idiomas'), app.idiomas.join(', ')), ...dato(T('licencia'), app.licencia)),
      privacidad(app),
      crea('div', { class: 'acciones' }, crea('a', { class: 'abrir', href: app.url, target: '_blank', rel: 'noopener' }, T('abrir_app')), cerrar));
    ficha.replaceChildren(...(app.img ? [crea('img', { src: `capturas/${app.id}.webp`, alt: '', width: 640, height: 400 })] : []), texto);
    cuadroFicha = cuadro || null; cerrando = false;
    ficha.showModal(); ficha.scrollTop = 0;
    ponDireccion(app.id, true);
    if (quieto) { ficha.classList.add('abierta'); return; }
    const desde = sobreElCuadro();
    cuadroFicha?.classList.add('descolgado');
    requestAnimationFrame(() => ficha.classList.add('abierta'));
    ficha.animate([desde, { transform: 'none', clipPath: ENTERA }], { duration: 600, easing: 'cubic-bezier(.45, 0, .2, 1)' });
    texto.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 600 });
  };
  const cierraFicha = () => {
    if (!ficha.open || cerrando) return;
    if (quieto) { ficha.close(); return; }
    cerrando = true; ficha.classList.remove('abierta');
    ficha.scrollTop = 0;
    ficha.querySelector('.texto')?.animate([{ opacity: 1 }, { opacity: 0, offset: 0.45 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
    const vuelta = ficha.animate([{ transform: 'none', clipPath: ENTERA }, sobreElCuadro()], { duration: 500, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' });
    vuelta.finished.then(() => { ficha.close(); ficha.getAnimations({ subtree: true }).forEach((a) => a.cancel()); }, () => {});
  };
  ficha.addEventListener('cancel', (e) => { e.preventDefault(); cierraFicha(); }); // Escape
  ficha.addEventListener('close', () => { cerrando = false; ficha.classList.remove('abierta'); cuadroFicha?.classList.remove('descolgado'); cuadroFicha = null; if (dentro && !porDireccion) ponDireccion(null, true); });
  ficha.addEventListener('click', (e) => { if (e.target === ficha) cierraFicha(); });

  // ───── El aviso de cómo se usa: una vez por sitio, y se va solo ─────
  const dichas = new Set(); let reloj;
  const ocultaPista = () => { clearTimeout(reloj); if (pista.hidden) return; pista.classList.add('fuera'); reloj = setTimeout(() => { pista.hidden = true; }, 600); };
  const diPista = (clave, texto) => {
    if (dichas.has(clave)) return; dichas.add(clave);
    clearTimeout(reloj);
    pista.textContent = texto; pista.hidden = false; pista.classList.add('fuera');
    requestAnimationFrame(() => pista.classList.remove('fuera'));
    reloj = setTimeout(ocultaPista, 8000);
  };
  pista.addEventListener('click', ocultaPista);
  // Un aviso corto, que se puede repetir (el de «Enlace copiado»)
  const avisa = (texto) => {
    clearTimeout(reloj);
    pista.textContent = texto; pista.hidden = false; pista.classList.add('fuera');
    requestAnimationFrame(() => pista.classList.remove('fuera'));
    reloj = setTimeout(ocultaPista, 3000);
  };
  // Compartir un sitio desde su placa: se copia su enlace y lo dice la propia placa, con que su código es de verdad y se
  // puede escanear (1.25.8: antes, en el móvil se abría el menú de compartir, que tapaba la placa, y el aviso iba abajo)
  compartir = async (ir, placa) => {
    const url = new URL(ir, location.href).href;
    // El aviso se prepara antes de copiar, para que la vista ya cuente con lo que ocupa al ponerse delante
    let nota = placa.querySelector('.copiado');
    if (!nota) { nota = crea('span', { class: 'copiado', role: 'status' }, crea('b', {}, T('copiado')), crea('small', {}, T('qr_real'))); placa.append(nota); }
    // Ocupa el sitio del rótulo, desde debajo del código, y baja más si no cabe
    const rotulo = placa.querySelector('span:not(.copiado)'), arriba = rotulo.offsetTop - 2;
    nota.style.top = arriba + 'px'; nota.style.minHeight = (placa.clientHeight - arriba + 4) + 'px';
    try { await navigator.clipboard.writeText(url); } catch { avisa(url); return; }
    clearTimeout(nota.reloj); nota.classList.remove('visible'); void nota.offsetWidth; nota.classList.add('visible');
    nota.reloj = setTimeout(() => nota.classList.remove('visible'), 6000);
  };

  // ───── Ratón, dedo y teclado ─────
  // La vista sigue un poco al ratón, como al mover la cabeza
  if (!quieto && !seguro) addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const raiz = document.documentElement.style;
    raiz.setProperty('--my', ((e.clientX / innerWidth - 0.5) * 7).toFixed(2) + 'deg');
    raiz.setProperty('--mx', ((0.5 - e.clientY / innerHeight) * 4).toFixed(2) + 'deg');
  });
  // Arrastrar en el aula: se gira o, de cerca, se mueve la vista; con dos dedos, se acerca o se aleja
  let arrastre = null, tragar = false, pellizco = null;
  const dedos = new Map(); // los dedos que hay sobre el aula: con dos, se acerca o se aleja
  const centroA = () => { const r = aula.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const separa = () => { const [a, b] = [...dedos.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
  const empieza = (e) => {
    if (e.button || ocupado) return;
    if (e.isPrimary) dedos.clear();
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) {
      if (arrastre?.mov && cerca.s <= 1.02) pintaA(cara * alfa);
      arrastre = null; tragar = true; pellizco = { d: separa().d, s: cerca.s }; ocultaPista(); return;
    }
    if (dedos.size > 2) return;
    arrastre = { x: e.clientX, y: e.clientY, id: e.pointerId, cx: cerca.x, cy: cerca.y, mov: false, d: 0 };
  };
  const mueve = (e) => {
    if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (pellizco) {
      if (dedos.size < 2) return;
      const ahora = separa(), [ox, oy] = centroA();
      acerca(pellizco.s * ahora.d / pellizco.d, ahora.x - ox, ahora.y - oy, 'suelta'); pellizco = { d: ahora.d, s: cerca.s };
      return;
    }
    if (!arrastre || e.pointerId !== arrastre.id) return;
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    if (!arrastre.mov) { if (Math.hypot(dx, dy) < 9) return; arrastre.mov = true; aula.setPointerCapture(arrastre.id); ocultaPista(); }
    if (cerca.s > 1.02) { cerca.x = arrastre.cx - dx / cerca.s; cerca.y = arrastre.cy - dy / cerca.s; acota(); pintaA(cara * alfa, 'suelta'); }
    else { arrastre.d = -dx / aula.clientWidth * alfa * 1.25; pintaA(cara * alfa + arrastre.d, 'suelta'); }
  };
  const acaba = (e) => {
    dedos.delete(e.pointerId);
    if (pellizco) {
      if (dedos.size) return;
      pellizco = null; setTimeout(() => { tragar = false; }, 80);
      if (cerca.s < 1.06) acerca(1);
      return;
    }
    if (!arrastre) return;
    const { mov, d } = arrastre, dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y; arrastre = null;
    if (!mov) return;
    tragar = true; setTimeout(() => { tragar = false; }, 80);
    if (cerca.s > 1.02) return;
    // Con el aula entera, deslizar el dedo hacia arriba es andar hacia atrás, como en el pasillo: se sale (1.33.3)
    if (-dy > Math.max(70, aula.clientHeight * 0.12) && -dy > Math.abs(dx) * 1.5) { pintaA(cara * alfa); sal(true, true); return; }
    else mira(cara + (Math.abs(d) > alfa * 0.16 ? Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / alfa)) : 0));
  };
  // En el aula: girar, acercarse y, de cerca, mover la vista
  aula.addEventListener('pointerdown', empieza);
  aula.addEventListener('pointermove', mueve);
  aula.addEventListener('pointerup', acaba);
  aula.addEventListener('pointercancel', acaba);
  const rueda = (e) => (e.deltaMode ? e.deltaY * 33 : e.deltaY);
  // En un corredor y en la plaza la rueda avanza; en el aula acerca y aleja (también el gesto de dos dedos del panel táctil, que llega como rueda con Control)
  // Alejarse más allá de donde se ve el aula entera es andar hacia atrás, y se sale al pasillo (1.33.3). Cuenta solo lo que se
  // empuja con el aula ya entera y pasado un momento desde que se dejó de alejar: la inercia de la rueda o del panel táctil
  // al volver de cerca no saca a nadie
  let alejaMas = 0, ultimoZoom = 0;
  aula.addEventListener('wheel', (e) => {
    e.preventDefault(); if (ocupado) return;
    ocultaPista();
    const d = rueda(e), ahora = performance.now();
    if (d > 0 && cerca.s <= 1.001 && ahora - ultimoZoom > 400) { alejaMas += d * (e.ctrlKey ? 4 : 1); if (alejaMas > 260) { alejaMas = 0; sal(true, true); } return; }
    if (d > 0 && cerca.s <= 1.001) { ultimoZoom = ahora; return; }
    alejaMas = 0; ultimoZoom = ahora;
    const [ox, oy] = centroA(); acerca(cerca.s * Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX - ox, e.clientY - oy, 'anda');
  }, { passive: false });
  for (const c of [calle, pas]) c.seccion.addEventListener('wheel', (e) => { e.preventDefault(); if (ocupado) return; ocultaPista(); c.avanza(rueda(e) * 0.9); }, { passive: false });
  plazaSec.addEventListener('wheel', (e) => { e.preventDefault(); if (ocupado) return; ocultaPista(); andaP(rueda(e) * 0.9); }, { passive: false });
  // En la plaza y en los corredores, arrastrar avanza (hacia abajo, como tirando del suelo) y gira. Se escucha en todo el
  // lienzo, no en cada escena: andando se puede pasar de una a otra sin soltar (1.23.0)
  {
    let a = null;
    const escenaDe = (e) => e.target.closest?.('#plaza, #campus, #pasillo');
    lienzo.addEventListener('pointerdown', (e) => { if (e.button || ocupado || dentro || !escenaDe(e)) return; a = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mov: false }; });
    lienzo.addEventListener('pointermove', (e) => {
      if (!a || e.pointerId !== a.id) return;
      if (!a.mov) { if (Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 9) return; a.mov = true; lienzo.setPointerCapture(a.id); ocultaPista(); }
      const dx = e.clientX - a.x, dy = e.clientY - a.y, w = lienzo.clientWidth || 1;
      a.x = e.clientX; a.y = e.clientY;
      if (ocupado || dentro) return;
      if (plaza) {
        pcam.giro -= dx / w * 200;
        const g = pcam.giro * Math.PI / 180;
        pcam.x += dy * 2.4 * Math.sin(g); pcam.z += dy * 2.4 * Math.cos(g); acotaP(); pintaP('suelta'); programaUnion('suelta');
      } else {
        const c = corredor();
        if (!seguro) c.camara.giro -= dx / w * 200;
        if (Math.abs(dy) > 0.01) c.avanza(dy * 2.4, 'suelta'); else c.pinta('suelta');
      }
    });
    const suelta = (e) => {
      if (!a || e.pointerId !== a.id) return;
      const mov = a.mov; a = null;
      if (!mov) return;
      tragar = true; setTimeout(() => { tragar = false; }, 80);
      if (plaza) { pintaP('anda'); alCruzar(); } else if (!dentro) corredor().pinta('anda');
    };
    lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
    // Lo que se suelta tras arrastrar no cuenta como una pulsación
    lienzo.addEventListener('click', (e) => { if (tragar) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  // Pulsar el suelo lleva hasta ese punto, como en un mapa de calles (1.23.0). El punto sale de la perspectiva: la misma
  // distancia del ojo a la pantalla (700) y la altura de los ojos sobre el suelo de cada escena
  const delSuelo = (e, ojos, cam) => {
    const r = lienzo.getBoundingClientRect(), dy = e.clientY - (r.top + r.height / 2);
    if (dy < 6) return null;
    const d = 700 * ojos / dy, lat = (e.clientX - (r.left + r.width / 2)) * d / 700, g = cam.giro * Math.PI / 180;
    return { x: cam.x + d * Math.sin(g) + lat * Math.cos(g), z: cam.z + d * Math.cos(g) - lat * Math.sin(g) };
  };
  const pasoDe = (d) => Math.round(Math.max(450, Math.min(2200, 350 + d * 0.45)));
  // Si la pulsación cae dentro del tablón tal como se ve (con sus patas), es para él, aunque el navegador la dé al fondo
  // de la escena: así no se va andando al suelo que queda detrás
  const enTablon = (e) => {
    if (!posteEntrada || posteEntrada.classList.contains('oculto')) return false;
    return [posteEntrada, ...posteEntrada.querySelectorAll('.pata')].some((el) => {
      const r = el.getBoundingClientRect();
      return r.width && e.clientX >= r.left - 6 && e.clientX <= r.right + 6 && e.clientY >= r.top - 6 && e.clientY <= r.bottom + 6;
    });
  };
  // Al pulsar el tablón de la entrada (no una de sus placas) desde fuera, se va hasta delante de él, de cara y a una
  // distancia a la que cabe entero en la pantalla y se lee (1.25.6): antes se iba al punto del suelo que quedaba detrás
  const irAlTablon = async () => {
    const V = lienzo.clientWidth, H = lienzo.clientHeight, alto = posteEntrada.offsetHeight + PL.G * 0.22;
    const d = Math.max(700 * PL.Bw / (0.8 * V), 700 * alto / (0.62 * H), 2 * (PL.Bx - 230) + 10);
    const q = { x: PL.Bx + PL.Nx * d, z: -(PL.Zs + PL.Nz * d), giro: -Math.round(Math.atan2(PL.Nx, PL.Nz) * 180 / Math.PI) };
    acotaP(q);
    const ms = Math.max(700, pasoDe(Math.hypot(q.x - pcam.x, q.z - pcam.z)));
    ocupado = true; mundoP.style.transitionDuration = ms + 'ms';
    await llevaP(q, ms);
    mundoP.style.transitionDuration = ''; ocupado = false;
  };
  // En la plaza: hasta el punto; si está en una de sus calles, hasta su principio, y por ella
  const irEnPlaza = async (p) => {
    for (const d of ['norte', 'oeste', 'este']) {
      const J = unionPlaza(d), h = alHijo(J, { ...p, giro: 0 });
      if (h.z > J.umbral + 20 && Math.abs(h.x) < anchoCalle() * 0.58) {
        const q = alPadre(J, { x: Math.max(-anchoCalle() / 2 + 40, Math.min(anchoCalle() / 2 - 40, h.x)), z: J.umbral + 30, giro: 0 });
        ocupado = true;
        mundoP.style.transitionDuration = pasoDe(Math.hypot(q.x - pcam.x, q.z - pcam.z)) + 'ms';
        await llevaP({ x: q.x, z: q.z }, pasoDe(Math.hypot(q.x - pcam.x, q.z - pcam.z)));
        mundoP.style.transitionDuration = ''; ocupado = false;
        if (compruebaUnion()) await irEnCalle(alHijo(J, { ...p, giro: 0 }));
        return;
      }
    }
    // Junto al poste se para a una distancia a la que se leen sus carteles
    const q = { ...pcam, x: p.x, z: p.z }, dp = Math.hypot(q.x, q.z - PL.D), CERCA = 560;
    if (dp < CERCA) { const vx = pcam.x, vz = pcam.z - PL.D, v = Math.hypot(vx, vz) || 1; q.x = vx / v * CERCA; q.z = PL.D + vz / v * CERCA; }
    acotaP(q);
    const ms = pasoDe(Math.hypot(q.x - pcam.x, q.z - pcam.z));
    ocupado = true; mundoP.style.transitionDuration = ms + 'ms';
    await llevaP({ x: q.x, z: q.z }, ms);
    mundoP.style.transitionDuration = ''; ocupado = false;
    alCruzar();
  };
  // En una calle o en un pasillo: a lo largo de él hasta el punto. En la calle de los niveles, si está en una bocacalle, por
  // ella; si queda detrás del principio de la calle, a la escena de la que sale
  const irEnCalle = async (p) => {
    const c = corredor(), cam = c.camara, M = c.medidas, l = Math.abs(p.x) > M.Cw / 2 ? Math.sign(p.x) : 0;
    const b = !edificio && cruce && l ? c.items.findIndex((it, i) => it.boca && (i % 2 ? 1 : -1) === l && Math.abs(p.z - c.zDe(i)) < M.Cw / 2) : -1;
    ocupado = true;
    if (b >= 0) {
      if (cam.boca !== b) {
        if (cam.boca >= 0) await c.lleva({ x: 0 }, 450);
        cam.boca = -1; await c.lleva({ z: c.zDe(b), x: 0, giro: 90 * l }, pasoDe(Math.abs(c.zDe(b) - cam.z)));
      }
      cam.boca = b; c.bocaEntera(b);
      const J = unionBoca(b, c.PASO, M.Cw), h = alHijo(J, { ...p, giro: 0 }), x = l * Math.min(Math.abs(p.x), M.Cw / 2 + (h.z > J.umbral + 20 ? 80 : 0));
      await c.lleva({ x }, pasoDe(Math.abs(x - cam.x)));
      ocupado = false;
      if (compruebaUnion()) await irEnCalle(h);
      return;
    }
    if (cam.boca >= 0) { await c.lleva({ x: 0 }, 450); cam.boca = -1; }
    const [zMin, tope] = c.limites();
    if (!edificio) {
      const pd = padreDe();
      if (p.z < pd.J.umbral - 20) {
        await c.lleva({ z: pd.J.umbral - 30, x: 0 }, pasoDe(Math.abs(cam.z - pd.J.umbral)));
        ocupado = false;
        if (compruebaUnion()) { const q = alPadre(pd.J, { ...p, giro: 0 }); if (plaza) await irEnPlaza(q); else await irEnCalle(q); }
        return;
      }
    }
    const z = Math.max(edificio ? 0 : zMin, Math.min(tope, p.z));
    await c.lleva({ z, x: 0 }, pasoDe(Math.abs(z - cam.z)));
    ocupado = false;
  };
  lienzo.addEventListener('click', (e) => {
    if (ocupado || dentro || seguro || document.querySelector('dialog[open]')) return;
    if (plaza && fueraP() && !e.target.closest?.('.placa') && (e.target.closest?.('.ancla-tablon') || enTablon(e))) { ocultaPista(); irAlTablon(); return; }
    if (!e.target.closest?.('#plaza, #campus, #pasillo') || e.target.closest('button, a, input, .cartel, .tablon, nav, .pl-bib')) return;
    // Desde fuera, lo que se ve a través del arco (el poste y sus carteles, la plaza) queda detrás del plano del arco, y la
    // pulsación es para él: se entra hasta delante del poste, para leer sus carteles, como al pulsar el arco (1.25.7).
    // Antes se tomaba como pulsar el suelo de detrás y se iba hasta la calle de enfrente
    if (plaza && fueraP() && e.target.closest?.('.pl-arco')) { entraPlaza(); return; }
    ocultaPista();
    if (plaza) { const p = delSuelo(e, PL.E, pcam); if (p) irEnPlaza(p); return; }
    const c = corredor(), p = delSuelo(e, c.medidas.Ch / 2, c.camara);
    if (p) irEnCalle(p);
  });
  $('.zoom .mas').addEventListener('click', () => acerca(cerca.s * 1.6));
  $('.zoom .menos').addEventListener('click', () => acerca(cerca.s / 1.6));
  $('.gira.izq').addEventListener('click', () => mira(cara - 1));
  $('.gira.der').addEventListener('click', () => mira(cara + 1));
  // Volver atrás: del aula al pasillo, del pasillo a la calle, de la calle a la plaza, de la plaza a la entrada (andando) y
  // de la entrada a la calle del campus, de donde se viene
  $('#volver').addEventListener('click', () => {
    if (plaza) { if (ocupado) return; if (fueraP()) $('#acalle').click(); else saleACampo(); return; }
    return dentro ? sal() : edificio ? salEdificio() : ocupado ? null : calle.alSalir();
  });
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || ocupado || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input')) return;
    if (plaza) {
      if (e.key === 'ArrowUp') andaP(250); else if (e.key === 'ArrowDown') andaP(-250);
      else if (e.key === 'ArrowLeft') { pcam.giro -= 30; pintaP('anda'); } else if (e.key === 'ArrowRight') { pcam.giro += 30; pintaP('anda'); } else return;
      e.preventDefault(); return;
    }
    const c = corredor();
    if (dentro) {
      const de = cerca.s > 1.02, paso = 160 / cerca.s;
      const mueveVista = (x, y) => { cerca.x += x * paso; cerca.y += y * paso; acota(); pintaA(cara * alfa, 'anda'); };
      if (e.key === '+' || (!de && e.key === 'ArrowUp')) acerca(cerca.s * 1.6);
      else if (e.key === '-') acerca(cerca.s / 1.6);
      else if (de && e.key === 'Escape') acerca(1);
      else if (de && e.key === 'ArrowLeft') mueveVista(-1, 0); else if (de && e.key === 'ArrowRight') mueveVista(1, 0);
      else if (de && e.key === 'ArrowUp') mueveVista(0, -1); else if (de && e.key === 'ArrowDown') mueveVista(0, 1);
      else if (e.key === 'ArrowLeft') mira(cara - 1); else if (e.key === 'ArrowRight') mira(cara + 1); else if (e.key === 'Escape') sal();
      else if (e.key === 'ArrowDown') sal(true, true); else return; // la flecha de bajar, como en el pasillo, anda hacia atrás: se sale (1.33.3)
    } else if (e.key === 'ArrowUp') c.avanza(c.PASO); else if (e.key === 'ArrowDown') c.avanza(-c.PASO);
    else if (e.key === 'Escape' && edificio) salEdificio();
    else if (e.key === 'Escape') calle.alSalir();
    else if (seguro) return;
    else if (e.key === 'ArrowLeft') { c.camara.giro -= 30; c.pinta('anda'); } else if (e.key === 'ArrowRight') { c.camara.giro += 30; c.pinta('anda'); } else return;
    e.preventDefault();
  });
  // Pantalla completa, donde el navegador la permite
  const completa = $('#completa');
  if (document.fullscreenEnabled) {
    completa.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()));
    document.addEventListener('fullscreenchange', () => { const t = T(document.fullscreenElement ? 'sal_completa' : 'completa'); completa.setAttribute('aria-label', t); completa.title = t; });
  } else completa.hidden = true;

  // La dirección lleva el edificio, el aula y la aplicación abierta, para volver atrás con el navegador y para compartir
  const segunDireccion = async () => {
    const [ide, ida, idr] = decodeURIComponent(location.hash.slice(1)).split('/');
    // «#<número>»: la dirección corta de una aplicación, la que pone el bot al anunciarla. Lleva a su pared esté donde
    // esté (recién dada de alta está en «Novedades» y al momento pasa a su aula) y deja la dirección completa.
    if (ide && !ida && REC[ide] && !TODO.some((x) => x.id === ide)) {
      const e = TODO.find((x) => x.aulas.some((a) => a.paredes.some((p) => p.apps.includes(ide))));
      const a = e?.aulas.find((x) => x.paredes.some((p) => p.apps.includes(ide)));
      if (e && a) { history.replaceState(null, '', location.pathname + conTraido('') + `#${e.id}/${a.id}/${ide}`); return segunDireccion(); }
    }
    // «#biblioteca-digital», con su aula y, si se está leyendo, «/sala»: la Biblioteca digital, que se abre desde la plaza
    if (ide !== BIB.id || idr !== 'sala') await cierraSala(true);
    if (ide === BIB.id) {
      if (!(await bibLista)) { if (!plaza) await vuelvePlaza(false, true); avisa(T('bib_no_abre')); return; }
      const a = BIB.aulas.find((x) => x.id === ida) || null;
      ocupado = false;
      if (ficha.open) { porDireccion = true; ficha.close(); porDireccion = false; }
      if (edificio !== BIB) { if (!(await entraBiblioteca(false, true))) return; }
      if (a !== dentro) {
        if (a) await muestraAula(a, false);
        else { const i = BIB.aulas.indexOf(dentro); dentro = null; muestraEscena(pas.seccion); ponTitulo(); guiaCorredor(); await pas.reaparece(Math.max(0, i), false); }
      }
      if (a && idr === 'sala') abreSala(undefined, true);
      return;
    }
    const pedido = new URLSearchParams(location.search).get('nivel'), pedidaCalle = (new URLSearchParams(location.search).get('calle') || '').replace(/^niveles-/, '');
    // «?calle=niveles-oeste» o «-este»: la calle de los niveles de ese lado
    if (!ide && (pedidaCalle === 'oeste' || pedidaCalle === 'este')) { if (plaza || cruce !== pedidaCalle || edificio) await entraCruce(pedidaCalle, true); return; }
    // Sin nivel ni edificio en la dirección, se está en la plaza; con «?nivel=todos» o un edificio suelto, en la calle de todo el campus
    if (!ide && !pedido) { if (!plaza) await vuelvePlaza(false, true); return; }
    const n = NIVELES.find((x) => clave(x) === pedido) || '';
    if (plaza || cruce || edificio?.bib || n !== nivel) await entraCalle(n, true);
    const e = E.find((x) => x.id === ide) || null, a = e?.aulas.find((x) => x.id === ida) || null;
    ocupado = false;
    if (ficha.open) { porDireccion = true; ficha.close(); porDireccion = false; }
    if (e !== edificio) {
      const i = E.indexOf(edificio);
      if (e) await abreEdificio(e, false);
      else { edificio = null; dentro = null; muestraEscena(calle.seccion); ponTitulo(); guiaCorredor(); if (i >= 0) await calle.reaparece(i, false); }
    }
    if (a !== dentro) {
      if (a) await muestraAula(a, false);
      else { const i = edificio.aulas.indexOf(dentro); dentro = null; muestraEscena(pas.seccion); ponTitulo(); guiaCorredor(); await pas.reaparece(Math.max(0, i), false); }
    }
    if (a && idr && REC[idr]) {
      const k = paredesAula.findIndex((p) => p.apps?.includes(idr));
      if (k >= 0) { mira(k, 'suelta'); abreFicha({ id: idr, ...REC[idr] }, paredesAula[k].elemento.querySelector(`[data-id="${idr}"]`)?.firstElementChild); }
    }
  };
  addEventListener('popstate', segunDireccion);

  // ───── El buscador: encuentra aplicaciones, aulas y edificios, dice dónde está cada cosa y lleva hasta allí ─────
  const buscador = $('#buscador'), campo = $('#buscador input'), salen = $('#buscador .resultados'), aviso = $('#buscador .aviso');
  const ir = (h) => { buscador.close(); history.pushState(null, '', location.pathname + location.search + h); segunDireccion(); };
  const busca = () => {
    const palabras = llano(campo.value).split(/\s+/).filter((x) => x.length > 1 || /\d/.test(x));
    salen.replaceChildren(); salen.scrollTop = 0;
    if (!palabras.length) { aviso.textContent = T('busca_vacio') + (nivel ? T('busca_nivel', { n: Tn(nivel) }) : ''); return; }
    const vale = (t) => palabras.every((w) => llano(t).includes(w));
    // Dónde cuelga cada aplicación: puede estar en más de un aula
    const donde = new Map();
    for (const e of E) for (const a of e.aulas) for (const p of a.paredes) for (const id of p.apps) {
      if (!donde.has(id)) donde.set(id, []);
      if (!donde.get(id).some((s) => s.a === a)) donde.get(id).push({ e, a });
    }
    const lugares = [];
    for (const e of E) {
      if (vale(e.nombre)) lugares.push({ t: e.nombre, s: `${T('edificio')} · ${T('aulas_n', { n: e.aulas.length })} · ${apl(e.n)}`, h: '#' + e.id, color: e.color });
      for (const a of e.aulas) if (vale(a.nombre + ' ' + a.paredes.map((p) => p.rotulo).join(' '))) lugares.push({ t: a.nombre, s: `${T('aula_de', { e: e.nombre })} · ${apl(a.n)}`, h: `#${e.id}/${a.id}`, color: a.color });
    }
    // La Biblioteca digital y sus aulas (sus documentos se buscan dentro de la Sala de cada aula)
    if (vale(BIB.nombre)) lugares.push({ t: BIB.nombre, s: `${T('edificio')} · ${T('aulas_n', { n: BIB.aulas.length })} · ${doc(BIB.n)}`, h: '#' + BIB.id, color: BIB.color });
    for (const a of BIB.aulas) if (vale(a.nombre)) lugares.push({ t: a.nombre, s: `${T('aula_de', { e: BIB.nombre })} · ${doc(a.n)}`, h: `#${BIB.id}/${a.id}`, color: a.color });
    // Lo que coincide con el nombre va antes que lo que solo coincide con la descripción
    const apps = [...donde.keys()].map((id) => {
      const r = REC[id], cabecera = llano(r.nombre + ' ' + r.titulo); let n = 0;
      for (const w of palabras) { if (cabecera.includes(w)) n += 3; else if (r.busca.includes(w)) n += 1; else return null; }
      return { id, r, n };
    }).filter(Boolean).sort((x, y) => y.n - x.n || x.r.nombre.localeCompare(y.r.nombre, window.TEXTOS.idioma));
    const TOPE = 60;
    for (const l of lugares) {
      const b = crea('button', { type: 'button', class: 'resultado lugar' }, crea('span', { class: 'puerta' }), crea('span', { class: 'que' }, crea('b', {}, l.t), crea('small', {}, l.s)));
      b.style.setProperty('--color', l.color); b.addEventListener('click', () => ir(l.h)); salen.append(b);
    }
    for (const { id, r } of apps.slice(0, TOPE)) {
      const s = donde.get(id);
      const b = crea('button', { type: 'button', class: 'resultado' },
        r.img ? crea('img', { src: `capturas/${id}.webp`, alt: '', width: 64, height: 40, loading: 'lazy' }) : crea('span', { class: 'sin-foto' }),
        crea('span', { class: 'que' }, crea('b', {}, r.nombre + '\u00a0', crea('i', { class: 'punto ' + clasesLuz(r), title: T('privacidad') + ': ' + nombreLuces(r).toLowerCase() })),
          crea('small', {}, s.map((x) => `${x.e.nombre} › ${x.a.nombre}`).join('  ·  '))));
      b.addEventListener('click', () => ir(`#${s[0].e.id}/${s[0].a.id}/${id}`)); salen.append(b);
    }
    const partes = [apps.length ? apl(apps.length) : '', lugares.length ? (lugares.length === 1 ? T('sitio_1') : T('sitio_n', { n: lugares.length })) : ''].filter(Boolean);
    const enNivel = nivel ? T('nada_nivel', { n: Tn(nivel) }) : '';
    aviso.replaceChildren(partes.length ? partes.join(T('y')) + enNivel + (apps.length > TOPE ? T('primeras', { n: TOPE }) : '.')
      : T('nada') + enNivel + T('nada_b'));
    if (nivel) { const todos = crea('button', { type: 'button', class: 'enlace' }, T('todos_niveles')); todos.addEventListener('click', async () => { await ponNivel(''); busca(); campo.focus(); }); aviso.append(' ', todos); }
  };
  const abreBuscador = () => { if (ocupado || document.querySelector('dialog[open]')) return; ocultaPista(); buscador.showModal(); campo.select(); busca(); };
  $('#buscar').addEventListener('click', abreBuscador);
  // Qué es el campus: los créditos y el camino de vuelta al repositorio en forma de lista
  const creditos = $('#creditos');
  $('#acerca').addEventListener('click', () => { if (!document.querySelector('dialog[open]')) { ocultaPista(); creditos.showModal(); } });
  $('#creditos .cerrar').addEventListener('click', () => creditos.close());
  creditos.addEventListener('click', (e) => { if (e.target === creditos) creditos.close(); });
  $('#buscador .cerrar').addEventListener('click', () => buscador.close());
  buscador.addEventListener('click', (e) => { if (e.target === buscador) buscador.close(); });
  campo.addEventListener('input', busca);
  // Con Intro se va al primer resultado; con la flecha abajo se pasa a la salen, y por ella se anda con las flechas
  buscador.addEventListener('keydown', (e) => {
    const filas = [...salen.children], k = filas.indexOf(document.activeElement);
    // En un campo de búsqueda con texto, Escape lo borraría en vez de cerrar: aquí cierra siempre
    if (e.key === 'Escape') { e.preventDefault(); buscador.close(); }
    else if (e.key === 'Enter' && e.target === campo) { e.preventDefault(); filas[0]?.click(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); (filas[k + 1] || filas[0])?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); (k > 0 ? filas[k - 1] : campo).focus(); }
  });
  addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, select, textarea')) return;
    e.preventDefault(); abreBuscador();
  });
  let trasMedir;
  addEventListener('resize', () => {
    clearTimeout(trasMedir);
    trasMedir = setTimeout(() => {
      if (plaza) { montaPlaza(); return; }
      // La plaza se vuelve a montar siempre: desde las calles se ve
      montaPlaza();
      if (dentro) { const k = ((cara % N) + N) % N; montaAula(dentro); mira(Math.min(k, N - 1), 'suelta'); }
      // Lo que se ve de las otras escenas depende del ancho: la calle se vuelve a montar
      else if (!edificio) { const cam = { ...calle.camara }; montaCalle(); Object.assign(calle.camara, cam); calle.pinta('suelta'); }
      else { corredor().mide(); corredor().pinta('suelta'); }
    }, 150);
  });

  // ───── El plano: el campus entero visto desde arriba (1.21.0), con quien mira y la demás gente, para ir a cualquier
  // sitio tocándolo. Sigue al poste de la plaza: al frente, la avenida de todo el campus; a la izquierda y a la derecha,
  // una calle de los niveles de cada lado, de la que sale la calle de cada nivel, con sus edificios en el mismo orden
  // que en el campus (el primero, a la izquierda de quien entra). Norte arriba: hacia donde se mira al entrar ─────
  const dlgPlano = $('#plano'), mapa = $('#plano .mapa'), marco = $('#plano .marco');
  const PB = 70, PG = 14, PW = 56, PH = 130, PS = PH / 1100; // edificio, hueco, ancho de calle, media plaza y escala de la plaza
  const edificiosDe = (n) => TODO.filter((e) => e.aulas.some((a) => a.paredes.some((p) => p.apps.some((id) => REC[id] && (!n || REC[id].niveles.includes(n))))));
  let sitiosPlano = {}, vistaPlano = { s: 1, x: 0, y: 0 }, limitesPlano = null;
  // Dónde va cada cosa: las calles (rectángulos), los edificios de cada una y la entrada
  const trazaPlano = () => {
    const calles = [], edifs = [], rotulos = [], filas = {};
    const fila = (n, x, y, dir, eje, lista) => {
      // Una calle que sale de (x, y) hacia «dir» (-1 o 1) por el eje «eje», con los edificios de «lista» a los dos lados
      const filas_ = Math.ceil(lista.length / 2), largo = 30 + filas_ * (PB + PG);
      filas[n] = { x, y, dir, eje, largo, lista };
      if (eje === 'y') calles.push({ x: x - PW / 2, y: dir < 0 ? y - largo : y, w: PW, h: largo, n });
      else calles.push({ x: dir < 0 ? x - largo : x, y: y - PW / 2, w: largo, h: PW, n });
      lista.forEach((e, i) => {
        // A la izquierda de quien anda por esa calle van los pares, como en el campus
        const k = Math.floor(i / 2), izq = i % 2 === 0, d = 30 + k * (PB + PG);
        let bx, by;
        if (eje === 'y') { const lado = (izq ? -1 : 1) * (dir < 0 ? 1 : -1); bx = lado < 0 ? x - PW / 2 - 8 - PB : x + PW / 2 + 8; by = dir < 0 ? y - d - PB : y + d; }
        else { const lado = (izq ? -1 : 1) * (dir < 0 ? -1 : 1); by = lado < 0 ? y - PW / 2 - 8 - PB : y + PW / 2 + 8; bx = dir < 0 ? x - d - PB : x + d; }
        edifs.push({ e, n, x: bx, y: by });
      });
      return largo;
    };
    // La avenida, al frente
    const lav = fila('', 0, -PH, -1, 'y', TODO);
    rotulos.push({ texto: T('todo'), n: '', x: 0, y: -PH - lav - 18, color: '#2f9e62' });
    // Las calles de los niveles, a cada lado, y de ellas, la de cada nivel, como se recorren andando (1.22.0): las bocacalles se
    // alternan a un lado y al otro, las pares a la izquierda de quien sale de la plaza (yendo al oeste, la izquierda queda abajo)
    const cruces = {};
    for (const lado of [-1, 1]) {
      const cual = lado < 0 ? 'oeste' : 'este', suyos = nivelesDe(cual);
      const X = (j) => lado * (PH + 210 + j * 140);
      const fin = Math.abs(X(suyos.length - 1)) + 80;
      calles.push({ x: lado < 0 ? -fin : PH, y: -PW / 2, w: fin - PH, h: PW, cruce: cual });
      rotulos.push({ texto: T('calle_niveles'), cruce: cual, x: lado * (fin + 90), y: 0 });
      cruces[cual] = { X, suyos };
      suyos.forEach((n, j) => {
        const izq = j % 2 === 0, arriba = lado < 0 ? !izq : izq, lista = edificiosDe(n), largo = fila(n, X(j), arriba ? -PW / 2 : PW / 2, arriba ? -1 : 1, 'y', lista);
        rotulos.push({ texto: T('calle_de', { n: Tn(n) }), n, x: X(j), y: arriba ? -PW / 2 - largo - 18 : PW / 2 + largo + 18, color: COLOR_NIVEL[n] });
      });
    }
    // La entrada: el camino, el arco y, a su derecha sobre el césped, el tablón
    const yArco = (PL.Za + PL.D) * PS, yLlega = (-ENTRADA_P.z + PL.D) * PS;
    calles.push({ x: -PW / 2, y: PH, w: PW, h: yLlega + 40 - PH });
    // La Biblioteca digital, al norte de la plaza y a la derecha de la avenida, pasado el primer edificio de esa calle
    const bib = { x: PW / 2 + 8 + PB + 16, y: -PH - 14 - PB, w: Math.round(PB * 1.3), h: PB };
    return { calles, edifs, rotulos, yArco, yLlega, cruces, filas, bib };
  };
  // Un punto de la calle de un nivel («» la avenida) a «z» de su principio, en el plano: cada par de edificios de la calle
  // (dos pasos) es una fila de edificios del plano
  const enCalle = (t, n, z) => {
    const f = t.filas[n];
    if (!f) return null;
    const d = Math.max(0, Math.min(f.largo, 30 + PB / 2 + (z - 640 - 220) / 880 * (PB + PG)));
    return f.eje === 'y' ? { x: f.x, y: f.y + f.dir * d } : { x: f.x + f.dir * d, y: f.y };
  };
  const dondeEn = (t, e, n) => t.edifs.find((b) => b.e.id === e && b.n === n) || t.edifs.find((b) => b.e.id === e && b.n === '');
  // Dónde está quien mira, en el plano
  const aquiEnPlano = (t) => {
    if (plaza) return { x: pcam.x * PS, y: (-pcam.z + PL.D) * PS };
    if (edificio?.bib) return { x: t.bib.x + t.bib.w / 2, y: t.bib.y + t.bib.h / 2 };
    // En la calle de los niveles, a lo largo de ella: delante de la bocacalle «j» se está a la altura de su calle
    if (cruce) { const { X } = t.cruces[cruce], j = (Math.max(0, calle.camara.z) - calle.zDe(0)) / calle.PASO; return { x: X(0) + (X(1) - X(0)) * j, y: 0 }; }
    // En una calle, donde se está de verdad, a lo largo de ella
    if (!edificio) return enCalle(t, nivel, calle.camara.z);
    const e = edificio, b = dondeEn(t, e.id, nivel);
    if (!b) return null;
    // En la calle, delante del edificio; dentro, sobre él
    return edificio ? { x: b.x + PB / 2, y: b.y + PB / 2 } : { x: b.x + PB / 2 + (b.x < 0 === b.x + PB < 0 ? 0 : 0), y: b.y + PB / 2, calle: true, b };
  };
  const pintaPlano = () => {
    const t = trazaPlano();
    const xs = [...t.calles.flatMap((c) => [c.x, c.x + c.w]), ...t.edifs.flatMap((b) => [b.x, b.x + PB]), t.bib.x + t.bib.w], ys = [...t.calles.flatMap((c) => [c.y, c.y + c.h]), ...t.edifs.flatMap((b) => [b.y, b.y + PB]), ...t.rotulos.map((r) => r.y)];
    const x0 = Math.min(...xs) - 80, x1 = Math.max(...xs) + 80, y0 = Math.min(...ys) - 60, y1 = Math.max(...ys) + 60;
    limitesPlano = { x0, y0, w: x1 - x0, h: y1 - y0 };
    const en = (el, x, y, w, h) => { el.style.cssText = `left:${Math.round(x - x0)}px;top:${Math.round(y - y0)}px;` + (w ? `width:${Math.round(w)}px;height:${Math.round(h)}px` : ''); return el; };
    const piezas = [];
    // Las calles: tocar una lleva a ella, al sitio tocado (1.29.0); el camino de la entrada lo cubre su botón
    for (const c of t.calles) {
      const va = c.n !== undefined || c.cruce;
      const el = en(crea(va ? 'button' : 'div', { class: 'p-calle', ...(va ? { type: 'button', tabIndex: -1, 'aria-hidden': 'true' } : {}) }), c.x, c.y, c.w, c.h);
      if (va) el.addEventListener('click', (ev) => { const p = enMapa(ev); irPlano(c.cruce ? 'cruce' : 'calle', c.cruce ? { lado: c.cruce, p } : { n: c.n, p }); });
      piezas.push(el);
    }
    // La plaza, con el poste en medio
    const plazaB = en(crea('button', { type: 'button', class: 'p-plaza', title: T('plaza') }, crea('span', {}, T('plaza'))), -PH, -PH, 2 * PH, 2 * PH);
    plazaB.addEventListener('click', () => irPlano('plaza'));
    piezas.push(plazaB, en(crea('i', { class: 'p-poste' }), -7, -PL.D * 0 - 7, 14, 14));
    // La entrada: se pulsa en todo su tramo, del arco a donde se llega, con el tablón del idioma y del día o la noche,
    // que es donde se cambian (un arco de pocos píxeles de alto costaba de acertar). El tablón, en su sitio, su ancho y
    // su giro: de cara a quien llega, con el extremo derecho más cerca de él
    const tx = PL.Bx * PS, tw = PL.Bw * PS, ty = (PL.Zs + PL.D) * PS, derecha = Math.max(PW / 2 + 70, tx + tw / 2 + 12);
    const entrada = en(crea('button', { type: 'button', class: 'p-entrada', title: `${T('entrada')}: ${T('idioma')} · ${T('tema')}` },
      crea('span', {}, crea('b', {}, T('entrada')), crea('small', {}, `${T('idioma')} · ${T('tema')}`))), -PW / 2 - 16, t.yArco - 12, derecha + PW / 2 + 16, t.yLlega + 34 - t.yArco);
    entrada.addEventListener('click', () => irPlano('entrada'));
    // El nombre, entre el tablón y donde se llega, para que el tablón no lo tape
    entrada.firstChild.style.top = Math.round((ty + 8 + t.yLlega) / 2 - (t.yArco - 12) - 16) + 'px';
    const tablon = en(crea('i', { class: 'p-tablon' }), tx - tw / 2, ty - 4, tw, 8);
    piezas.push(entrada, en(crea('i', { class: 'p-arco' }), -PW / 2 - 14, t.yArco - 6, PW + 28, 12), tablon);
    const bibB = en(crea('button', { type: 'button', class: 'p-edificio p-bib', title: BIB.nombre }, crea('span', {}, BIB.nombre)), t.bib.x, t.bib.y, t.bib.w, t.bib.h);
    bibB.style.setProperty('--color', BIB.color);
    bibB.addEventListener('click', () => irPlano('biblioteca'));
    piezas.push(bibB);
    for (const b of t.edifs) {
      const el = en(crea('button', { type: 'button', class: 'p-edificio', title: Tn(b.e.nombre) }, crea('span', {}, Tn(b.e.nombre))), b.x, b.y, PB, PB);
      el.style.setProperty('--color', b.e.color || '#9ca3af');
      el.addEventListener('click', () => irPlano('edificio', b));
      piezas.push(el);
    }
    for (const r of t.rotulos) {
      const el = en(crea(r.n === undefined && !r.cruce ? 'span' : 'button', { class: 'p-rotulo' + (r.pequeño ? ' pequeño' : '') }, r.texto), r.x, r.y);
      if (r.color) el.style.setProperty('--color', r.color);
      if (r.n !== undefined) { el.type = 'button'; el.addEventListener('click', () => irPlano('calle', { n: r.n })); }
      if (r.cruce) { el.type = 'button'; el.addEventListener('click', () => irPlano('cruce', { lado: r.cruce })); }
      piezas.push(el);
    }
    // La gente y quien mira
    const capa = crea('div', { class: 'p-gente' });
    piezas.push(capa);
    const aqui = aquiEnPlano(t);
    if (aqui) piezas.push(en(crea('div', { class: 'p-aqui' }, crea('i'), crea('span', {}, T('aqui'))), aqui.x, aqui.y));
    mapa.replaceChildren(...piezas);
    mapa.style.width = limitesPlano.w + 'px'; mapa.style.height = limitesPlano.h + 'px';
    sitiosPlano = { t, aqui };
    pintaGentePlano(capa);
  };
  // Las demás personas, como puntos de color en su sitio (gente.js las da: sitio, puerta y nivel de cada una, sin más)
  const pintaGentePlano = async (capa) => {
    const lista = await window.genteEnElCampus?.().catch?.(() => null) ?? null;
    if (!lista || !dlgPlano.open || !limitesPlano) return;
    const { t } = sitiosPlano, { x0, y0 } = limitesPlano;
    const punto = (x, y, k) => { const r = azar('gp' + k); const el = crea('i', { class: 'p-punto', title: T('alguien') }); el.style.cssText = `left:${Math.round(x - x0 + (r() - 0.5) * 26)}px;top:${Math.round(y - y0 + (r() - 0.5) * 26)}px;--color:hsl(${Math.round(r() * 360)} 70% 50%);--d:${(r() * 0.8).toFixed(2)}s`; return el; };
    capa.replaceChildren(...lista.map((o, k) => {
      const e = String(o.e || ''), n = NIVELES.find((x) => clave(x) === o.n) || '';
      if (e === 'plaza') return punto(Number(o.x || 0) * PS, (Number(o.z || 250) + PL.D) * PS, k);
      // En una calle, a la distancia de su puerta que dice el servidor
      if (e.startsWith('cruce-')) {
        const cr = t.cruces[e.slice(6)], j = cr ? Math.max(0, cr.suyos.findIndex((x) => clave(x) === o.a)) : 0;
        return cr ? punto(cr.X(j) + (cr.X(1) - cr.X(0)) * Number(o.z || 0) / pasoCruce(anchoCalle()), 0, k) : null;
      }
      const enLaCalle = e === 'calle' || e.startsWith('calle-');
      if (enLaCalle) {
        const i = edificiosDe(n).findIndex((x) => x.id === o.a), p = i >= 0 && enCalle(t, n, 640 + 440 * i + Number(o.z || 0));
        if (p) return punto(p.x, p.y, k);
      }
      // El edificio: en la calle, la puerta ante la que está; en un pasillo o un aula, el que va tras «p-» o «a-» y la calle
      // (desde la 1.29.0; su id puede llevar guiones)
      let resto = e.slice(2);
      if (o.n && resto.startsWith(o.n + '-')) resto = resto.slice(String(o.n).length + 1);
      const id = enLaCalle ? String(o.a || '') : (TODO.find((x) => resto === x.id || resto.startsWith(x.id + '-'))?.id || '');
      const b = dondeEn(t, id, n);
      return b ? punto(b.x + PB / 2, b.y + PB / 2, k) : null;
    }).filter(Boolean));
  };
  // El punto del plano que se ha tocado
  const enMapa = (ev) => { const r = mapa.getBoundingClientRect(); return { x: (ev.clientX - r.left) / vistaPlano.s + limitesPlano.x0, y: (ev.clientY - r.top) / vistaPlano.s + limitesPlano.y0 }; };
  // Mover y acercar el plano
  const ponVistaPlano = () => {
    const { s } = vistaPlano, W = marco.clientWidth, H = marco.clientHeight, { w, h } = limitesPlano;
    // Que no se pierda de vista: siempre queda dentro al menos la mitad de la pantalla
    vistaPlano.x = Math.min(W / 2, Math.max(W / 2 - w * s, vistaPlano.x)); vistaPlano.y = Math.min(H / 2, Math.max(H / 2 - h * s, vistaPlano.y));
    mapa.style.transform = `translate(${vistaPlano.x}px, ${vistaPlano.y}px) scale(${s})`;
    // Las personas y quien mira no encogen al alejarse: en el móvil, con el campus entero, se perdían (1.29.0)
    mapa.style.setProperty('--inv', Math.max(1, Math.min(2.4, 1 / s)).toFixed(3));
    dlgPlano.querySelector('.menos').disabled = s <= ajustePlano() + 0.001; dlgPlano.querySelector('.mas').disabled = s >= 2.5;
  };
  const ajustePlano = () => Math.min(marco.clientWidth / limitesPlano.w, marco.clientHeight / limitesPlano.h);
  const zoomPlano = (s, cx = marco.clientWidth / 2, cy = marco.clientHeight / 2) => {
    s = Math.max(ajustePlano(), Math.min(2.5, s));
    const k = s / vistaPlano.s; vistaPlano.x = cx - (cx - vistaPlano.x) * k; vistaPlano.y = cy - (cy - vistaPlano.y) * k; vistaPlano.s = s; ponVistaPlano();
  };
  const verTodoPlano = () => { const s = ajustePlano(); vistaPlano = { s, x: (marco.clientWidth - limitesPlano.w * s) / 2, y: (marco.clientHeight - limitesPlano.h * s) / 2 }; ponVistaPlano(); };
  const abrePlano = () => {
    if (ocupado) return;
    ocultaPista(); dlgPlano.showModal(); pintaPlano();
    // Se abre centrado en quien mira, a un tamaño en que se leen los nombres; con «Ver todo», el campus entero
    const { aqui } = sitiosPlano, s = Math.max(ajustePlano(), Math.min(1.1, marco.clientWidth / 420));
    vistaPlano = { s, x: marco.clientWidth / 2 - ((aqui?.x ?? 0) - limitesPlano.x0) * s, y: marco.clientHeight / 2 - ((aqui?.y ?? 0) - limitesPlano.y0) * s };
    ponVistaPlano();
  };
  // Ir a un sitio del plano: por su dirección, como el buscador
  const irPlano = async (que, b) => {
    if (arrastrePlano.movido) return;
    dlgPlano.close();
    if (que === 'plaza' || que === 'entrada') {
      if (!plaza) { history.pushState(null, '', location.pathname + conTraido('')); await vuelvePlaza(false, true); }
      Object.assign(pcam, que === 'plaza' ? INICIO_P : ENTRADA_P); acotaP(); pintaP('suelta'); antesFuera = fueraP(); ponTitulo();
      return;
    }
    const t = sitiosPlano.t;
    if (que === 'biblioteca') { history.pushState(null, '', location.pathname + conTraido('') + '#' + BIB.id); await segunDireccion(); return; }
    if (que === 'cruce') {
      history.pushState(null, '', location.pathname + conTraido('?calle=niveles-' + b.lado)); await segunDireccion();
      // Al sitio tocado: a lo largo de la calle de los niveles, la bocacalle «j» está en X(j)
      const cr = t?.cruces[b.lado];
      if (b.p && cr && cruce === b.lado) calle.anda(calle.zDe(0) + (b.p.x - cr.X(0)) / (cr.X(1) - cr.X(0)) * calle.PASO, 'suelta');
      return;
    }
    const q = '?nivel=' + (b.n ? clave(b.n) : 'todos');
    history.pushState(null, '', location.pathname + conTraido(q) + (que === 'edificio' ? '#' + b.e.id : ''));
    await segunDireccion();
    // Al sitio tocado de la calle, como lo sitúa «enCalle» al revés
    const f = t?.filas[b.n ?? ''];
    if (que === 'calle' && b.p && f && !edificio && !plaza && !cruce) {
      const d = f.eje === 'y' ? (b.p.y - f.y) * f.dir : (b.p.x - f.x) * f.dir;
      calle.anda(640 + 220 + (d - 30 - PB / 2) / (PB + PG) * 880, 'suelta');
    }
  };
  const arrastrePlano = { punteros: new Map(), movido: false };
  // Al arrastrar con el ratón no se selecciona ni se arrastra el texto de los rótulos
  marco.addEventListener('dragstart', (e) => e.preventDefault());
  marco.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') e.preventDefault(); // que el ratón no empiece a seleccionar; el clic llega igual
    arrastrePlano.punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (arrastrePlano.punteros.size === 1) { arrastrePlano.movido = false; arrastrePlano.inicio = { x: e.clientX, y: e.clientY }; }
  });
  marco.addEventListener('pointermove', (e) => {
    const p = arrastrePlano.punteros.get(e.pointerId);
    if (!p) return;
    const ps = [...arrastrePlano.punteros.values()];
    if (ps.length === 2) {
      // Pellizcar: acercar o alejar alrededor del punto medio de los dos dedos
      const [a, b] = ps, d0 = Math.hypot(a.x - b.x, a.y - b.y);
      p.x = e.clientX; p.y = e.clientY;
      const [c, d] = [...arrastrePlano.punteros.values()], d1 = Math.hypot(c.x - d.x, c.y - d.y), r = marco.getBoundingClientRect();
      if (d0 > 0) zoomPlano(vistaPlano.s * d1 / d0, (c.x + d.x) / 2 - r.left, (c.y + d.y) / 2 - r.top);
      arrastrePlano.movido = true;
      return;
    }
    if (!arrastrePlano.movido && Math.hypot(e.clientX - arrastrePlano.inicio.x, e.clientY - arrastrePlano.inicio.y) < 7) return;
    if (!arrastrePlano.movido) { arrastrePlano.movido = true; marco.setPointerCapture(e.pointerId); }
    vistaPlano.x += e.clientX - p.x; vistaPlano.y += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; ponVistaPlano();
  });
  const sueltaPlano = (e) => { arrastrePlano.punteros.delete(e.pointerId); if (!arrastrePlano.punteros.size) setTimeout(() => { arrastrePlano.movido = false; }, 0); };
  marco.addEventListener('pointerup', sueltaPlano); marco.addEventListener('pointercancel', sueltaPlano);
  marco.addEventListener('wheel', (e) => { e.preventDefault(); const r = marco.getBoundingClientRect(); zoomPlano(vistaPlano.s * Math.exp(-(e.deltaMode ? e.deltaY * 33 : e.deltaY) / 500), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  dlgPlano.querySelector('.mas').addEventListener('click', () => zoomPlano(vistaPlano.s * 1.5));
  dlgPlano.querySelector('.menos').addEventListener('click', () => zoomPlano(vistaPlano.s / 1.5));
  dlgPlano.querySelector('.ver-todo').addEventListener('click', verTodoPlano);
  dlgPlano.querySelector('.cerrar').addEventListener('click', () => dlgPlano.close());
  dlgPlano.addEventListener('click', (e) => { if (e.target === dlgPlano) dlgPlano.close(); });

  // ───── La gente: quién más anda ahora por el campus (gente.js, ADR 0005) ─────
  // A gente.js se le dice dónde está quien mira y en qué escena van las figuras de las demás personas: el suelo y la altura
  // de los ojos de cada escena y, de un corredor, delante de qué puertas se puede estar
  window.genteDelCampus?.({
    sitio: () => {
      if (plaza) return { tipo: 'plaza', id: 'plaza', mundo: mundoP, x: pcam.x, z: -pcam.z, giro: pcam.giro, suelo: PL.G, ojos: PL.E, P: PL.P, D: PL.D };
      // Cada calle es un sitio distinto, y también cada edificio y cada aula según la calle por la que se entró (1.29.0):
      // el edificio de una calle no es el de otra
      const nv = cruce ? '' : nivel ? clave(nivel) : 'todos';
      if (dentro) {
        const actual = ((cara % N) + N) % N;
        return { tipo: 'aula', id: `a-${nv}-${edificio.id}-${dentro.id}`, nivel: nv, mundo: mundoA, ancla: paredesAula[actual]?.apps?.[0] || '', suelo: medidaA.H / 2, ojos: medidaA.H / 2,
          alfa, vista: vistaA, R: apotema / Math.cos(Math.PI / N), paredDe: (app) => paredesAula.findIndex((p) => p.apps?.some((x) => String(x) === String(app))) };
      }
      const c = corredor();
      return { tipo: 'corredor', id: edificio ? `p-${nv}-${edificio.id}` : cruce ? 'cruce-' + cruce : 'calle-' + nv, nivel: nv, mundo: $('.mundo', c.seccion),
        anclas: edificio ? edificio.aulas.map((x) => x.id) : cruce ? nivelesDe(cruce).map(clave) : E.map((x) => x.id),
        z: c.camara.z, giro: c.camara.giro, zDe: c.zDe, paso: c.PASO, tope: c.tope(), suelo: c.medidas.Ch / 2, ojos: c.medidas.Ch / 2, ancho: c.medidas.Cw };
    },
  });

  // Se llega por fuera, delante del arco; tras cambiar de idioma, al mismo sitio en que se estaba
  let vuelta = null;
  try { vuelta = JSON.parse(sessionStorage.getItem('campus-sitio') || 'null'); sessionStorage.removeItem('campus-sitio'); } catch { /* nada */ }
  muestraEscena(plazaSec); montaPlaza();
  const aSitio = location.hash || pedida.get('nivel') || pedida.get('calle');
  if (!aSitio) { Object.assign(pcam, vuelta || ENTRADA_P); acotaP(); pintaP('suelta'); }
  antesFuera = fueraP(); ponTitulo(); guiaCorredor();
  // Las mismas elecciones, en la ventana de información, para cambiarlas desde cualquier sitio
  $('#opciones-idioma').replaceChildren(...window.TEXTOS.IDIOMAS.map((l) => { const b = crea('button', { type: 'button', lang: l }, window.TEXTOS.NOMBRE_IDIOMA[l]); b.setAttribute('aria-pressed', String(l === window.TEXTOS.idioma)); b.addEventListener('click', () => eligeIdioma(l)); return b; }));
  $('#opciones-tema').replaceChildren(...['dia', 'noche'].map((t) => { const b = crea('button', { type: 'button' }, T(t)); b.dataset.tema = t; b.addEventListener('click', () => window.TEXTOS.eligeTema(t)); return b; }));
  window.TEXTOS.ponTema();
  // A la calle o a la lista, al mismo sitio y con lo mismo: el edificio, el aula, la búsqueda, los filtros o la lista
  const deVuelta = (lista) => {
    const p = new URLSearchParams(traido), [ide, ida] = location.hash.slice(1).split('/'), e = E.find((x) => x.id === ide && ide !== 'novedades');
    if (nivel && !p.get('fv')) p.set('fv', nivel);
    let h = e ? '#' + ide + (ida ? '/' + ida : '') : ide === 'novedades' ? '#todo' : '';
    if (lista) { if (nivel && !SOLO) p.set('solo', Object.keys(REC).filter((id) => REC[id].niveles.includes(nivel)).sort().reverse().map((id) => BigInt(id).toString(36)).join('.')); if (h === '#todo') h = ''; }
    else { if (p.get('de') && !h) h = '#' + p.get('de'); for (const k of ['de', 't', 'solo']) p.delete(k); if (h) p.delete('b'); }
    const s = p.toString(); return (lista ? '../' : '../calle/') + (s ? '?' + s : lista && !h ? '?vista=catalogo' : '') + h;
  };
  for (const [a, lista] of [[$('#acalle'), false], [$('#alista'), true]]) for (const ev of ['pointerdown', 'focus', 'click']) a.addEventListener(ev, () => { a.href = deVuelta(lista); });
  if (SOLO) {
    const b = $('#solo'), que = [traido.get('b') && `«${traido.get('b')}»`, traido.get('t'), ...['fv', 'fp', 'fs', 'fi'].flatMap((k) => (traido.get(k) || '').split('|')).filter(Boolean).map((v) => (k => (k === 'sem_' + v ? Tn(v) : k))(T('sem_' + v)))].filter(Boolean).join(' · ');
    $('span', b).textContent = `${que} (${Object.keys(REC).length})`; b.title = `${que}. ${T('ver_todo')}`; b.setAttribute('aria-label', b.title); b.hidden = false;
    b.addEventListener('click', () => { const q = new URLSearchParams(location.search); for (const k of TRAIDO) q.delete(k); const s = q.toString(); location.href = location.pathname + (s ? '?' + s : '') + location.hash; if (!s) location.reload(); });
  }
  if (aSitio) segunDireccion();
  else if (!vuelta) diPista('entrada', T(PL.alLado ? (tactil ? 'pista_entrada_t' : 'pista_entrada_r') : 'pista_entrada_lado_t'));
})();

// Instalable y sin conexión (ADR 0006): la copia la lleva sw.js. En la primera visita le decimos lo que ya se ha cargado,
// porque llegó antes que ella, para que la próxima vez se pueda abrir sin red
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const copia = () => navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then((r) => {
    r.active?.postMessage({ guarda: [location.href, ...[...document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')].map((l) => l.href),
      ...performance.getEntriesByType('resource').map((x) => x.name)] });
  }).catch(() => { /* sin copia: el campus funciona igual con conexión */ });
  if (document.readyState === 'complete') copia(); else addEventListener('load', copia);
}
