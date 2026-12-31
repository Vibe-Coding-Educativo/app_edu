// SPDX-License-Identifier: AGPL-3.0-or-later
// Lo que se mueve en la calle (ADR 0008): la gente que pasea por los caminos y la escalinata, la bici, y lo que pasa dentro
// del edificio que se señala. Las medidas de una persona son las de los dibujos: 102 de alto, la cadera a 42, el hombro a 68.
// Con «reducir el movimiento» en el sistema, la gente sale quieta y dentro no se mueve nada.
const Movimiento=(()=>{
const NS='http://www.w3.org/2000/svg',quieto=ACCESIBLE.CALMA,sinRaton=matchMedia('(hover:none)');
const {sin,cos,PI,min,max,abs,hypot,atan2,acos}=Math,mezcla=(a,b,u)=>a+(b-a)*u,suave=u=>.5-.5*cos(PI*min(1,max(0,u))),f1=n=>n.toFixed(1);
const osc=(c,f)=>'#'+[1,3,5].map(i=>min(255,Math.round(parseInt(c.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
// La articulación (rodilla o codo) entre dos puntos, con lo que miden las dos partes y hacia dónde dobla
function dobla(x,y,X,Y,l1,l2,s){const d=min(hypot(X-x,Y-y),l1+l2-.05),a=acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),b=atan2(Y-y,X-x)-s*a;return [x+l1*cos(b),y+l1*sin(b)]}
const linea=(...p)=>'M'+p.map(q=>f1(q[0])+' '+f1(q[1])).join('L');
const nuevo=(t,a,padre)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);padre?.append(e);return e};
const PASO=19,APOYO=.6,CICLO=1.02,ANDA=2*PASO/APOYO/CICLO,SUBE=26,CICLO_E=30/SUBE; // el pie que apoya no resbala: retrocede lo que avanza el cuerpo

// Una postura es una lista de números, para poder pasar de una a otra poco a poco: por cada lado, la pierna (cadera, rodilla, pie
// y su giro), la forma del zapato y el brazo (hombro, codo y mano); al final, lo que sube y baja el cuerpo, lo ancha que se ve la carpeta, si la enseña y dónde está
const ZAPATO={lado:[-5.5,-3.5,-6,5,-5,5,11,5,11.5,0,5,-1.5,3.5,-4],frente:[-4.5,-3,-5.5,5,-4,5,4,5,5.5,5,4.5,-3,4.5,-3]},LADO=27,GIRO_X=[1,0,1,0,1,0,1,...Array(20).fill(0).map((_,i)=>1-i%2)];
const junta=(l1,b1,l2,b2,z,bob,d=1)=>{const P=[];for(const [l,b] of [[l1,b1],[l2,b2]])P.push(...[...l,...z,...b].map((n,i)=>GIRO_X[i]?n*d:n));P.push(bob,z===ZAPATO.lado?1:.35,0);return P};

class Persona{
 // Su aspecto lo recibe al entrar en la pantalla, y es otro la próxima vez: sale un autor y entra otro
 constructor(capa,k,ruta,{crio,bici,sinCarro}){Object.assign(this,{crio,sinCarro:sinCarro||crio||bici,k:k*(crio?.7:1),d:1,x:0,y:0,p:Math.random(),vista:'',ver:'',vuelta:null,t:0,ve:false,ruta:ruta(),bici});
  this.svg=nuevo('svg',{viewBox:'-78 -120 156 125',width:156*this.k,height:125*this.k,'aria-hidden':'true'},capa);this.aspecto(FIGURAS.dibuja({}));this.sigue()}
 aspecto(q){const s=this.svg,pierna=c=>[nuevo('path',{fill:'none',stroke:c,'stroke-width':9.5,'stroke-linecap':'round','stroke-linejoin':'round'},s),nuevo('path',{fill:'#2a2f45'},s)],brazo=c=>[nuevo('path',{fill:'none',stroke:c,'stroke-width':8,'stroke-linecap':'round','stroke-linejoin':'round'},s),nuevo('circle',{r:4.2,fill:q.piel},s)];
  s.replaceChildren();const carro=q.carga===3;if(carro){this.carp=nuevo('g',{},s);this.vara=nuevo('path',{fill:'none',stroke:'#5b4a3a','stroke-width':2.6,'stroke-linecap':'round'},s)}this.lista=this.bob=this.ult=this.de=null;this.ver='';this.sx=0;this.b2=brazo(osc(q.ropa,.7));this.l2=pierna(osc(q.pant,.78));if(this.bici)this.ponBici(s);this.l1=pierna(q.pant);this.c={};for(const v of ['lado','espalda','frente']){const g=nuevo('g',{},s);g.innerHTML=q[v];g.style.display='none';this.c[v]=g}this.b1=brazo(osc(q.ropa,.86));this.carga=q.carga;
  if(!carro)this.carp=nuevo('g',{},s);this.carp.innerHTML=q.lleva;this.giran=[...this.carp.querySelectorAll('.rueda')];if(carro)nuevo('rect',{class:'toca',x:-20,y:-46,width:40,height:48},this.carp).quien=this;if(this.bici)this.carp.setAttribute('transform',`translate(-34 ${q.carga===2?-35:-46})`);
  const m=max(20,19/this.k);this.toca=nuevo('rect',{class:'toca',x:-m,y:-112,width:2*m,height:122},s);this.toca.quien=this;if(this.vista&&!this.vuelta)this.ensena(this.vista)}
 entra(){if(this.autor)return;const ven=actores.filter(b=>b!==this&&b.ve===1&&b.q),hay=ven.map(b=>b.q),a=this.autor=carpeta(hay.map(q=>q.ropa),this.sinCarro,ven.map(b=>b.autor?.f)),id=a?a.id:String(Math.random());
  // Que no se parezca a los que ya están: otro peinado y, si se puede, otra piel o al menos otro color de pelo
  for(let i=0;i<12;i++){this.q={...FIGURAS.aspecto(id,this.crio),carga:min(this.sinCarro?2:3,FIGURAS.carga(a?a.k:1))};if(!hay.some(q=>q.corte===this.q.corte||(q.piel===this.q.piel&&q.pelo===this.q.pelo)))break}this.aspecto(FIGURAS.dibuja(this.q))}
 ponBici(s){const g=nuevo('g',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},s),radios=Array.from({length:8},(_,i)=>`M0 0L${f1(16*cos(i*PI/4))} ${f1(16*sin(i*PI/4))}`).join('');
  this.ruedas=[-27,28].map(x=>{const r=nuevo('g',{},g);r.innerHTML=`<circle r="17" stroke="#2a2f45" stroke-width="2.600"/><path d="${radios}" stroke="#9aa3b5" stroke-width=".7"/><circle r="2" fill="#2a2f45"/>`;r.cx=x;return r});
  nuevo('path',{d:'M-27-18L-1-18L22-46L-10-44zM-1-18L-11-49M28-18L20-53L25-55',stroke:'#d8483e','stroke-width':3},g);nuevo('path',{d:'M-17-50H-5',stroke:'#2a2f45','stroke-width':4},g);this.biela=nuevo('path',{stroke:'#5b6485','stroke-width':2.4},g)}
 // Al darse la vuelta pasa por la postura de en medio (de perfil, de frente y de perfil hacia el otro lado), sin cortes: el cuerpo
 // se funde de una vista a la otra, los pies dan un paso cada uno y mientras gira no avanza
 mira(v,d=this.d){if(v===this.vista&&(d===this.d||v!=='lado')){this.d=d;return}const a=[this.vista,this.d],b=[v,d],opuestas=a[0]&&(a[0]===v||(a[0]!=='lado'&&v!=='lado'));
  this.vuelta=!a[0]||this.bici||quieto.matches?null:{p:opuestas?[a,v==='lado'?['frente',1]:['lado',this.d],b]:[a,b],u:0};this.vista=v;this.d=d;if(this.vuelta){this.vel=0;this.vuelta.T=opuestas?.95:.55}else this.ensena(v)}
 ensena(v){if(v===this.ver)return;if(this.ver)this.c[this.ver].style.display='none';this.c[v].style.display='';this.ver=v;this.bob=null}
 sigue(){const o=this.o=this.ruta.next().value;this.t=0;if(o.pon){[this.x,this.y]=o.pon;this.z=this.x>0&&this.x<ancho?.9:Math.random();return this.sigue()}if(o.x!==undefined){if(abs(o.x-this.x)>1)this.mira('lado',o.x>this.x?1:-1);else this.mira(o.y<this.y?'espalda':'frente')}else this.mira(o.v||'lado',o.d||this.d)}
 // Por el camino nadie va en línea recta por el borde: «z» dice a qué altura del ancho va (1, el lado de quien mira; 0, hacia
 // los edificios) y cambia poco a poco mientras anda. Donde se para va por el lado de fuera, para no tapar el rótulo
 vaga(m,D){if(!(this.queda>0)||this.queda>D){const l=azar(9,22)*fondo;this.queda=D<l+9*fondo?D:l;this.zf=this.queda===D&&this.o.x>0&&this.o.x<ancho?azar(.75,1):Math.random()}
  const t=.16*m/fondo;this.z+=max(-t,min(t,(this.zf-this.z)*min(1,m/this.queda)));this.queda-=m}
 get py(){return this.y-(1-this.z)*fondo}
 // Cuando lo llaman se para y mira de frente; al soltarlo, vuelve a la postura que tenía y sigue. Quien va con él lo espera
 avanza(dt){const o=this.o,q=this.vuelta;if(q){q.u+=dt/q.T;if(q.u>=1)this.vuelta=null;else return}
  if(this.llamado||this.espera){this.vel=0;if(this.llamado&&!this.antesDe&&!this.bici){this.antesDe=[this.vista,this.d];this.mira('frente')}return}
  if(this.antesDe){const a=this.antesDe;this.antesDe=null;this.mira(...a);if(this.vuelta)return}
  this.t+=dt;
  if(o.x===undefined){this.vel=0;if(this.t>=o.t)this.sigue();return}
  const lado=this.vista==='lado',v=(this.bici?205:lado?ANDA:SUBE)*this.k,dx=o.x-this.x,dy=o.y-this.y,D=hypot(dx,dy);
  // Arranca y frena poco a poco; el paso va con la velocidad, así que el pie no resbala. Fuera de la pantalla no hace falta
  this.vel=this.bici||this.x<0||this.x>ancho?1:min(1,(this.vel||0)+dt/.45,max(.28,D/(v*.45)));dt*=this.vel;const m=v*dt;if(lado&&abs(dy)<1)this.vaga(m,D);this.p=(this.p+dt/(this.bici?1.37:lado?CICLO:CICLO_E))%1;
  if(D<=m){this.x=o.x;this.y=o.y;this.sigue()}else{this.x+=dx/D*m;this.y+=dy/D*m}}
 pon([a,b],hx,hy,x,y,cod){a.setAttribute('d',linea([hx,hy],cod,[x,y]));b.setAttribute('cx',f1(x));b.setAttribute('cy',f1(y))}
 pie(l,x,y,ang,z=ZAPATO.lado){const n=z.map(f1);l[1].setAttribute('d',`M${n[0]} ${n[1]}Q${n[2]} ${n[3]} ${n[4]} ${n[5]}L${n[6]} ${n[7]}Q${n[8]} ${n[9]} ${n[10]} ${n[11]}L${n[12]} ${n[13]}z`);l[1].setAttribute('transform',`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})`)}
 // Al final de la postura va dónde está lo que lleva: en la mano o, si es una pila, sobre los dos brazos; de espaldas la tapa el cuerpo
 postura(v,d,anda,t){const P=v!=='lado'?this.sube(v,anda,t):anda?this.camina(d):this.parado(t,d),l=v==='lado';
  // El carrito rueda detrás, y un brazo tira de la vara. Si se para a mirar, el carrito se queda donde estaba
  if(this.carga===3){const j=l||d<0?0:1,y=P[j*LADO+22],m=[-d*(l?16:20),y+25];P.splice(j*LADO+21,6,...(l?[-d,y,-d*9,y+13]:[-d*11,y,-d*18,y+12]),...m);P[2*LADO+1]=d;return[...P,-d*48,0,...m]}
  if(this.carga!==2)return[...P,P[LADO-2],P[LADO-1]];
  const y=P[22];[1,-1].forEach((s,j)=>P.splice(j*LADO+21,6,...(l?[-d,y,d*(j?1:-3),y+15,d*(j?15:12),y+20]:v==='frente'?[s*11,y,s*17,y+13,s*9,y+20]:[s*11,y,s*16.5,y+13,s*15,y+16])));
  P[2*LADO+1]=l?.8:v==='frente'?1:0;return[...P,l?d*14:v==='frente'?0:d*13,y+19]}
 viste(P){[[this.l1,this.b1],[this.l2,this.b2]].forEach(([l,b],i)=>{const q=P.slice(i*LADO,(i+1)*LADO),z=q.slice(7,21),[sx,sy,ex,ey,mx,my]=q.slice(21);l[0].setAttribute('d',linea([q[0],q[1]],[q[2],q[3]],[q[4],q[5]]));this.pie(l,q[4],q[5],q[6],z);this.pon(b,sx,sy,mx,my,[ex,ey])});let [w,e,x,y,hx,hy]=P.slice(2*LADO+1);if(this.carga===2){const o=min(1,w*2);this.b1[1].style.opacity=this.b2[1].style.opacity=o;if(w<.15)w=0}
  if(this.carga===3){this.vara.setAttribute('d',linea([hx,hy],[x+18*w,-15]));for(const r of this.giran)r.setAttribute('transform',`translate(${r.dataset.x} -6) rotate(${f1((this.x*(w<0?-1:1)/this.k/6*180/PI)%360)})`)}this.carp.setAttribute('transform',`translate(${f1(mezcla(x,0,e))} ${f1(mezcla(y,-66,e))}) scale(${(w*(1+.12*e)).toFixed(2)} ${(1+.12*e).toFixed(2)})`)}
 dibuja(ancho,t){const fuera=this.x<-72*this.k||this.x>ancho+72*this.k||(this.o.oculto);if(fuera){if(this.ve!==0){this.autor=null;this.svg.style.display='none';this.ve=0}return}if(this.ve!==1){this.entra();this.svg.style.display='';this.ve=1}
  this.svg.style.transform=`translate(${f1(this.x-78*this.k)}px,${f1(this.py-120*this.k)}px)`;const orden=Math.round(this.py);if(orden!==this.orden)this.svg.style.zIndex=this.orden=orden; // quien está más cerca, delante
 
  if(this.bici){this.ensena('lado');this.pedalea();if(this.d!==this.sx){this.sx=this.d;for(const e of this.svg.children)e.style.scale=`${this.d} 1`}return}
  const en=this.llamado&&!this.vuelta,anda=this.o.x!==undefined&&!this.llamado&&!this.espera&&!this.antesDe,q=this.vuelta;let P;
  if(q){const n=q.p.length-1,g=suave(q.u)*n,i=min(n-1,Math.floor(g)),u=g-i,[a,b]=[q.p[i],q.p[i+1]],A=this.postura(...a,false,t),B=this.postura(...b,false,t);
   // Primero un pie y luego el otro; cada uno se levanta para cambiar de sitio
   const w=[0,1].map(j=>suave((u-j*.45)/.55));P=A.map((x,k)=>{const j=k<LADO?0:1,h=k-j*LADO;return mezcla(x,B[k],k<2*LADO&&h<21?w[j]:u)});[0,1].forEach(j=>{const al=sin(PI*w[j]);P[j*LADO+5]-=5*al;P[j*LADO+3]-=2.5*al});
   for(const v in this.c){const e=this.c[v].style,o=v===a[0]?max(0,min(1,(.72-u)/.2)):v===b[0]?max(0,min(1,(u-.3)/.2)):0;e.display=o>0?'':'none';e.opacity=o;e.scale=`${v==='lado'?(a[0]==='lado'?a:b)[1]:1} 1`}this.ver='';
   // La cara cruza hacia donde gira: la vista que sale y la que entra se corren a la vez y coinciden en medio
   const la=a[0]==='lado',D=(la?a:b)[1],e=la?u:1-u;this.dx={lado:f1(-3.5*D*e),[la?b[0]:a[0]]:f1(3.5*D*(1-e))}}
  else{this.dx=null;P=this.postura(this.vista,this.d,anda,t);if(en&&this.carga<2)[[1,0],[-1,LADO]].forEach(([s,i])=>P.splice(i+21,6,s*11,-70,s*17,-57,s*10,-50)),P[2*LADO+1]=P[2*LADO+2]=1;if(this.ver!==this.vista||this.sx!==this.d){for(const v in this.c){const e=this.c[v].style;e.display=v===this.vista?'':'none';e.opacity=1;e.scale=`${v==='lado'?this.d:1} 1`}this.ver=this.vista;this.sx=this.d}}
  // Al pasar de andar a pararse o a girar, y al revés, la postura sale de la que tenía
  const modo=q?'gira':en?'ensena':anda?'anda':'quieto';if(modo!==this.modo){this.de=this.ult&&!quieto.matches?this.ult:null;this.desde=t;this.modo=modo}
  if(this.de){const u=(t-this.desde)/.32;if(u>=1||u<0)this.de=null;else P=P.map((x,i)=>mezcla(this.de[i],x,suave(u)))}
  this.ult=P;this.viste(P);const bob=f1(P[2*LADO]);for(const v in this.c)this.c[v].style.translate=`${this.dx?.[v]||0}px ${bob}px`}
 // De perfil: cada pie apoya el 60 % del ciclo y vuelve por el aire; la rodilla sale de dónde están la cadera y el tobillo
 camina(d){const bob=1+1.2*cos(4*PI*(this.p-.05)),r=[0,.5].map(o=>{const p=(this.p+o)%1;let x,al,an;
   if(p<APOYO){const u=p/APOYO,w=max(0,(u-.68)/.32);x=PASO-2*PASO*u;al=6*w*w;an=u<.14?-16*(1-u/.14):34*w}else{const u=(p-APOYO)/(1-APOYO);x=-PASO+2*PASO*suave(u);al=6*(1-u)**2+7.5*sin(PI*u);an=mezcla(34,-16,suave(u))}
   const hy=-41+bob,y=-5-al,f=-25*cos(2*PI*p)*PI/180,fl=(16+max(0,f)*42)*PI/180,sy=-69+bob,ex=15*sin(f)-1,ey=sy+15*cos(f);
   return [[0,hy,...dobla(0,hy,x,y,20.4,19.8,1),x,y,an],[-1,sy,ex,ey,ex+14*sin(f+fl),ey+14*cos(f+fl)]]});return junta(...r[0],...r[1],ZAPATO.lado,bob,d)}
 parado(t,d){const r=.6*sin(t*1.7+this.k*9),h=this.o.g==='habla'&&!this.vuelta,turno=h&&sin(t*.55+(this.d>0?0:PI))>-.15;this.hab=mezcla(this.hab||0,turno?1:0,.06);
  const R=[5,-6].map((x,i)=>{const q=i?.6:1,X=mezcla(i?-5:3,19+4*sin(t*3.1+i*2),this.hab*q),Y=mezcla(-41,-60+5*sin(t*4.3+i*1.3),this.hab*q)+r;return [[0,-41,...dobla(0,-41,x,-5,18.5,18.3,1),x,-5,0],[-1,-69+r,...dobla(-1,-69+r,X,Y,15,14,-1),X,Y]]});return junta(...R[0],...R[1],ZAPATO.lado,r,d)}
 // De espaldas o de frente, por los peldaños: un pie apoya y el otro busca el peldaño siguiente
 sube(v,anda,t){const arriba=v==='espalda',R=[[0,1],[.5,-1]].map(([o,s])=>{const p=(this.p+o)%1;let r=0;if(anda){const ap=p<.5,u=ap?p*2:p*2-1;r=arriba?(ap?-15*(1-u):-15*suave(u)-5*sin(PI*u)):(ap?-15*u:-15*(1-suave(u))-3*sin(PI*u))}
   const y=-5+r,x=s*5.5,m=anda?r*.45+3:.6*sin(t*1.7);return [[s*4.5,-41,s*(5.5-r*.16),mezcla(-41,y,.5)+r*.18,x,y,0],[s*11,-70,s*16.5,-56+m*.3,s*15,-42+m]]});return junta(...R[0],...R[1],ZAPATO.frente,anda?.8*sin(4*PI*this.p):.4*sin(t*1.7))}
 pedalea(){const a=this.p*2*PI,c=this.c.lado;if(!this.lista){this.lista=1;c.setAttribute('transform','translate(-10 -8) rotate(24 0 -42)');c.querySelector('g')}const cad=[-10,-50];
  for(const r of this.ruedas){this.gr=(this.x*(this.d)/this.k)/17*180/PI;r.setAttribute('transform',`translate(${r.cx} -18) rotate(${f1(this.gr%360)})`)}
  const P=o=>[-1+7*cos(a+o),-18+7*sin(a+o)];this.biela.setAttribute('d',linea(P(0),P(PI)));
  [[this.l1,0],[this.l2,PI]].forEach(([l,o])=>{const [px,py]=P(o),x=px-2,y=py-6;l[0].setAttribute('d',linea(cad,dobla(...cad,x,y,20.4,19.8,1),[x,y]));this.pie(l,x,y,8+10*sin(a+o))});
  for(const b of [this.b1,this.b2]){const S=[0,-75],H=[22,-54];this.pon(b,...S,...H,dobla(...S,...H,16,15,-1))}}
}

// ── Los recorridos ──
let fondo=0,actores=[],escenas=new Map,campus=null,ancho=0,reloj=0,ultimo=0,marcha=false;
const azar=(a,b)=>a+Math.random()*(b-a);
// Al recolocar la escena (otro tamaño de ventana, la letra ya cargada) sigue la misma gente; al volver a la calle, otra
function monta(sigue){suelta();const antes=sigue?actores.map(a=>a.ve===1&&a.autor&&[a.autor,a.q]):[];actores=[];campus=document.querySelector('.campus');for(const [s] of escenas)if(!s.isConnected)escenas.delete(s);
 const dib=document.querySelector('.franja .dib svg');if(dib&&!quieto.matches){const id=dib.parentNode.dataset.e;empieza(dib,ESCENA[id]?id:'todo',true)}
 if(campus){campus.querySelectorAll('.gentio,:scope>.camino').forEach(e=>e.remove());const c=document.createElement('div');c.className='gentio';c.setAttribute('aria-hidden','true');campus.append(c);
  const R=campus.getBoundingClientRect(),r=e=>{const q=(typeof e==='string'?campus.querySelector(e):e).getBoundingClientRect();return{x:q.left-R.left,y:q.top-R.top,w:q.width,h:q.height,cx:q.left-R.left+q.width/2,b:q.bottom-R.top}};ancho=R.width;
  if(innerWidth>1100)calle(c,r);else filas(c,r);
  actores.forEach((a,i)=>{if(antes[i]){[a.autor,a.q]=antes[i];a.aspecto(FIGURAS.dibuja(a.q))}});
  for(const a of actores){for(let s=a.antes??0;s>0;s-=.1)a.avanza(.1);a.dibuja(ancho,0)}}
 if(!quieto.matches)arranca()}
// ── Los paseantes se pulsan ── Con el ratón basta señalarlos; con el dedo, un toque lo hace hablar y otro abre la página del autor
let quien=null,ficha=null,adios;
function llama(a){clearTimeout(adios);if(quien===a)return;suelta();if(!a.autor)return;quien=a;a.llamado=true;a.svg.classList.add('llamado');for(const b of actores)if(b!==a&&(b.par===a||a.par===b||(a.o.g==='habla'&&b.o.g==='habla')))b.espera=a;
 const e=ficha=document.createElement('a'),{h,n,d,c}=a.autor;e.className='bocadillo';e.href=h;e.tabIndex=-1;const p=document.createElement('p'),x=document.createElement('b'),y=document.createElement('span');x.textContent=n;y.textContent=c;p.append(d[0],x,d[1]);e.append(p,y);a.svg.parentNode.append(e);
 const w=e.offsetWidth,l=max(6,min(ancho-w-6,a.x-w/2));e.style.left=l+'px';e.style.top=a.py-116*a.k-e.offsetHeight-6+'px';e.style.setProperty('--pico',max(12,min(w-12,a.x-l))+'px');fija(a)}
function suelta(){clearTimeout(adios);const a=quien;if(!a)return;quien=null;a.llamado=false;a.svg.classList.remove('llamado');ficha.remove();for(const b of actores)if(b.espera===a)b.espera=null;fija(a)}
const fija=a=>{if(quieto.matches){a.avanza(0);a.dibuja(ancho,0)}};
const deja=ms=>{clearTimeout(adios);adios=setTimeout(suelta,ms)};
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const a=e.target.quien;if(a)llama(a);else if(e.target.closest?.('.bocadillo'))clearTimeout(adios);else if(quien)deja(450)});
const abreAutor=a=>{if(a.autor)location.hash=a.autor.h};
// El dedo se sigue de cuando toca a cuando se levanta: el paseante se mueve y el «click» puede caer ya en lo que hay detrás
let toque=null;document.addEventListener('pointerdown',e=>{const a=e.target.quien;toque=e.pointerType==='touch'&&a?{a,x:e.clientX,y:e.clientY,ya:quien===a}:null});document.addEventListener('pointercancel',()=>toque=null);
document.addEventListener('pointerup',e=>{const q=toque;if(!q||q.hecho)return;if(hypot(e.clientX-q.x,e.clientY-q.y)>12){toque=null;return}q.hecho=true;if(q.ya)abreAutor(q.a);else{llama(q.a);deja(9000)}});
document.addEventListener('click',e=>{if(toque?.hecho){toque=null;e.preventDefault();e.stopPropagation();return}const a=e.target.quien;if(a){llama(a);abreAutor(a)}else if(!e.target.closest?.('.bocadillo'))suelta()},true);
function pon(capa,k,ruta,antes,como={}){const a=new Persona(capa,k,ruta,como);a.antes=antes;actores.push(a);return a}
// Los sitios delante de las tres hojas del tablón: uno por persona, para que nadie tape a nadie
// Van en un sentido (1, a la derecha; -1, a la izquierda), y después de leer siguen hacia donde iban
function mira3(G){const libre=[1,1,1];return function*(y,sen){for(let n=0,ya=sen>0?-1:3;n<2;n++){const l=[0,1,2].filter(i=>libre[i]&&(i-ya)*sen>0);if(!l.length||(n&&Math.random()<.5))return;const i=ya=l[Math.floor(Math.random()*l.length)];libre[i]=0;yield{x:G.x+G.w*(.19+.31*i),y};yield{t:azar(4,8),v:'espalda'};libre[i]=1}}}
function calle(c,r){const A=r('.c1 .camino'),B=r('.c2 .camino'),w=A.h/.25,k=.27*w/102,W=ancho,m=.35*w,a=A.y+.232*w,a2=A.y+.212*w,b=B.y+.246*w,b2=B.y+.224*w,gx=r('.paso').cx,G=r('.tablon'),ed=[...campus.querySelectorAll('.c2 .ed')].map(r),pausa=(n,v,d,g)=>({t:n,v,d,g});
 // Quien pasa por delante del tablón se para a leer una hoja, o dos, si queda sitio delante de alguna
 const lee=mira3(G);
 // Sube del camino de abajo al de arriba por la escalinata, lee las novedades y sigue. Quien sube y quien baja van cada uno
 // por su derecha, para no atravesarse
 const sube=gx+.07*w,baja=gx-.07*w;fondo=.12*w;
 pon(c,k,function*(){yield{pon:[W+m,b2]};for(;;){yield{x:sube,y:b2};yield{x:sube,y:a};yield*lee(a,1);yield{x:W+m,y:a};yield pausa(azar(8,16));yield{pon:[W+m,b2]}}},38,{sinCarro:true});
 pon(c,k,function*(){yield{pon:[W+m,a2]};for(;;){yield*lee(a2,-1);yield{x:baja,y:a2};yield{x:baja,y:b};yield{x:-m,y:b};yield pausa(azar(8,16));yield{pon:[W+m,a2]}}},30,{sinCarro:true});
 // Se para a mirar un edificio y sigue
 pon(c,k,function*(){yield{pon:[-m,b]};for(;;){const v=ed[1+Math.floor(Math.random()*2)].cx;yield{x:v,y:b};yield pausa(azar(4,7),'espalda');yield{x:W+m,y:b};yield pausa(azar(4,10));yield{x:ed[5].cx,y:b};yield pausa(azar(4,7),'espalda');yield{x:-m,y:b};yield pausa(azar(4,10))}},16);
 // Dos que se encuentran, hablan y se despiden
 const cita=W*.055,aqui=[1,1],espera=function*(q,d){while(!aqui[q])yield pausa(.4,'lado',d)};pon(c,k,function*(){yield{pon:[cita-.14*w,a]};for(;;){yield*espera(1,1);yield pausa(34,'lado',1,'habla');aqui[0]=0;yield{x:-m,y:a};yield pausa(12);yield*espera(1,1);yield{x:cita-.14*w,y:a};aqui[0]=1}},0);
 pon(c,k,function*(){yield{pon:[cita+.16*w,a]};for(;;){yield*espera(0,-1);yield pausa(34,'lado',-1,'habla');aqui[1]=0;yield*lee(a,1);yield{x:W+m,y:a};yield pausa(azar(5,10));yield*lee(a,-1);yield{x:cita+.16*w,y:a};aqui[1]=1;yield pausa(1,'lado',-1)}},0);
 // Una persona adulta con una niña, al mismo paso
 const van=(dx)=>function*(){yield{pon:[W+m+dx,b2]};for(;;){yield{x:-m*2+dx,y:b2};yield pausa(10);yield{x:W+m+dx,y:b2};yield pausa(10)}},ad=pon(c,k,van(0),58,{sinCarro:true}),ni=pon(c,k,van(.2*w),58,{crio:true});ni.compas(ad);ni.par=ad;
 // Otros dos miran edificios, uno por cada camino y en sentido contrario al de arriba, en sitios donde no se para nadie más
 const uno=(...i)=>ed[i[Math.floor(Math.random()*i.length)]].cx,ar=[...campus.querySelectorAll('.c1 .ed')].map(r),b3=B.y+.235*w,a3=A.y+.222*w;
 pon(c,k,function*(){yield{pon:[W+m,b3]};for(;;){yield{x:uno(ed.length-1,ed.length-2),y:b3};yield pausa(azar(4,7),'espalda');yield{x:uno(0,3),y:b3};yield pausa(azar(4,7),'espalda');yield{x:-m,y:b3};yield pausa(azar(4,10));yield{x:W+m,y:b3};yield pausa(azar(4,10))}},30);
 pon(c,k,function*(){yield{pon:[-m,a3]};for(;;){yield{x:ar[1+Math.floor(Math.random()*3)].cx,y:a3};yield pausa(azar(4,7),'espalda');yield*lee(a3,1);yield{x:W+m,y:a3};yield pausa(azar(4,10));yield{x:-m,y:a3};yield pausa(azar(4,10))}},9);
 pon(c,k,function*(){yield{pon:[-m,b]};for(;;){yield pausa(azar(9,16));yield{x:W+m,y:b};yield pausa(azar(18,30));yield{x:-m,y:b}}},0,{bici:true})}
