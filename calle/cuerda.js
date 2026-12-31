// SPDX-License-Identifier: AGPL-3.0-or-later
// La cuerda corta: la tela de buscar, las etiquetas de los filtros y la mochila de «Mi lista»
const Cuerda=(()=>{const $=s=>document.querySelector(s),quieto=ACCESIBLE.CALMA;
const TIPOS=['v','p','s','i'],GIRO=[27,9,-9,-27];
const etiqueta=(f,i)=>`<g class="et e-${f}" transform="rotate(${GIRO[i]} 32 7)"><path class="hilo" d="M32 7V19"/><path class="carton" d="M27 17H37L41 22V49Q41 51 39 51H25Q23 51 23 49V22z"/><circle class="agu" cx="32" cy="22.500" r="2"/><path class="raya" d="M27.500 31H36.500M27.500 36.500H36.500M27.500 42H33"/></g>`;
$('#bf').insertAdjacentHTML('afterbegin',`<svg class="manojo" viewBox="0 0 64 60" aria-hidden="true"><path class="gancho" d="M32 0V4"/>${TIPOS.map(etiqueta).join('')}<circle class="aro" cx="32" cy="7" r="4"/></svg>`);
$('.bot').insertAdjacentHTML('afterbegin',`<svg class="mochila" viewBox="0 0 60 60" aria-hidden="true"><path class="gancho" d="M30 0V5"/><g class="dentro"><path class="h1" d="M19 24L17 9L29 7L31 24z"/><path class="h2" d="M29 24L31 6L43 9L41 24z"/><path class="lapiz" d="M25 22V7L27 3L29 7V22z"/></g><path class="asa" d="M24 18V11Q24 5 30 5T36 11V18"/><g class="bolsa"><path class="tira" d="M13 28Q6 33 9 48M47 28Q54 33 51 48"/><path class="cuerpo" d="M13 31Q13 16 30 16T47 31V50Q47 57 40 57H20Q13 57 13 50z"/><path class="solapa" d="M13 31Q13 16 30 16T47 31V33Q30 40 13 33z"/><path class="bolsillo" d="M18 42H42V50Q42 54 38 54H22Q18 54 18 50z"/><path class="cierre" d="M18 43H42M30 35V39"/></g></svg>`);
// En la portada ancha, la soga va por encima del tablón de novedades, entre dos postes clavados en la hierba, a los lados del
// tablón y sin tocar los edificios. En lo demás, entre dos postes clavados al pie de la cabecera
function tiende(){const c=$('.cuerda'),b0=document.body,r0=document.documentElement.style,eds=[...document.querySelectorAll('.c1 .ed')],alta=b0.classList.contains('portada')&&innerWidth>1100&&eds.length>1;b0.classList.toggle('en-tejado',alta);let pie;
 if(alta){const Y=$('.cab').getBoundingClientRect(),t=eds.slice(-2).map(e=>({x:e.offsetLeft+e.offsetParent.getBoundingClientRect().left,w:e.offsetWidth,y:e.getBoundingClientRect().bottom-e.offsetHeight+e.querySelector('.cuerpo').offsetTop-Y.top,s:e.getBoundingClientRect().bottom-Y.top})),w=eds[0].offsetWidth,G=$('.tablon').getBoundingClientRect(),x1=t[1].x+t[1].w+w*.13,x2=G.right+G.left-x1,R=$('.bot .colg'),y=Math.min(t[0].y-w*.33-20,G.top-Y.top-$('.bot').offsetTop-R.offsetTop-R.offsetHeight-4);
  c.style.cssText=`left:${x1-7}px;width:${x2-x1+14}px;top:${y}px`;pie=[t[1].s-y,t[1].s-y];r0.setProperty('--suelo',pie[0]+'px');r0.setProperty('--fy',y+c.offsetHeight+8+'px');r0.setProperty('--fx',Math.max(12,innerWidth-x2-w*.4)+'px')}
 else{c.style.cssText='';const g=$('#entrada .total');if(g)r0.setProperty('--hs',g.offsetTop+g.offsetHeight*.82+'px')}
 const W=c.offsetWidth,H=c.offsetHeight;if(!W)return;pie??=[H+6,H+6];
 const caja=e=>({a:e.offsetLeft,b:e.offsetLeft+e.offsetWidth,m:e.offsetLeft+e.offsetWidth/2,y:e.offsetTop}),b=caja($('.busca')),f=caja($('#bf')),m=caja($('.bot')),y0=b.y-5,P=[[7,y0],[b.a+4,b.y+1],[b.b-4,b.y+1,6],[f.m,f.y+1],[m.m,m.y+2],[W-7,y0]];
 const d=P.slice(1).reduce((d,[x,q,k],i)=>{const [a,w]=P[i];return d+`Q${(a+x)/2} ${(q+w)/2+(k??Math.min(7,(x-a)*.045))} ${x} ${q}`},`M7 ${y0}`),z=`M7 ${y0-5}V${pie[0]}M${W-7} ${y0-5}V${pie[1]}`;
 document.querySelectorAll('.soga path').forEach((e,i)=>e.setAttribute('d',i<2?z:d))}
let antes=null;
function mochila(n){const m=$('.bot');m.dataset.n=n>7?3:n>2?2:n?1:0;if(antes!==null&&n>antes&&!quieto.matches)setTimeout(()=>$('.mochila').animate([{transform:'none'},{transform:'translateY(3px) rotate(-5deg)'},{transform:'rotate(4deg)'},{transform:'rotate(-2deg)'},{transform:'none'}],{duration:700}),520);antes=n}
const etiquetas=F=>TIPOS.forEach(f=>$('.e-'+f).classList.toggle('puesta',F[f].size>0));
// El recurso apuntado, como una hoja que vuela hasta la mochila
function alaMochila(b){if(quieto.matches)return;const a=b.getBoundingClientRect(),z=$('.bot').getBoundingClientRect(),h=document.createElement('i');h.className='hoja';h.style.cssText=`left:${a.left+a.width/2-11}px;top:${a.top+a.height/2-14}px`;(b.closest('dialog[open]')||document.body).append(h);
 const x=z.left+z.width/2-a.left-a.width/2,y=Math.max(z.top,0)+16-a.top-a.height/2;h.animate([{transform:'none',opacity:1},{transform:`translate(${x*.45}px,${y*.62-60}px) rotate(-22deg)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y}px) rotate(12deg) scale(.45)`,opacity:.9}],{duration:620,easing:'cubic-bezier(.4,.1,.6,1)'}).onfinish=()=>h.remove()}
addEventListener('load',tiende);document.fonts?.ready.then(tiende);
return {tiende,mochila,etiquetas,alaMochila}})();
