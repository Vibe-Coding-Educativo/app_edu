// SPDX-License-Identifier: AGPL-3.0-or-later
// La cuerda entre dos postes: la pancarta de buscar, las etiquetas de los filtros y la mochila de «Mi lista»
const Cuerda=(()=>{const $=s=>document.querySelector(s),quieto=matchMedia('(prefers-reduced-motion:reduce)');
const TIPOS=['v','p','s','i'],GIRO=[27,9,-9,-27];
const etiqueta=(f,i)=>`<g class="et e-${f}" transform="rotate(${GIRO[i]} 32 7)"><path class="hilo" d="M32 7V19"/><path class="carton" d="M27 17H37L41 22V49Q41 51 39 51H25Q23 51 23 49V22z"/><circle class="agu" cx="32" cy="22.500" r="2"/><path class="raya" d="M27.500 31H36.500M27.500 36.500H36.500M27.500 42H33"/></g>`;
$('#bf').insertAdjacentHTML('afterbegin',`<svg class="manojo" viewBox="0 0 64 60" aria-hidden="true"><path class="gancho" d="M32 0V4"/>${TIPOS.map(etiqueta).join('')}<circle class="aro" cx="32" cy="7" r="4"/></svg>`);
$('.bot').insertAdjacentHTML('afterbegin',`<svg class="mochila" viewBox="0 0 60 60" aria-hidden="true"><path class="gancho" d="M30 0V5"/><g class="dentro"><path class="h1" d="M19 24L17 9L29 7L31 24z"/><path class="h2" d="M29 24L31 6L43 9L41 24z"/><path class="lapiz" d="M25 22V7L27 3L29 7V22z"/></g><path class="asa" d="M24 18V11Q24 5 30 5T36 11V18"/><g class="bolsa"><path class="tira" d="M13 28Q6 33 9 48M47 28Q54 33 51 48"/><path class="cuerpo" d="M13 31Q13 16 30 16T47 31V50Q47 57 40 57H20Q13 57 13 50z"/><path class="solapa" d="M13 31Q13 16 30 16T47 31V33Q30 40 13 33z"/><path class="bolsillo" d="M18 42H42V50Q42 54 38 54H22Q18 54 18 50z"/><path class="cierre" d="M18 43H42M30 35V39"/></g></svg>`);
// La soga pasa por los dos postes y por cada cosa que cuelga, y entre medias cae un poco
function tiende(){const c=$('.cuerda'),R=c.getBoundingClientRect();if(!R.width)return;const b=$('.busca'),pt=e=>e.offsetLeft+e.offsetWidth/2,y=9;
 const P=[[7,6],[b.offsetLeft+11,y+3],[b.offsetLeft+b.offsetWidth-11,y+3],[pt($('#bf')),y+1],[pt($('.bot')),y+2],[R.width-7,6]];
 let d=`M${P[0]}`;for(let i=1;i<P.length;i++){const [x,q]=P[i],[a,w]=P[i-1];d+=`Q${(a+x)/2} ${(q+w)/2+Math.min(7,(x-a)*.045)} ${x} ${q}`}
 document.querySelectorAll('.soga path').forEach(e=>e.setAttribute('d',d));
 const s=document.documentElement.style;s.setProperty('--p1',R.left+7+'px');s.setProperty('--p2',R.right-7+'px');s.setProperty('--py',R.top+scrollY+'px')}
let antes=null;
function mochila(n){const m=$('.bot');m.dataset.n=n>7?3:n>2?2:n?1:0;if(antes!==null&&n>antes&&!quieto.matches)setTimeout(()=>$('.mochila').animate([{transform:'none'},{transform:'translateY(3px) rotate(-5deg)'},{transform:'rotate(4deg)'},{transform:'rotate(-2deg)'},{transform:'none'}],{duration:700}),520);antes=n}
const etiquetas=F=>TIPOS.forEach(f=>$('.e-'+f).classList.toggle('puesta',F[f].size>0));
// El recurso apuntado, como una hoja que vuela hasta la mochila
function alaMochila(b){if(quieto.matches)return;const a=b.getBoundingClientRect(),z=$('.bot').getBoundingClientRect(),h=document.createElement('i');h.className='hoja';h.style.cssText=`left:${a.left+a.width/2-11}px;top:${a.top+a.height/2-14}px`;(b.closest('dialog[open]')||document.body).append(h);
 const x=z.left+z.width/2-a.left-a.width/2,y=Math.max(z.top,0)+16-a.top-a.height/2;h.animate([{transform:'none',opacity:1},{transform:`translate(${x*.45}px,${y*.62-60}px) rotate(-22deg)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y}px) rotate(12deg) scale(.45)`,opacity:.9}],{duration:620,easing:'cubic-bezier(.4,.1,.6,1)'}).onfinish=()=>h.remove()}
addEventListener('load',tiende);document.fonts?.ready.then(tiende);
return {tiende,mochila,etiquetas,alaMochila}})();