// La niña da pasos más cortos y más seguidos para ir a la par
Persona.prototype.compas=function(o){const f=o.k/this.k,av=this.avanza;this.avanza=function(dt){av.call(this,this.o.x===undefined||this.vuelta||this.llamado||this.espera||this.antesDe?dt:dt*f);if(this.o.x===undefined)this.t=min(this.t,this.o.t);this.z=o.z}};
// En el móvil y la tableta, un camino al pie de cada fila de edificios, y alguien en uno de cada dos
function filas(c,r){const y=[...new Set([...campus.querySelectorAll('.ed,.tablon')].map(e=>Math.round(r(e).b)))].sort((a,b)=>a-b).filter((v,i,l)=>!i||v-l[i-1]>20),W=ancho,k=.355/1,G=r('.tablon'),hojas=mira3(G);fondo=16;
 // Uno que va y viene por un camino; se para delante del tablón si está ahí y, si no, en su tramo, para no juntarse con otro
 const paseo=(v,z,[d,h],s,antes)=>pon(c,k,function*(){const X=[-30,W+30],hay=abs(G.b-v)<21;yield{pon:[X[z>0?0:1],s]};for(;;){if(hay)yield*hojas(s,z);else{yield{x:W*azar(d,h),y:s};yield{t:azar(2,5),v:'espalda'}}yield{x:X[z>0?1:0],y:s};yield pausaL(azar(3,9));if(hay)yield*hojas(s,-z);yield{x:X[z>0?0:1],y:s};yield pausaL(azar(3,9))}},antes);
 y.forEach((v,i)=>{campus.insertAdjacentHTML('beforeend',COSAS.camino);campus.lastElementChild.style.top=v-1+'px';const s=v+33;if(i===y.length-1&&i>1)pon(c,k,function*(){yield{pon:[-40,s]};for(;;){yield{x:W+40,y:s};yield pausaL(azar(5,9));yield{x:-40,y:s};yield pausaL(azar(5,9))}},3,{bici:true});
  else paseo(v,i%2?-1:1,[.36,.64],s,6+i*5)});
 // Hasta diez, los demás se reparten por los caminos y van al revés que el primero
 const n=y.length,faltan=max(0,10-n);for(let j=0;j<faltan;j++){const vuelta=Math.floor(j/n),resto=min(n,faltan-vuelta*n),i=Math.floor((j%n)*n/resto)%n;paseo(y[i],(i%2?1:-1)*(vuelta%2?-1:1),vuelta%2?[.76,.9]:[.1,.24],y[i]+33+(vuelta%2?-3:3),14+j*6)}
 c.remove();campus.append(c)}
