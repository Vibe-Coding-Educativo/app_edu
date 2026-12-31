// SPDX-License-Identifier: AGPL-3.0-or-later
// La gente que pasea por la calle (ADR 0008), dibujada por piezas: peinado, piel, ropa y un complemento, en las tres vistas (de
// lado, de espaldas y de frente). Las piernas, los brazos y la carpeta los pone movimiento.js en cada paso. También la usa
// dibujar.mjs para la gente de dentro de los edificios.
const FIGURAS=(()=>{
const R=(x,y,w,h,f,rx=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${rx?` rx="${rx}"`:''} ${o}/>`;
const C=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const L=(d,s,w=2,o='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const osc=(c,f=.8)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
const PIEL=['#f3c7a2','#c98d62','#8a573a','#e2ab82'];
const tronco=(piel,ropa)=>R(-3,-81,8,9,osc(piel,.88))+P('M-11-38C-14-56-13-76-1-77C10-77 12-60 11-38z',ropa);
const TAPA=['velo','largo','media']; // los peinados que tapan la oreja
const cabeza=({piel,pelo,corte,gafas,barba})=>{const cor0=P('M13-95C10-106-8-107-11-94C-12-87-10-83-7-81C-7-88-3-92 3-93C8-94 10-96 13-95z',pelo);
 const pel={corto:cor0,largo:P('M13-95C10-107-9-107-12-94C-14-82-15-72-12-64C-6-62-3-66-4-74C-6-84-3-92 3-93C8-94 10-96 13-95z',pelo),moño:C(-10,-102,6,pelo)+cor0,
  rizo:[[-9,-86],[-11,-94],[-7,-101],[1,-104],[8,-101],[-4,-95]].map(q=>C(...q,6.5,pelo)).join(''),coleta:P('M-9-96C-22-97-23-82-19-74C-15-78-14-86-8-89z',pelo)+cor0,
  velo:P('M12-98C6-109-11-107-13-93C-14-80-16-70-13-62H9C8-70 3-76 3-82C1-90 4-95 12-98z',pelo),
  media:P('M13-95C10-107-10-107-13-94C-15-86-15-80-13-74C-8-72-4-74-3-79C-5-86-3-92 3-93C8-94 10-96 13-95z',pelo),afro:cor0,
  rapado:P('M12.500-95C10-104-6-105-9.500-94C-10-89-9-86-7-84C-6-89-3-92 3-94C8-95 10-96 12.500-95z',pelo),
  trenza:[[-12,-84,4.5],[-14,-77,4.2],[-15,-70,3.8],[-15,-63.5,3.2]].map(q=>C(...q,pelo)).join('')+cor0}[corte];
 return (corte==='afro'?C(-3,-95,15.5,pelo):'')+C(2,-89,11,piel)+P('M12-91L16-86L11-85z',piel)+C(8,-90,1.4,'#2a2f45')+L('M7-83.5q2 1.6 4 .4','#9c4a3c',1.4)+(barba?P('M12-85C13-76 2-75-4-81L-2-86C3-82 7-85 12-85z',pelo):'')+pel+(TAPA.includes(corte)?'':C(-2,-88,2.4,osc(piel,.88)))+
  (gafas?`<g fill="none" stroke="#2a2f45" stroke-width="1.2"><circle cx="8" cy="-90" r="3.8"/><path d="M4-90H-2"/></g>`:'')};
// Lo que se pone en la cabeza y en el cuello, en cada vista
const GORRA={lado:c=>P('M-12-94C-13-110 12-112 13-96z',c)+P('M9-98.500Q20-99 23-94.500Q15-94.500 8-94z',osc(c,.78)),espalda:c=>P('M-12.500-91C-13-109 13-109 12.500-91z',c)+P('M-5-91Q0-97.500 5-91z',osc(c,.7)),frente:c=>P('M-12.500-95C-13-110 13-110 12.500-95z',c)+P('M-12-96.500Q0-101 12-96.500Q12-91.500 0-92.500Q-12-91.500-12-96.500z',osc(c,.78))};
const ala=c=>P('M-20-96Q0-91.500 20-96Q21-98.500 17-98.500H-17Q-21-98.500-20-96z',osc(c,.88)),SOMBRERO=c=>P('M-11.500-97C-12-111-5-113 0-110.500C5-113 12-111 11.500-97z',c)+R(-11.500,-100,23,3.500,osc(c,.6))+ala(c);
const BUFANDA={lado:c=>P('M-6-73L-15-56L-9-53L-1-72z',osc(c,.82))+R(-8,-80,17,8,c,4),espalda:c=>R(-10.500,-80.500,21,8.500,c,4),frente:c=>P('M2-75L3-53H10L9-75z',osc(c,.82))+R(-10.500,-80,21,8.500,c,4)};
const CARPETA=['#f0c04f','#e8785f','#6db3dc','#8cc98f','#c9a2e0'];
// Lo que lleva, según los recursos del autor: una hoja (1), una carpeta (de 2 a 9), una pila de carpetas (de 10 a 24) o
// un carrito lleno de papeles (25 o más), que mira a la derecha y rueda detrás
const LLEVA=[()=>P('M-7 1H3L8 6V20H-7z','#fffdf5','stroke="#7f8ba3" stroke-width="1"')+P('M3 1V6H8z','#c3ccdc')+L('M-4 9H5M-4 12.500H5M-4 16H2','#7f8ba3',1.3),
 c=>P('M-10 3Q-10 1-8 1H-3L-1 3H8Q10 3 10 5V17H-10z',osc(c,.82))+P('M-10 6H10V18Q10 19 9 19H-9Q-10 19-10 18z',c)+L('M-6 10H6M-6 13.500H2','#fff',1.6),
 c=>[c,...CARPETA.filter(x=>x!==c)].slice(0,4).reverse().map((x,i)=>{const y=-4.500-i*5.2,q=[0,1.500,-1.200,.5][i];return R(-12.500+q,y,25,5.2,osc(x,.78),1.5)+R(-12.500+q,y+1.300,23.500,1.500,'#fffdf5')+R(-12.500+q,y,25,1.500,x,.7)}).join(''),
 c=>[[-11,-29,-14,'#fffdf5'],[9,-30,16,'#fffdf5'],[-2,-33,5,c],[-13,-24,-24,'#dfe6f0'],[12,-24,22,osc(c,.86)],[3,-28,-8,'#fffdf5']].map(([x,y,g,f])=>`<g transform="translate(${x} ${y}) rotate(${g})">${R(-6,-9,12,17,f,1,'stroke="#7f8ba3" stroke-width=".8"')+(f==='#fffdf5'?L('M-3.500-5H3.500M-3.500-2H3.500M-3.500 1H1','#9aa5ba',1):'')}</g>`).join('')+
  R(-18,-27,36,17,'#b5793f',2)+R(-18,-27,36,3.500,'#d29a5c',1.5)+R(-18,-18.500,36,1.600,'#8a5a2c')+R(-14,-25,2.500,15,'#8a5a2c')+R(11.500,-25,2.500,15,'#8a5a2c')+
  [-10.500,10.500].map(x=>`<g class="rueda" data-x="${x}">${C(0,0,6,'#2a2f45')+C(0,0,3.700,'#c9ced9')+L('M-3.500 0H3.500M0-3.500V3.500','#5b6485',1.1)}</g>`).join('')];
const carga=n=>n>24?3:n>9?2:n>1?1:0;
function dibuja({piel=PIEL[0],pelo='#3b2a25',corte='corto',ropa='#d8604c',pant='#38456b',carpeta='#f0c04f',carga=1,gafas=0,barba=0,mochila=0,bolsa=0,gorra=0,sombrero=0,bufanda=0}){
 const q={piel,pelo,corte,gafas,barba},largo=corte==='largo'||corte==='velo',media=corte==='media',afro=corte==='afro';
 const t2=R(-4,-81,8,9,osc(piel,.88))+P('M-13-38C-15-56-16-75-6-77H6C16-75 15-56 13-38z',ropa),oreja=TAPA.includes(corte)?'':C(-11,-88,2.4,piel)+C(11,-88,2.4,piel);
 const pone=v=>(bufanda?BUFANDA[v](bufanda):'')+(gorra?GORRA[v](gorra):'')+(sombrero?SOMBRERO(sombrero):'');
 const deEsp={moño:C(0,-104,6,pelo),rizo:[-9,-3,4,10].map((v,i)=>C(v,-97-(i%2)*5,6,pelo)).join('')+C(-10,-88,5,pelo)+C(10,-88,5,pelo),coleta:P('M-4-95Q-7-74 0-68Q7-74 4-95z',osc(pelo,.8)),trenza:[[-80,4.5],[-73,4.3],[-66,4],[-59.500,3.300]].map(([y,r])=>C(0,y,r,osc(pelo,.84))).join(''),afro:C(0,-95,16.5,pelo)}[corte]||'';
 const flequillo=corte==='rapado'?P('M-11.500-90C-13-104 13-104 11.500-90C9-96 5-98 0-98C-5-98-9-96-11.500-90z',pelo):P('M-12-88C-14-106 14-106 12-88C9-96 3-98-2-97C-7-96-10-94-12-88z',pelo);
 const cara=C(0,-89,11,piel)+C(-4,-89,1.4,'#2a2f45')+C(4,-89,1.4,'#2a2f45')+L('M-3-83q3 2.400 6 0','#9c4a3c',1.4)+(barba?P('M-10-87C-10-74 10-74 10-87C6-81-6-81-10-87z',pelo):'')+(gafas?`<g fill="none" stroke="#2a2f45" stroke-width="1.2"><circle cx="-4" cy="-89" r="3.600"/><circle cx="4" cy="-89" r="3.600"/></g>`:'')+flequillo+(corte==='moño'?C(0,-105,5.5,pelo):'')+(corte==='rizo'?[-10,-4,4,10].map((v,i)=>C(v,-97-(i%3?5:0),5.5,pelo)).join(''):'');
 return {piel,ropa,pant,carga,lleva:LLEVA[carga](carpeta),lado:(mochila?R(-21,-74,12,28,mochila,4)+R(-19,-60,7,12,osc(mochila,.85),2):'')+tronco(piel,ropa)+(mochila?L('M-7-76Q2-66-5-52',osc(mochila,.75),3):'')+cabeza(q)+(bolsa?L('M4-77L-9-46',osc(bolsa,.7),2)+R(-16,-48,15,13,bolsa,2):'')+pone('lado'),
  espalda:(largo?P('M-12-92V-64Q0-58 12-64V-92z',pelo):'')+t2+(bolsa?L('M8-76L-11-46',osc(bolsa,.7),2)+R(-18,-48,13,13,bolsa,2):'')+(mochila?R(-11,-75,22,30,mochila,5)+R(-8,-60,16,12,osc(mochila,.85),3):'')+oreja+C(0,-91,11.5,pelo)+R(-10,-91,20,8,pelo,4)+(largo?P('M-12-92V-66Q0-60 12-66V-92z',pelo):media?P('M-9-99C-16-92-15-84-14-76Q0-70 14-76C15-84 16-92 9-99z',pelo):'')+(bufanda&&/coleta|trenza/.test(corte)?pone('espalda')+deEsp:deEsp+pone('espalda')),
  frente:(largo?P('M-9-99C-14-93-13-80-13-64Q0-58 13-64C13-80 14-93 9-99z',pelo):media?P('M-9-99C-16-92-15-84-14-76Q0-70 14-76C15-84 16-92 9-99z',pelo):afro?C(0,-95,16.5,pelo):'')+t2+(bolsa?L('M-8-76L11-46',osc(bolsa,.7),2)+R(5,-48,13,13,bolsa,2):'')+(mochila?L('M-8-76V-54M8-76V-54',mochila,3.5):'')+oreja+cara+(corte==='velo'?P('M-12.500-90C-11-75 11-75 12.500-90L13-66Q0-59-13-66z',pelo):'')+pone('frente')}}
// ── El aspecto ── La ropa, el complemento y la carpeta salen del nombre del autor y son siempre los mismos; el pelo y la piel, al
// azar cada vez que entra. Quien pasea aprende con el autor, no es el autor: su aspecto no dice nada de una persona real
const ROPA=['#d1568a','#5cae7c','#f4a63a','#3f7fb0','#7a5a96','#ef6f61','#46628f','#2f9c8c','#a8453a','#e6dcc6'],PANT=['#38456b','#4a4038','#3f7fb0','#6b6f7d','#7a5a3a'],COSA=['','mochila','bolsa','gorra','bufanda','sombrero','gafas'],TELA=['#2f7f8f','#f4c33a','#d8483e','#8d5a3c','#5a58c0','#e9e4d8'];
const PELO=['#241d1e','#3b2a25','#5d2f22','#a4552d','#d0a052','#cfcac2','#8f8a88'],VELO=['#2f7f8f','#8a4a6b','#d9c7a8','#3b4a78'],CORTES=['corto','largo','moño','rizo','coleta','velo','media','afro','rapado','trenza'],CON_GORRA=['corto','largo','coleta','media','rapado','trenza'];
const toma=l=>l[Math.floor(Math.random()*l.length)];
const huella=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(),16777619)>>>0;return ()=>{h=(h+0x6d2b79f5)>>>0;let t=Math.imul(h^h>>>15,h|1);t^=t+Math.imul(t^t>>>7,t|61);return (t^t>>>14)>>>0}};
function ropa(id){const n=huella(id),de=l=>l[n()%l.length],o={ropa:de(ROPA),pant:de(PANT),carpeta:de(CARPETA)},cosa=de(COSA),tela=de(TELA);if(cosa)o[cosa]=cosa==='gafas'?1:tela;return o}
function aspecto(id,crio){const o=ropa(id),corte=toma(o.gorra||o.sombrero?CON_GORRA:crio?CORTES.filter(c=>c!=='velo'):CORTES);
 return {...o,corte,piel:toma(PIEL),pelo:toma(corte==='velo'?VELO:crio?PELO.slice(0,5):PELO),barba:!crio&&['corto','rapado','rizo'].includes(corte)&&Math.random()<.4?1:0}}
return {R,C,P,L,osc,PIEL,tronco,cabeza,dibuja,ropa,aspecto,carga,CORTES,PELO}})();
if(typeof module!=='undefined')module.exports=FIGURAS;
