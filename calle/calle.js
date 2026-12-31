// SPDX-License-Identifier: AGPL-3.0-or-later
// La calle del campus (ADR 0008): los recursos del repositorio en un edificio por tema, con buscador, filtros y una lista
// para llevárselos a clase. Los datos son los mismos que leen la lista y el campus en 3D, y los escribe el bot.
const {esc:ESC,edi:EDI,cosas:COSAS}=DIBUJOS,{N}=TEXTOS,$=s=>document.querySelector(s),CAMPUS='../campus/';
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),lim=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const limpio=s=>String(s??'').replace(/\s+/g,' ').trim(),varios=v=>(Array.isArray(v)?v:String(v??'').split(',')).map(limpio).filter(Boolean);
// Los nombres cortos de niveles y tipos, los mismos que usa el campus en 3D, que son los que están traducidos
const NIVEL={'Formación para Adultos / Autoaprendizaje':'Personas adultas','Formación del profesorado':'Profesorado','Formación Profesional':'FP'};
const TIPO={'Herramienta de creación':'Herramienta','Juego / Gamificación':'Juego','Simulador / Laboratorio virtual':'Simulador','Cuestionario / Test / Evaluación':'Cuestionario','Visualización de datos / Mapa interactivo':'Visualización','Tutorial / Guía paso a paso':'Guía','Asistente / Tutor con IA':'Asistente con IA','Colección / Repositorio / Biblioteca':'Colección','Presentación / Infografía interactiva':'Presentación'};
const corto=t=>{for(const s of [': ',' - ',' – ',' — ',' · ',' | ',' (','. ']){const k=t.indexOf(s);if(k>=4){t=t.slice(0,k);break}}return t.length<=46?t:t.slice(0,44).replace(/\s+\S*$/,'')+'…'};
const TODO={id:'todo',get n(){return T('todos')},get f(){return T('todos_que')},c:'#33415f'};
let apps=[],temas=[],A=new Map,AU=new Map;
// Los autores, por su dirección (#autor/<nombre>), que no distingue mayúsculas ni tildes. Un recurso de varios está en la página de cada uno
const slug=s=>lim(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// Quien firma de varias formas tiene una sola página, con el primer nombre. En las fichas sigue saliendo como firmó cada una
const UNE=new Map([['Antonio González García','Antonio González'],['Magda Diaz','Ing.Magda Diaz','Magda Diaz-G','Magda Y. Diaz G','Generador de Prompts para tu Chatbot Educativo con Poe'],['Felip Sarroca','Felip Sarroca i Gil']].flatMap(([n,...l])=>l.map(x=>[slug(x),n])));
const autor=id=>AU.get(UNE.has(id)?slug(UNE.get(id)):id);
function firmas(){AU=new Map;for(const a of apps){a.as=[...new Map(a.a.split(/\s*,\s*/).filter(slug).map(n=>[slug(UNE.get(slug(n))||n),n]))];for(const [id,n] of a.as){const u=AU.get(id)||{id,n:UNE.get(slug(n))||n,l:[]};u.l.push(a);AU.set(id,u)}}}
const firma=a=>a.as.length?`<span class="autor">${a.as.map(([id,n])=>`<a href="#autor/${id}" title="${T('autor_que')}">${h(n)}</a>`).join(', ')}</span>`:`<span class="autor">${h(a.a)}</span>`;
// Las carpetas que llevan los paseantes: van saliendo todos los autores, al azar y sin que pese más quien tiene más recursos, y no
// se repite ninguno hasta que han salido los demás. Los que ya han salido se apuntan en el navegador, para seguir en la próxima visita
const carpeta=(puestas=[],sinCarro,dichas=[])=>{const vale=u=>u.l.filter(a=>pasa(a)).length,l=[...AU.values()].filter(vale);if(!l.length)return;let ya=[];try{ya=JSON.parse(localStorage.calleAutores||'[]')}catch{}if(!Array.isArray(ya))ya=[];
 let faltan=l.filter(u=>!ya.includes(u.id));if(!faltan.length){const v=new Set(l.map(u=>u.id));ya=ya.filter(id=>!v.has(id)).concat(ya.filter(id=>v.has(id)).slice(-Math.min(10,l.length>>1)||ya.length));faltan=l.filter(u=>!ya.includes(u.id))}
 // Por la escalinata, en la bici o con el crío no va nadie con carrito: ese autor espera a otro paseante
 if(sinCarro){const cabe=u=>FIGURAS.carga(vale(u))<3,f=faltan.filter(cabe),r=f.length?f:l.filter(cabe);if(r.length)faltan=r}
 // Si se puede, uno con una chaqueta que no lleve ya nadie de los que se ven
 const otra=faltan.filter(u=>!puestas.includes(FIGURAS.ropa(u.id).ropa));if(otra.length)faltan=otra;
 const u=faltan[Math.floor(Math.random()*faltan.length)];try{localStorage.calleAutores=JSON.stringify([...ya.filter(x=>x!==u.id),u.id])}catch{}const n=vale(u);
 // Lo que dice el paseante, que habla del autor y no es él: una de siete frases, la que menos estén diciendo los que se ven. Se
 // declina en catalán («de» o «d’» ante vocal) y en euskera, donde va pegado al nombre: «-rekin» tras vocal o erre, «-ekin» si no
 const veces=i=>dichas.filter(x=>x===i).length,todas=[0,1,2,3,4,5,6],menos=Math.min(...todas.map(veces)),libres=todas.filter(i=>veces(i)===menos),f=libres[Math.floor(Math.random()*libres.length)];
 return {id:u.id,k:n,h:'#autor/'+u.id,n:u.n,f,d:dice(f,u.n).split('{a}'),c:T(n===1?'dice_1':'dice_n',{n})}};
const dice=(f,n)=>{const l=lim(n).trim(),v=/[aeiouy]$/.test(l),r=/r$/.test(l);return T('dice'+f,{a:'{a}',de:/^[aeiouh]/.test(l)?'d’':'de ',r:v||r?'r':'',k:v?'k':r?'rek':'ek'})};
// Junta los recursos con su sitio. Lo que el bot aún no ha colocado sale igualmente en «Todos los recursos» y al buscar
function junta(datos,clas){const nombres=clas.nombres||{},sin=clas.sin_captura||{};
 apps=(datos.recursos||[]).map(r=>{const k=String(r.fecha||'').replace(/\D/g,''),t=limpio(r.titulo);return {k,n:nombres[k]||corto(t),t,a:limpio(r.autor),u:limpio(r.url),d:limpio(r.descripcion),v:varios(r.niveles).map(v=>NIVEL[v]||v),p:varios(r.tipo).map(v=>TIPO[v]||v),i:varios(r.idiomas),l:limpio(r.licencia),s:(limpio(r.semaforo)||'PENDIENTE').split('/').map(limpio),m:limpio(r.motivo_semaforo),q:[r.palabras_clave,r.areas,r.tipo,r.niveles].flat().join(' '),x:!(k in sin)}}).filter(a=>a.k&&/^https?:\/\//i.test(a.u));
 A=new Map(apps.map(a=>[a.k,a]));firmas();
 temas=(clas.edificios||[]).map(e=>({id:e.id,z:e.zona,c:e.color,n0:e.nombre,f0:e.frase||'',get n(){return N(this.n0)},get f(){return N(this.f0)},a:(e.aulas||[]).map(u=>({id:u.id,n0:u.nombre,get n(){return N(this.n0)},k:[...new Set((u.paredes||[]).flatMap(p=>p.apps||[]))].filter(k=>A.has(k))}))}));
 for(const t of temas){t.ks=new Set(t.a.flatMap(u=>u.k));for(const u of t.a)for(const k of u.k){const a=A.get(k);if(!a.te){a.te=t;a.ap=u}else if(a.te!==t&&!a.o)a.o=[t,u]}}
 for(const a of apps)if(!a.te){a.te=TODO;a.ap={id:'',get n(){return T('novedades')}};a.x=false}}
const indexa=()=>{for(const a of apps){a.b1=lim(a.n+' '+a.t);a.b=lim([a.n,a.t,a.a,a.d,a.q,a.i,a.v.map(N),a.p.map(N),a.te.n,a.te.n0,a.ap.n,a.ap.n0].flat().join(' '))}};
const lum=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const mix=(c,o,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-f)+parseInt(o.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
const rotulo=c=>{if((lum(c)+.05)/.066>=5.5)return c;while(1.05/(lum(c)+.05)<4.6)c=mix(c,'#1d2b4a',.08);return c};
const est=o=>{const c=rotulo(o);return `--c:${c};--c2:${mix(c,'#1d2b4a',.45)};--pared:${mix(c,'#fffaf0',.62)};--sobre:${1.05/(lum(c)+.05)>=4.5?'#fff':'#16223f'}`};
const dib=id=>`<svg viewBox="0 0 320 180" aria-hidden="true">${ESC[id]||ESC.todo}</svg>`;
const F={v:new Set,p:new Set,s:new Set,i:new Set},SEM={VERDE:'#2f9e55',AMARILLO:'#f0b429',ROJO:'#d8483e','SIN EVALUAR':'#8d99ad',PENDIENTE:'#8d99ad'};
const nomF=(f,v)=>f==='s'?T(v):f==='i'?v:N(v);
const val=(a,f)=>[a[f]].flat(),pasa=(a,sin)=>Object.keys(F).every(f=>f===sin||!F[f].size||val(a,f).some(x=>F[f].has(x)));
let mia={t:'',k:[]};const recupera=()=>{try{const g=JSON.parse(localStorage.calleLista||'null');if(g&&Array.isArray(g.k))mia={t:String(g.t||''),k:g.k.filter(k=>A.has(k))}}catch{}};
const guarda=()=>{try{localStorage.calleLista=JSON.stringify(mia)}catch{}$('#nl').hidden=!mia.k.length;$('#nl').textContent=mia.k.length;Cuerda.mochila(mia.k.length)},en=k=>mia.k.includes(k);
const sem=(a,pre='')=>a.s.map(s=>`<span class="sem" style="--s:${SEM[s]||SEM.PENDIENTE}" title="${T('privacidad')}: ${h(T('q_'+(SEM[s]&&s!=='PENDIENTE'?s:'SIN EVALUAR')))}">${pre}${h(pre?T(s).toLowerCase():T(s))}</span>`).join(' '),semT=a=>sem(a,T('privacidad')+': ');
const cap=a=>`<div class="cap">${a.x?`<img loading="lazy" alt="" src="${CAMPUS}capturas/${a.k}.webp" data-t="${a.te.id}">`:dib(a.te.id)}</div>`;
const IC={mas:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',si:'<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>',comp:'<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.600 13.500 6.800 4M15.400 6.500l-6.800 4"/></svg>',abre:'<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',copia:'<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V5a1 1 0 0 1 1-1h10v1"/></svg>',envia:'<svg viewBox="0 0 24 24"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/></svg>',mochi:'<svg viewBox="0 0 24 24"><path d="M9 7V5a3 3 0 0 1 6 0v2M5 13a7 6 0 0 1 14 0v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM12 11v6M9 14h6"/></svg>'};
const fav=a=>`<button class="fav" data-fav="${a.k}" aria-pressed="${en(a.k)}" title="${T(en(a.k)?'quitar':'poner')}" aria-label="${T(en(a.k)?'quitar':'poner')}: ${h(a.n)}">${en(a.k)?IC.si:IC.mas}</button>`;
// Donde se mezclan edificios, la ficha lleva el rótulo del suyo, con su color y su dibujo; si está en dos, a la derecha, el dibujo del otro
const banda=a=>{const s=a.te===TODO,o=a.o;return `<div class="banda"><a href="#${s?'novedades':a.te.id+'/'+a.ap.id}">${dib(a.te.id)}<span>${h(s?a.ap.n:a.te.n)}</span></a>${o?`<a class="otro" href="#${o[0].id}/${o[1].id}" title="${T('tambien')}: ${h(o[0].n+' › '+o[1].n)}" aria-label="${T('tambien')}: ${h(o[0].n+' › '+o[1].n)}">${dib(o[0].id)}</a>`:''}</div>`};
const tarj=(a,donde)=>`<article class="app${donde?' mez':''}" style="${est(a.te.c)}">${cap(a)}${donde?banda(a):''}<div class="txt">${donde&&a.te!==TODO?`<span class="aula">${h(a.ap.n)}</span>`:''}<h3><a href="#${a.te.id}/${a.ap.id}/${a.k}" data-ficha="${a.k}">${h(a.n)}</a></h3>${firma(a)}<p class="desc">${h(a.d)}</p><div class="pie">${semT(a)}<span class="dos">${com(a)}${fav(a)}</span></div></div></article>`;
const com=a=>`<button class="fav com" data-comp="${a.k}" title="${T('compartir')}" aria-label="${T('compartir')}: ${h(a.n)}">${IC.comp}</button>`;
const luz=(o)=>`--p:${o.p};--t:${o.t};${o.w?`--a:${o.w};`:''}`;
const edif=(t,n,cl='')=>{const o=EDI[t.id]||EDI.organizar;return `<a class="ed ${cl}${n?'':' cero'}" href="#${t.id}" style="${est(t.c)};${luz(o)}" title="${h(t.f)}">${o.a}<div class="cuerpo"><div class="escena" style="border-radius:${o.f}">${o.e?`<svg viewBox="0 ${-o.e} 320 ${180+o.e}" aria-hidden="true">${o.x}${ESC[t.id]||ESC.todo}</svg>`:dib(t.id)}</div></div><div class="rot"><span>${h(t.n)}</span><b>${n}</b></div></a>`};
// Las novedades: lo llegado en los últimos 30 días o, si ha sido poco, lo último. En el tablón, una hoja por autor, para que no lo llene uno solo
const novedades=()=>{const l=apps.filter(a=>pasa(a)).sort((a,b)=>b.k.localeCompare(a.k)),d=new Date(Date.now()-30*864e5).toISOString().replace(/\D/g,''),n=l.filter(a=>a.k>=d);return n.length<9?l.slice(0,9):n};
const tablon=()=>{const l=novedades(),v=new Set,u=l.filter(a=>!v.has(a.a)&&v.add(a.a)),s=[...u,...l.filter(a=>!u.includes(a))].slice(0,3);
 return `<div class="tablon"><a class="tejadillo" href="#novedades" title="${T('novedades_que')}"><span>${T('novedades')}</span></a><div class="corcho"><a class="todas" href="#novedades" tabindex="-1" aria-hidden="true"></a>${s.map(a=>`<a class="hoja-n" href="#${a.te.id}/${a.ap.id}/${a.k}" data-ficha="${a.k}" title="${h(a.t)}" style="${est(a.te.c)}">${cap(a)}<b>${h(a.n)}</b></a>`).join('')}</div><div class="patas"></div></div>`};
// El cartel de la entrada, en el césped. De la línea hacia arriba, el nombre, que lleva al grupo; hacia abajo, cuántos recursos hay en total, sin filtros
const total=()=>`<div class="total"><div class="muro"><a class="nombre" href="https://t.me/vceduca" target="_blank" rel="noopener" title="${T('al_grupo')}"><img src="../campus/escudo.webp" alt=""><span><strong>${T('cartel')}</strong><small>${T('comunidad')}</small></span></a><a class="cuenta" href="#todo" title="${T('todos')}"><span><b>${apps.length}</b> ${T('rec_edu')}</span></a></div><svg viewBox="0 0 200 22" aria-hidden="true"><path d="M2 22Q4 10 14 12Q20 4 30 10Q40 3 50 10Q60 4 70 10Q82 3 92 10Q102 4 112 10Q122 3 132 10Q144 4 154 10Q164 3 174 10Q184 4 190 12Q198 12 198 22z" fill="var(--mata)"/>${[[12,14,0],[24,10,1],[37,13,2],[49,9,0],[61,14,1],[74,9,2],[88,13,0],[101,10,1],[114,14,2],[127,9,0],[140,13,1],[152,10,2],[165,14,0],[177,10,1],[189,14,2]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="3.200" fill="${['#f2708a','#ffd45c','#fff'][c]}"/><circle cx="${x}" cy="${y}" r="1.100" fill="${['#ffd45c','#c9742b','#ffc02e'][c]}"/>`).join('')}</svg></div>`;
// La escalinata: peldaños y un murete a cada lado, de la calle de arriba a la de abajo; pasa por detrás de los edificios
const ESCALERA=(()=>{const H=240,m=y=>40-y*.09,r=(y,h,c)=>`<path d="M${m(y)} ${y}H${150-m(y)}L${150-m(y+h)} ${y+h}H${m(y+h)}z" fill="var(--${c})"/>`;let s='';
 for(let y=0;y<H;y+=5)s+=r(y,5,'esc2')+r(y,2.2,'esc1');
 const mu=(a,b)=>`<path d="M${a} -3H${a+b*5}L${a+b*5-b*H*.09} ${H}H${a-b*H*.09}z" fill="var(--esc3)"/><path d="M${a-b*1} -4h${b*7}v4h${b*-7}z" fill="var(--esc1)"/>`;
 return `<svg class="escalera" viewBox="0 -4 150 ${H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}${mu(35,1)}${mu(115,-1)}</svg>`})();
// Los idiomas, en la fila de arriba del panel de información
const lenguas=()=>`<div class="lenguas" role="group" aria-label="${T('idioma')}">${TEXTOS.IDIOMAS.map(l=>`<button data-l="${l}" lang="${l}"${l===TEXTOS.idioma?' aria-current="true"':''}>${TEXTOS.NOMBRE_IDIOMA[l]}</button>`).join('')}</div>`;
// Lo que antes decía el pie, en objetos del prado: un mirador, con el atril que lleva a la lista y la maqueta que lleva al
// 3D, y el panel, donde se elige el idioma y se cuenta quién lo
// hace, qué pasa con los datos, la versión y las licencias. En la portada están en la escena; en lo demás y en el móvil, al pie
const VER=new URL(document.currentScript.src).searchParams.get('v')||'';
const INFO={autor:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.500-7 8-7s8 2 8 7"/>',priv:'<path d="M12 3 4.500 6v5.500c0 4.500 3 8 7.500 9.500 4.500-1.500 7.500-5 7.500-9.500V6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',ver:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.500l3.500 2"/>',lic:'<path d="M6 3h9l4 4v14H6z"/><path d="M9.500 11h6M9.500 15h6"/>'};
const objetos=()=>`<div class="obj balcon" role="group" aria-label="${T('vistas')}"><p class="dice" aria-hidden="true">${T('vistas')}</p>${COSAS.tarima}<a class="atril" href="../?vista=catalogo" title="${T('en_lista')}" aria-label="${T('en_lista')}">${COSAS.atril}<b aria-hidden="true">${T('catalogo')}</b></a><a class="mirador" href="../campus/" title="${T('en_3d')}" aria-label="${T('en_3d')}">${COSAS.mirador}<b aria-hidden="true">3D</b></a></div><div class="obj panel" role="group" aria-label="${T('inf')}">${lenguas()}<div class="datos"><i aria-hidden="true">i</i>${Object.keys(INFO).map(k=>`<button data-info="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${INFO[k]}</svg><span>${T('inf_'+k)}${k==='ver'?' '+VER:''}</span></button>`).join('')}</div></div>`;
function informa(k){const d=$('#comp');d.innerHTML=`<div class="fc"><h2>${T('inf')}</h2><button data-cc title="${T('cerrar')}" aria-label="${T('cerrar')}">✕</button></div><div class="inf">${Object.keys(INFO).map(i=>`<section${i===k?' class="es"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${INFO[i]}</svg><div><h3>${T('inf_'+i)}${i==='ver'?' '+VER:''}</h3>${T('inf_'+i+'_t')}</div></section>`).join('')}</div>`;d.showModal();d.querySelector('.es').scrollIntoView({block:'start'})}
const hueco=()=>`<div class="hueco" aria-hidden="true">${COSAS.farola}</div>`;
const pon=(q,st)=>`<div class="cosa" style="${st}">${COSAS[q]}</div>`;
// En el móvil y la tableta, los edificios que quedan solos en la última fila van centrados
function portada(){const n=t=>apps.filter(a=>(t===TODO||t.ks.has(a.k))&&pasa(a)).length,arr=temas.filter(t=>t.z!=='Materias'),aba=temas.filter(t=>t.z==='Materias'),b1=aba.slice(0,3),b2=aba.slice(3),Z1=T('calle_1'),Z2=T('calle_2'),e=(t,c)=>edif(t,n(t),c),N=aba.length,cola=t=>[N%2&&t===aba[N-1]&&'solo',N%4===3&&aba.indexOf(t)>N-4&&'tres'].filter(Boolean).join(' ');
 return `<div class="campus"><div class="cielo" aria-hidden="true"><div class="estrellas"></div>${[[6,16,190,-20],[30,5,130,-95],[55,20,160,-60],[78,8,210,-130]].map(([l,t,w,d])=>`<div class="nube" style="top:${t}%;width:${w}px;animation-delay:${d}s;left:${l}%">${COSAS.nube}</div>`).join('')}${COSAS.colinas}</div>
 <section class="calle c1"><h2 class="letrero">${Z1}</h2>${pon('arbol2','left:.6%;bottom:calc(var(--w)*.17);--h:.95')}${pon('arbol1','right:.4%;bottom:calc(var(--w)*.17);--h:.85')}<div class="fila">${arr.map(t=>e(t)).join('')}${tablon()}</div>${COSAS.camino}</section>
 <section class="calle c2"><div class="ladera"></div>
 ${pon('arbol2','right:.6%;top:3%;--h:.66')}
 ${total()}<h2 class="letrero">${Z2}</h2><div class="fila">${b1.map((t,i)=>(i===1?hueco():'')+e(t)).join('')}<div class="paso">${ESCALERA}</div>${b2.map((t,i)=>(i===b2.length-1?hueco():'')+e(t,cola(t))).join('')}${objetos()}</div>${COSAS.camino}</section></div>`}
const VOL=()=>`<a class="volver" href="#" title="${T('volver')}" aria-label="${T('volver')}">${COSAS.mini}<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></a>`;
function sala(t,barra,cuerpo,frase){return `<div class="tema" style="${est(t.c)}"><div class="franja"><div><h1>${h(t.n)}</h1><p>${h(frase??t.f)}</p></div><div class="dib" data-e="${t.id}">${dib(t.id)}</div></div><nav class="barra">${VOL()}${barra}${t.sinC?'':`<span class="fin">${temas.includes(t)?`<a class="tri" href="${CAMPUS}#${t.id}" title="${T('edificio_3d')}" aria-label="${T('edificio_3d')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500 20.500 7v10L12 21.500 3.500 17V7zM3.500 7 12 11.500 20.500 7M12 11.500v10"/></svg></a>`:''}<button class="bc" data-comp="vista" title="${T('compartir_pag')}" aria-label="${T('compartir_pag')}">${IC.comp}</button></span>`}</nav>${cuerpo}</div>`}
const lista=l=>l.length?`<section class="ap"><div class="rej">${l.map(a=>tarj(a,1)).join('')}</div></section>`:`<p class="nada">${T('nada')}</p>`;
const c36=k=>BigInt(k).toString(36),d36=s=>{let n=0n;for(const c of s.toLowerCase()){const v=parseInt(c,36);if(Number.isNaN(v))return'';n=n*36n+BigInt(v)}return String(n)};
const raiz=()=>location.origin+location.pathname,enlaceLista=l=>raiz()+'#lista/'+encodeURIComponent(l.t||'').replace(/%20/g,'_')+'/'+l.k.map(c36).join('.');
let ajena=null;
function verLista(){const [,t,ks]=location.hash.slice(1).split('/');ajena=null;
 if(ks){let tt='';try{tt=decodeURIComponent((t||'').replace(/_/g,' '))}catch{}ajena={t:tt.slice(0,90),k:[...new Set(ks.split('.').map(d36))].filter(k=>A.has(k))}}
 const l=ajena||mia,n=l.k.length,it=l.k.map((k,i)=>{const a=A.get(k);return `<li style="${est(a.te.c)}">${cap(a)}<div class="txt"><h3><a href="#" data-ficha="${k}">${h(a.n)}</a></h3>${firma(a)}<p class="desc">${h(a.d)}</p><span class="url">${h(a.u)}</span></div><div class="qrp" aria-hidden="true">${qr(a.u,2)}</div>${ajena?'':`<div class="ord"><button data-mv="${i},-1"${i?'':' disabled'} title="${T('subir')}" aria-label="${T('subir')}: ${h(a.n)}"><svg viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg></button><button data-mv="${i},1"${i<n-1?'':' disabled'} title="${T('bajar')}" aria-label="${T('bajar')}: ${h(a.n)}"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button><button data-fav="${k}" title="${T('quitar')}" aria-label="${T('quitar')}: ${h(a.n)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`}</li>`}).join('');
 const cab=ajena?`<h2 class="tl">${h(l.t||T('compartida'))}</h2>`:n?`<input id="tl" maxlength="90" value="${h(l.t)}" placeholder="${T('nombre_ph')}" aria-label="${T('nombre_que')}">`:'';
 const bot=n?`<button class="p" data-comp="lista" title="${T('compartir')}" aria-label="${T('compartir')}">${IC.comp}</button><button data-imp title="${T('imprimir')}" aria-label="${T('imprimir')}"><svg viewBox="0 0 24 24"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg></button>${ajena?`<button data-coge title="${T('coger')}" aria-label="${T('coger')}">${IC.mochi}</button>`:`<button data-vacia title="${T('vaciar')}" aria-label="${T('vaciar')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/></svg></button>`}`:'';
 return sala({id:'todo',n:T(ajena?'compartida':'mi_lista'),c:'#2f5d8a',sinC:1},'',`<section class="ap lis"><div class="lc">${cab}<div class="lb">${bot}</div></div>${n?`<ol>${it}</ol>`:`<p class="nada">${T('lista_vacia')}</p>`}</section>`,ajena?T(n===1?'compartida_1':'compartida_n',{n}):T('lista_que'))}
function qr(t,m=4){try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:4*m,scalable:true})}catch{return ''}}
let aT;function avisa(t){const a=$('#aviso');a.textContent=t;a.classList.add('ve');clearTimeout(aT);aT=setTimeout(()=>a.classList.remove('ve'),3200)}
function comparte(tit,url){const d=$('#comp'),q=url.length<1200?qr(url):'';d.innerHTML=`<div class="fc"><h2>${h(tit)}</h2><button data-cc aria-label="${T('cerrar')}">✕</button></div><div class="cm">${q||`<p>${T('sin_qr')}</p>`}<input readonly value="${h(url)}" aria-label="${T('enlace')}"></div><div class="fb"><button class="p" data-copia="${h(url)}" title="${T('copiar')}" aria-label="${T('copiar')}">${IC.copia}</button>${navigator.share?`<button data-envia="${h(url)}" data-t="${h(tit)}" title="${T('enviar')}" aria-label="${T('enviar')}">${IC.envia}</button>`:''}<span role="status"></span></div>`;d.showModal()}
const cuantos=n=>n===1?T('rec_1'):T('rec_n',{n});
function busca(q){const fr=[...q.matchAll(/"([^"]+)"/g)].map(m=>lim(m[1])),ps=[...fr,...lim(q.replace(/"[^"]*"?/g,' ')).split(/\s+/).filter(Boolean)];
 return apps.filter(a=>pasa(a)&&ps.every(p=>a.b.includes(p))).map(a=>[ps.filter(p=>a.b1.includes(p)).length,a]).sort((x,y)=>y[0]-x[0]).map(x=>x[1])}
let vista='';
// ── Dónde se está, igual en las tres vistas (ADR 0009) ── El sitio va tras «#»; la búsqueda (b) y los filtros (fv, fp, fs, fi), en la consulta
const consulta=()=>{const p=new URLSearchParams,q=$('#q').value.trim();if(q)p.set('b',q);for(const f in F)if(F[f].size)p.set('f'+f,[...F[f]].join('|'));return p};
const conQ=(p,hs)=>{const s=p.toString();return location.pathname+(s?'?'+s:'')+hs};
function leeURL(){const p=new URLSearchParams(location.search);$('#q').value=p.get('b')||'';for(const f in F){F[f].clear();for(let v of (p.get('f'+f)||'').split('|').filter(Boolean)){v=f==='v'?NIVEL[v]||v:f==='p'?TIPO[v]||v:f==='s'?v.replace('_',' '):v;if(apps.some(a=>val(a,f).includes(v)))F[f].add(v)}}}
// Los enlaces a la lista y al 3D llevan a lo mismo que se ve aquí. «solo»: los recursos a los que se reduce, si se ha buscado, filtrado o es una lista
const deAutor=u=>u.l.filter(a=>pasa(a)).sort((a,b)=>b.k.localeCompare(a.k));
function enlaces(){const p=consulta(),[id]=ruta(),t=temas.find(x=>x.id===id),q=p.get('b'),l=!q&&id==='lista'?(ajena||mia):null;
 const nv=!q&&id==='novedades',au=!q&&id==='autor'?autor(ruta()[1]):null,ks=q?busca(q).map(a=>a.k):l?l.k:au?deAutor(au).map(a=>a.k):nv?novedades().map(a=>a.k):[...p].length?[...apps].sort((a,b)=>b.k.localeCompare(a.k)).filter(a=>pasa(a)).map(a=>a.k):null;
 if(l){p.set('de',location.hash.slice(1));p.set('t',l.t||T(ajena?'compartida':'mi_lista'))}if(nv){p.set('de','novedades');p.set('t',T('novedades'))}if(au){p.set('de','autor/'+au.id);p.set('t',au.n)}if(ks&&ks.length)p.set('solo',ks.map(c36).join('.'));
 const ap=t&&!q&&scrollY>40&&$('.barra a.aqui')?.hash.split('/')[1],hs=t&&!q?'#'+t.id+(ap?'/'+ap:''):'',s=p.toString();
 for(const e of document.querySelectorAll('.atril,#acc>a'))e.href='../'+(s?'?'+s:hs?'':'?vista=catalogo')+hs;p.set('nivel','todos');const d=CAMPUS+'?'+p+hs;for(const e of document.querySelectorAll('.mirador')){e.href=d;const n=T(t&&!q?'edificio_3d':'en_3d');e.title=n;e.setAttribute('aria-label',n)}const tri=$('.tri');if(tri)tri.href=d}
const ruta=()=>{try{return decodeURIComponent(location.hash.slice(1)).split('/')}catch{return ['']}};
function pinta(){document.body.classList.toggle('portada',!location.hash.slice(1)&&!$('#q').value.trim());const q=$('#q').value.trim(),r=A.get(ruta()[0]);
 // «#<número>»: la dirección corta de un recurso, la misma que en el campus en 3D; lleva a su sitio esté donde esté
 if(r&&!q)history.replaceState(null,'',`#${r.te.id}/${r.ap.id}/${r.k}`);
 const aq=conQ(consulta(),location.hash);if(aq!==location.pathname+location.search+location.hash)history.replaceState(null,'',aq);
 const [id,ap,k]=ruta(),t=temas.find(x=>x.id===id);let s;
 const nuevos=[...apps].sort((a,b)=>b.k.localeCompare(a.k));
 if(q){const l=busca(q);s=sala({...TODO,n:`«${q}»`},'',lista(l),cuantos(l.length))}
 else if(id==='todo'){const l=nuevos.filter(a=>pasa(a));s=sala(TODO,'',lista(l),cuantos(l.length)+'. '+T('todos_que'))}
 else if(id==='novedades'){const l=novedades();s=sala({...TODO,n:T('novedades'),c:'#a8493a'},'',lista(l),cuantos(l.length)+'. '+T('novedades_que'))}
 else if(id==='autor'){const u=autor(ap),l=u?deAutor(u):[];s=sala({...TODO,n:u?u.n:T('nada'),c:'#8a5a1f'},'',lista(l),cuantos(l.length)+'. '+T('todos_que'))}
 else if(id==='lista')s=verLista()
 else if(t){const us=t.a.map(u=>[u,u.k.map(x=>A.get(x)).filter(a=>a&&pasa(a))]).filter(x=>x[1].length);
  s=sala(t,us.map(([u])=>`<a href="#${t.id}/${u.id}">${h(u.n)}</a>`).join(''),us.map(([u,l])=>`<section class="ap" id="ap-${u.id}"><h2>${h(u.n)}<small>${l.length}</small></h2><div class="rej">${l.map(a=>tarj(a)).join('')}</div></section>`).join('')||lista([]))}
 else s=portada();
 const clave=q?'q'+q:id==='autor'?id+ap:id,misma=vista===clave;if(s!==pinta.s){$('#vista').innerHTML=s;pinta.s=s;Movimiento.monta()}$('#entrada').innerHTML=document.body.classList.contains('portada')?total():'';mide();vista=clave;
 const b=$('.barra');if(b)document.documentElement.style.setProperty('--tope',b.offsetHeight+4+'px');
 if(!misma)scrollTo(0,0);if(!q&&ap&&!k)document.getElementById('ap-'+ap)?.scrollIntoView({behavior:misma&&!ACCESIBLE.CALMA.matches?'smooth':'auto'});
 marca();enlaces();if(!q&&k&&A.has(k))ficha(A.get(k));else if($('#ficha').open)$('#ficha').close()}
function marca(){const s=[...document.querySelectorAll('.ap[id]')];if(!s.length)return;const y=$('.barra').offsetHeight+60,fin=innerHeight+scrollY>=document.documentElement.scrollHeight-4,pe=fin&&s.find(x=>x.id==='ap-'+ruta()[1]&&x.getBoundingClientRect().top<innerHeight-60),act=pe||s.filter(x=>x.getBoundingClientRect().top<y).pop()||s[0];document.querySelectorAll('.barra a:not(.volver,.tri)').forEach(a=>a.classList.toggle('aqui',a.hash&&a.hash.endsWith('/'+act.id.slice(3))));const b=$('.barra'),q=b.querySelector('.aqui');if(q&&q!==marca.u){marca.u=q;b.scrollTo({left:q.previousElementSibling?.matches('.volver')?0:q.offsetLeft-60,behavior:'smooth'})}}
addEventListener('scroll',()=>{marca();if($('.barra a.aqui'))enlaces()},{passive:true});
function ficha(a){const d=$('#ficha'),u=/^https?:/.test(a.u)?a.u:'';d.style=est(a.te.c);
 d.innerHTML=`<div class="fc"><div><h2>${h(a.t)}</h2>${firma(a)}</div><button data-cerrar aria-label="${T('cerrar')}">✕</button></div><div class="fm"><div>${cap(a)}<dl><dt>${T('niveles')}</dt><dd>${h(a.v.map(N).join(', '))}</dd><dt>${T('idiomas')}</dt><dd>${h(a.i.join(', '))}</dd>${a.l?`<dt>${T('licencia')}</dt><dd>${h(a.l)}</dd>`:''}</dl></div><div><p>${h(a.d)}</p><p><strong>${T('privacidad')}:</strong> ${sem(a)}. ${a.s.map(s=>T('q_'+(s==='PENDIENTE'||!SEM[s]?'SIN EVALUAR':s))).join(' ')}</p>${a.m?`<details><summary>${T('por_que')}</summary><p>${h(a.m)}</p></details>`:''}</div></div><div class="fb">${u?`<a href="${h(u)}" target="_blank" rel="noopener" title="${T('abrir')}" aria-label="${T('abrir')}">${IC.abre}</a>`:''}${com(a)}${fav(a)}</div>`;
 if(!d.open)d.showModal()}
const cierra=()=>{const p=location.hash.split('/');$('#ficha').close();if(p.length>2&&p[0]!=='#lista'&&!$('#q').value){history.replaceState(null,'',p.slice(0,2).join('/'))}};
$('#ficha').addEventListener('cancel',e=>{e.preventDefault();cierra()});
document.addEventListener('click',e=>{const x=e.target,f=x.closest('[data-fav]'),z=x.closest('[data-ficha]');
 if(f){const k=f.dataset.fav,ya=en(k);if(!ya)Cuerda.alaMochila(f);mia.k=ya?mia.k.filter(y=>y!==k):[...mia.k,k];guarda();avisa(T(ya?'quitado':'puesto'));
  document.querySelectorAll(`.fav[data-fav="${k}"]`).forEach(b=>{b.setAttribute('aria-pressed',!ya);b.title=T(ya?'poner':'quitar');b.setAttribute('aria-label',b.title+': '+A.get(k).n);b.innerHTML=ya?IC.mas:IC.si});
  pinta.s='';if(location.hash==='#lista')pinta();return}
 const y=q=>x.closest(q);let b;
 if(b=y('[data-mv]')){const [i,d]=b.dataset.mv.split(',').map(Number),v=mia.k;[v[i],v[i+d]]=[v[i+d],v[i]];guarda();pinta();const li=document.querySelectorAll('.lis li')[i+d];li?.animate?.([{transform:`translateY(${-d*70}px)`},{transform:'none'}],ACCESIBLE.CALMA.matches?0:220);return}
 if(b=y('[data-comp]')){const v=b.dataset.comp;if(v==='lista'){const l=ajena||mia;comparte(l.t||T('lista_recursos'),enlaceLista(l))}else if(v==='vista')comparte($('.franja h1').textContent,location.href);else{const a=A.get(v);comparte(a.n,raiz()+'#'+a.k)}return}
 if(b=y('[data-info]'))return informa(b.dataset.info);
 if(y('[data-cc]')||x===$('#comp'))return $('#comp').close();
 if(b=y('[data-envia]'))return void navigator.share({title:b.dataset.t,url:b.dataset.envia}).catch(()=>{});
 if(y('[data-imp]'))return print();
 if(y('[data-vacia]')){const antes=mia;mia={t:'',k:[]};guarda();pinta();avisa(T('vaciada'));const q=document.createElement('button');q.textContent=T('deshacer');q.onclick=()=>{mia=antes;guarda();pinta();avisa(T('recuperada'))};$('#aviso').append(q);return}
 if(y('[data-coge]')){const nu=ajena.k.filter(k=>!en(k));mia={t:mia.t||ajena.t,k:[...mia.k,...nu]};guarda();location.hash='#lista';avisa(T(nu.length===1?'cogido_1':'cogido_n',{n:nu.length}));return}
 if(z){e.preventDefault();if(!$('#q').value&&location.hash!=='#todo'&&location.hash!=='#novedades'&&!document.body.classList.contains('portada')&&!/^#(lista|autor)/.test(location.hash))history.replaceState(null,'',z.getAttribute('href'));ficha(A.get(z.dataset.ficha));return}
 if(x===$('#ficha')||x.closest('[data-cerrar]'))return cierra();
 if(b=y('[data-copia]')){const u=b.dataset.copia,i=$('#comp input');const ok=()=>{b.innerHTML=IC.si;$('#comp [role=status]').textContent=T('copiado')};navigator.clipboard?.writeText?navigator.clipboard.writeText(u).then(ok,()=>{i.select();document.execCommand('copy')&&ok()}):(i.select(),document.execCommand('copy')&&ok());return}
 const an=x.closest('a[href^="#"]');if(an&&!(e.ctrlKey||e.metaKey||e.shiftKey)){if($('#q').value){e.preventDefault();$('#q').value='';history.pushState(null,'',conQ(consulta(),an.getAttribute('href').replace(/^#$/,'')));pinta();abre(false);return}if(x.closest('a').hash===location.hash||x.closest('a').getAttribute('href')==='#')setTimeout(pinta)}
 if(!x.closest('#filtros,#bf'))abre(false)});
document.addEventListener('error',e=>{const i=e.target;if(i.matches?.('.cap img'))i.outerHTML=dib(i.dataset.t)},true);
const abre=v=>{$('#filtros').hidden=!v;$('#bf').setAttribute('aria-expanded',v)};
function filtros(){const ab=new Set([...document.querySelectorAll('#filtros details[open]')].map(d=>d.dataset.f));
 $('#filtros').innerHTML=Object.keys(F).map(f=>{const m=new Map;for(const a of apps)for(const v of val(a,f)){m.has(v)||m.set(v,0);if(pasa(a,f))m.set(v,m.get(v)+1)}
 return `<details name="filtro" data-f="${f}"${ab.has(f)?' open':''}><summary>${T('f_'+f)}${F[f].size?` (${F[f].size})`:''}</summary>${[...m].sort((a,b)=>b[1]-a[1]).map(([v,n])=>`<label><input type="checkbox" data-f="${f}" value="${h(v)}"${F[f].has(v)?' checked':''}>${h(nomF(f,v))}<i>${n}</i></label>`).join('')}${F[f].size?`<button data-limpia="${f}">${T('desmarcar')}</button>`:''}</details>`}).join('');
 const n=Object.values(F).reduce((s,x)=>s+x.size,0);$('#nf').hidden=!n;$('#nf').textContent=n;Cuerda.etiquetas(F)}
$('#filtros').addEventListener('change',e=>{const {f}=e.target.dataset,v=e.target.value;e.target.checked?F[f].add(v):F[f].delete(v);filtros();$(`#filtros input[data-f="${f}"][value="${CSS.escape(v)}"]`)?.focus();pinta()});
$('#filtros').addEventListener('click',e=>{const f=e.target.dataset.limpia;if(f){e.stopPropagation();F[f].clear();filtros();pinta()}});
// Al abrir un filtro se cierra el que estaba abierto. Lo hace el atributo «name»; esto, donde el navegador aún no lo entiende
$('#filtros').addEventListener('toggle',e=>{if(e.target.open)for(const d of document.querySelectorAll('#filtros details[open]'))if(d!==e.target)d.open=false},true);
$('#bf').onclick=()=>abre($('#filtros').hidden);
addEventListener('keydown',e=>{if(e.key==='Escape')abre(false)});
let esp;$('#q').oninput=()=>{clearTimeout(esp);esp=setTimeout(pinta,120)};
// El tema y el idioma son los del campus en 3D (../campus/textos.js): lo que se elige en un sitio vale en el otro
function ponTema(){const v=TEXTOS.tema()==='noche',t=T(v?'de_dia':'de_noche');document.documentElement.dataset.tema=v?'oscuro':'claro';$('#tema').innerHTML=(v?COSAS.luna:COSAS.sol)+'';$('#tema').title=t;$('#tema').setAttribute('aria-label',t);document.querySelector('meta[name=theme-color]').content=v?'#0d1530':'#8fd0ee'}
TEXTOS.alCambiarTema(ponTema);$('#tema').onclick=()=>TEXTOS.eligeTema(TEXTOS.tema()==='noche'?'dia':'noche');
function ponTextos(){for(const e of document.querySelectorAll('[data-c]'))e.textContent=T(e.dataset.c);document.title=T('lema')+' · '+T('titulo');$('#q').placeholder=T('buscar');$('#q').setAttribute('aria-label',T('buscar_que'));$('.bot').title=T('mi_lista_que');$('.bot').setAttribute('aria-label',T('mi_lista'));$('#bf').title=T('filtros');$('#bf').setAttribute('aria-label',T('filtros'));$('#prado').innerHTML=objetos();ACCESIBLE.textos();ponTema()}
// Al cambiar el tamaño del texto, la cuerda y la gente se recolocan
ACCESIBLE.cambio.f=()=>{mide();Movimiento.remonta();marca();const b=$('.barra');if(b)document.documentElement.style.setProperty('--tope',b.offsetHeight+4+'px')};
// El idioma se elige en el panel de información: en la portada, en el prado; en lo demás y en el móvil, al pie
document.addEventListener('click',e=>{const l=e.target.closest('[data-l]')?.dataset.l;if(!l||!TEXTOS.cambiaIdioma(l))return;const pie=e.target.closest('#prado');ponTextos();indexa();mide();if(apps.length){filtros();pinta()}$(`${pie?'#prado':'#vista'} [data-l=${l}]`)?.focus({preventScroll:true})});
document.addEventListener('input',e=>{if(e.target.id==='tl'){mia.t=e.target.value;guarda()}});
const mide=()=>{document.documentElement.style.setProperty('--hc',$('.cab').offsetHeight+'px');Cuerda.tiende()};addEventListener('resize',mide);mide();
ponTextos();$('#vista').innerHTML=`<p class="nada">${T('cargando')}</p>`;
const pide=async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw Error(u+': '+r.status);return r.json()};
Promise.all([pide('../datos/recursos.json'),pide(CAMPUS+'clasificacion.json')]).then(([d,c])=>{junta(d,c);if(!apps.length||!temas.length)throw Error('sin recursos');indexa();recupera();leeURL();filtros();guarda();addEventListener('hashchange',pinta);addEventListener('popstate',()=>{leeURL();filtros();pinta()});pinta()}).catch(e=>{console.error(e);$('#vista').innerHTML=`<p class="nada">${T('fallo')} <a href="../?vista=catalogo">${T('en_lista')}</a></p>`});