const pausaL=t=>({t});

// ── Dentro de los edificios ── «q» maneja los dibujos: m, la mano de una figura; c, su cabeza; o, un objeto con clase o1, o2…
// «a» va de 0 a 1 al señalar el edificio y vuelve a 0 al dejarlo: todo empieza y acaba en el dibujo quieto
const S=(t,f,p=0)=>sin(2*PI*f*t+p),va=(t,...h)=>{const T=h[h.length-1][0],u=t%T;for(let i=1;i<h.length;i++)if(u<=h[i][0]){const e=suave((u-h[i-1][0])/(h[i][0]-h[i-1][0]));return h[i][1].map((v,j)=>mezcla(h[i-1][1][j],v,e))}return h[0][1]};
const ESCENA={
 organizar(q,t){const [y,m]=va(t,[0,[0,0]],[.4,[0,0]],[1.5,[-20,-20]],[2.3,[-20,-20]],[3,[-20,-8]],[4.6,[-20,-20]],[5,[-20,-20]],[6.1,[0,0]],[7,[0,0]]);q.o(1,`translate(0 ${y})`);q.m(0,1,0,m);q.c(0,-5+S(t,.3)*3);q.m(0,2,S(t,.4)*2,S(t,.5)*2)},
 participar(q,t){const g=(z)=>max(0,sin(2*PI*(.9*t+z)))**6,x=g(0),y=g(.45);q.m(0,1,S(t,1.1)*5,S(t,2.2)*3);q.m(0,2,0,x*5-2);q.o(1,`translate(0 ${x*4})`);q.m(1,1,-1,y*6-3);q.o(2,`translate(0 ${y*4})`);q.c(0,S(t,1.1)*4);q.c(1,S(t,.9)*5)},
 crear(q,t){const x=10*S(t,.45),y=6*S(t,.9)-3*S(t,.45);q.m(0,1,-x,y);q.o(1,`translate(${x} ${y})`);q.c(0,6+S(t,.45)*4);q.m(0,2,S(t,.2)*2,0)},
 ia(q,t){const [x,y]=va(t,[0,[0,0]],[1.4,[-9,-22]],[2.8,[5,-22]],[3.4,[-9,-10]],[4.8,[5,-10]],[6,[0,0]],[6.8,[0,0]]);q.m(0,1,-x,y);q.o(1,`translate(${x} ${y})`);q.c(0,-y*.25-2);q.m(0,2,S(t,.4)*2,S(t,.3)*2)},
 biblioteca(q,t){const [x,y,r]=va(t,[0,[0,0,0]],[.6,[0,0,0]],[1.4,[2,-14,0]],[2.2,[9,-13,14]],[4.2,[9,-13,14]],[5,[2,-14,0]],[5.9,[0,0,0]],[7,[0,0,0]]);q.m(0,1,-x/.92,y/.92);q.o(1,`translate(${x} ${y}) rotate(${r} 102 70)`);q.c(0,r*.5);const z=S(t,.16);q.c(1,4+z*3);q.m(1,1,S(t,.32)*1.5,z*1.5);q.o(2,`translate(${S(t,.32)*1.5} ${z*1.5})`)},
 direccion(q,t){const h=S(t,.17)>0?1:0;q.h0=mezcla(q.h0??1,h,.05);const a=q.h0,b=1-a;q.m(0,1,(S(t,.9)*5-3)*a,(-9+S(t,1.3)*5)*a);q.c(0,a*S(t,.9)*4+b*S(t,.35)*3);q.m(1,1,(S(t,.8)*5-3)*b,(-9+S(t,1.2)*5)*b);q.m(1,2,(S(t,.7)*4)*b,(-7+S(t,1)*4)*b);q.c(1,b*S(t,.8)*4+a*S(t,.4)*3)},
 matematicas(q,t){[[196,.42,5],[232,.36,4],[266,.5,6]].forEach(([x,f,g],i)=>q.o(i+1,`rotate(${S(t,f,i*.0)*g} ${x} -40)`));const an=(.5-.5*cos(2*PI*.22*t))*2.2*q.a,fx=206+24*cos(an),fy=124+5.5*sin(an),x=(fx-230)*.35,g=q.k('.o4');g.children[0].setAttribute('d',`M${f1(213+x)} 106L206 124M${f1(213+x)} 106L${f1(fx)} ${f1(fy)}`);g.children[1].setAttribute('cx',f1(213+x));q.m(0,1,x/q.a||0,0);q.c(0,5+S(t,.22)*2)},
 ciencias(q,t){const r=va(t,[0,[0]],[1,[9]],[1.4,[-6]],[1.8,[9]],[2.2,[-6]],[2.8,[0]],[4.4,[0]])[0];q.o(1,`rotate(${r} 162 96)`);q.m(0,1,r*.12,-abs(r)*.25);q.c(0,6);[3,4,5].forEach((n,i)=>{const u=(t*.6+i/3)%1;q.o(n,`translate(${S(t,.8,i*2)*2.5} ${8-u*26})`);q.k('.o'+n).style.opacity=mezcla(1,sin(PI*u),q.a)});
  const v=cos(2*PI*.14*t);q.o(2,`translate(${-15*S(t,.14)} ${S(t,.33)*4})`);const e=mezcla(1,max(-1,min(1,v*5)),q.a);q.k('.o2').style.cssText=`transform-box:fill-box;transform-origin:50% 50%;scale:${f1(e*10)/10||.1} 1`},
 tecnologia(q,t){const g=q.g=(q.g||0)+q.dt*q.a*46;q.fijo(1,`rotate(${f1(g)} 52 50)`);q.fijo(2,`rotate(${f1(-g*26/17)} 92 74)`);q.fijo(3,`rotate(${f1(-g*26/12)} 88 30)`);q.o(4,`translate(${S(t,.21)*9} ${S(t,.47)*5}) rotate(${S(t,.21,1.6)*4} 248 44)`);for(const n of [5,6])q.k('.o'+n).style.cssText=`transform-box:fill-box;transform-origin:50% 50%;scale:${f1(mezcla(1,.35+.65*abs(cos(t*38+n)),q.a)*100)/100} 1`;
  q.m(0,1,S(t,.7)*4,-abs(S(t,3.1))*3);q.m(0,2,S(t,.6,1)*4,-abs(S(t,2.7,1))*3);q.c(0,5+S(t,.3)*3)},
 lengua(q,t){const h=S(t,.22)>0?1:0;q.h0=mezcla(q.h0??1,h,.06);const a=q.h0,b=1-a;q.m(0,1,S(t,.9)*5*a,(S(t,1.3)*7-3)*a);q.m(0,2,S(t,.7)*4*a,-6*a);q.c(0,S(t,.9)*4*a+3*b);q.m(1,1,S(t,.8)*5*b,(S(t,1.2)*7-3)*b);q.m(1,2,S(t,.6)*4*b,-6*b);q.c(1,S(t,.8)*4*b+3*a);q.o(1,`translate(${88*-.05*a} ${60*-.05*a}) scale(${1+.05*a})`);q.o(2,`translate(${230*-.05*b} ${61*-.05*b}) scale(${1+.05*b})`)},
 sociales(q,t){const [x,y]=va(t,[0,[0,0]],[1.2,[0,-28]],[2.2,[-22,-20]],[3.4,[-30,-14]],[4.6,[-12,-24]],[5.8,[0,-28]],[6.8,[0,0]]);q.m(0,1,-x*.35,y*.6);q.c(0,-6);q.m(0,2,S(t,.4)*3,S(t,.5)*2);q.o(1,`rotate(${S(t,.3)*4} 262 66)`)},
 artes(q,t){const u=S(t,.42)*15,x=u*.99,y=u*.14;q.o(1,`translate(${x} ${y})`);q.m(1,1,-x,y);q.m(1,2,0,S(t,5)*1.2+va(t,[0,[0]],[1.8,[0]],[2.2,[12]],[4.5,[12]],[4.9,[5]],[6,[5]],[6.4,[0]],[7,[0]])[0]);q.c(1,S(t,.42)*5);const g=max(0,sin(2*PI*1.3*t))**4*4;q.o(6,`translate(${g} ${g*.5})`);q.m(0,1,-g,g*.5);q.c(0,4);for(const n of [2,3,4,5]){const v=(t*.22+n*.27)%1;q.o(n,`translate(${S(t,.35,n)*5} ${8-v*22})`);q.k('.o'+n).style.opacity=mezcla(1,sin(PI*v),q.a)}},
 estudiar(q,t){const r=S(t,.13);q.o(1,`translate(0 ${-155*.018*(r+1)}) scale(1 ${1+.018*(r+1)})`);const [x,y]=va(t,[0,[0,0]],[1.8,[11,1]],[2.2,[0,-2]],[4,[11,3]],[4.4,[0,0]],[5.6,[0,0]]);q.m(0,1,x+S(t,3.3)*1.3,y+S(t,4.1)*1.2);q.c(0,8+S(t,.2)*3);q.fijo(2,`rotate(${Math.floor(q.s=(q.s||0)+q.dt*(q.a>.02?1:0))*6} 186 40)`)},
 todo(q,t){const [x,y]=va(t,[0,[0,0]],[.8,[12,-26]],[1.8,[12,-26]],[2.6,[0,-4]],[4,[0,-4]],[4.8,[8,8]],[5.8,[8,8]],[6.6,[0,0]],[7.4,[0,0]]);q.m(0,1,x,y);q.c(0,y*.3);q.m(0,2,S(t,.5)*4,S(t,.4)*4)}};
function empieza(svg,id,siempre){if(quieto.matches||!ESCENA[id])return;let e=escenas.get(svg);if(!e){const cache={},figs=[...svg.querySelectorAll('.fig')],k=s=>cache[s]??=svg.querySelector(s);
  e={id,t:0,q:{a:0,dt:0,k,fijo:(n,v)=>k('.o'+n).setAttribute('transform',v),o:(n,v)=>k('.o'+n).setAttribute('transform',v.replace(/(translate|rotate|scale)\(([^)]*)\)/g,(_,f,z)=>{const p=z.trim().split(/\s+/).map(Number),a=e.q.a;return f==='rotate'?`rotate(${f1(p[0]*a)}${p.length>1?' '+p.slice(1).join(' '):''})`:f==='scale'?`scale(${p.map(v=>(1+(v-1)*a).toFixed(4)).join(' ')})`:`translate(${p.map(v=>(v*a).toFixed(2)).join(' ')})`})),
   m:(i,b,dx,dy)=>{const g=figs[i]?.querySelector(`:scope>.b${b}`);if(!g)return;const [x,y]=g.dataset.m.split(',').map(Number),a=e.q.a,X=x+dx*a,Y=y+dy*a;g.children[0].setAttribute('d',`M0-68Q${f1(X*.42-3)} ${f1((Y-68)/2+7)} ${f1(X)} ${f1(Y)}`);g.children[1].setAttribute('cx',f1(X));g.children[1].setAttribute('cy',f1(Y))},
   c:(i,g)=>figs[i]?.querySelector(':scope>.cz')?.setAttribute('transform',`rotate(${f1(g*e.q.a)} 0 -78)`)}};escenas.set(svg,e)}e.activa=true;e.siempre=siempre;arranca()}
const para=svg=>{const e=escenas.get(svg);if(e&&!e.siempre)e.activa=false};
const deEdificio=a=>a&&[a.querySelector('.escena svg'),a.hash.slice(1)];
let senalado=null;function senala(a){if(a===senalado)return;if(senalado)para(deEdificio(senalado)[0]);senalado=a;if(a)empieza(...deEdificio(a))}
document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')senala(e.target.closest?.('.ed')||null)});document.addEventListener('focusin',e=>{if(e.target.matches('.ed:focus-visible'))senala(e.target)});
// Sin ratón se anima el edificio que queda en medio de la pantalla
let esp;const enMedio=()=>{if(!sinRaton.matches||!campus?.isConnected)return;const X=innerWidth/2+(Math.floor(scrollY/90)%2?40:-40),Y=innerHeight*.52;let m=null,D=1e9;for(const a of campus.querySelectorAll('.ed')){const r=a.getBoundingClientRect(),d=hypot(r.left+r.width/2-X,(r.top+r.height/2-Y)*1.6);if(d<D){D=d;m=a}}senala(m)};
addEventListener('scroll',()=>{clearTimeout(esp);esp=setTimeout(enMedio,160)},{passive:true});

// ── La marcha ──
// En un equipo que va justo (menos de 40 cuadros por segundo) se paran las nubes, los árboles y las estrellas, y la gente sigue
let lentos=0,vistos=0;const mide=ms=>{if(ms>250||document.documentElement.classList.contains('sobrio'))return;vistos++;if(ms>25)lentos++;if(vistos===60){if(lentos>24)document.documentElement.classList.add('sobrio');vistos=lentos=0}};
function cuadro(ahora){if(quieto.matches){marcha=false;return}mide(ahora-ultimo);const dt=min(.05,(ahora-ultimo)/1000);ultimo=ahora;reloj+=dt;
 if(campus?.isConnected&&!document.body.matches(':has(dialog[open])')){const R=campus.getBoundingClientRect();for(const a of actores){a.avanza(dt);const y=a.y+R.top;if(y>-60&&y<innerHeight+130)a.dibuja(ancho,reloj)}}
 for(const [svg,e] of escenas){if(!svg.isConnected){escenas.delete(svg);continue}e.t+=dt;e.q.dt=dt;e.q.a=max(0,min(1,e.q.a+(e.activa?dt*1.8:-dt*2.6)));ESCENA[e.id](e.q,e.t);if(!e.activa&&e.q.a===0)escenas.delete(svg)}
 if(!quieto.matches&&((campus?.isConnected&&actores.length)||escenas.size))requestAnimationFrame(cuadro);else marcha=false}
function arranca(){if(marcha||quieto.matches)return;marcha=true;ultimo=performance.now();requestAnimationFrame(cuadro)}
let re,anchoV=innerWidth;const remonta=()=>{clearTimeout(re);re=setTimeout(()=>{if(campus?.isConnected)monta(true)},180)};addEventListener('resize',()=>{if(innerWidth!==anchoV||innerWidth>1100){anchoV=innerWidth;remonta()}});document.fonts?.ready.then(remonta);
// Al pedir que nada se mueva, cada cual se queda donde está, sin dejar un giro a medias; al quitarlo, sigue desde ahí
quieto.addEventListener('change',()=>{if(quieto.matches)for(const a of actores){if(a.vuelta){a.vuelta=null;a.ensena(a.vista)}a.de=null;a.dibuja(ancho,reloj)}else if(campus?.isConnected&&actores.length)arranca();else monta(true)});
return {monta(){senalado=null;monta();enMedio()},remonta,get gente(){return actores},senala}})();
