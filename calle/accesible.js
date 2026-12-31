// SPDX-License-Identifier: AGPL-3.0-or-later
// Las opciones de accesibilidad de la calle (ADR 0010): tamaño del texto, espacio y movimiento. Las abre el globo del cielo, que
// lleva también a la lista, la versión más sencilla de leer.
// Se guardan en el navegador, solo lo que no es lo normal, y index.html las aplica antes de pintar
const ACCESIBLE=(()=>{const R=document.documentElement,mq=matchMedia('(prefers-reduced-motion:reduce)'),oyen=[],$=s=>document.querySelector(s);
// Quien se mueve mira «CALMA.matches», que une lo que pide el sistema y lo elegido aquí
const CALMA={get matches(){return mq.matches||!!R.dataset.calma},addEventListener(_,f){oyen.push(f);mq.addEventListener('change',f)}};
const GLOBO='<svg viewBox="0 0 48 62" aria-hidden="true"><path d="M17 41L20 51M31 41L28 51" stroke="#6d4a2f" stroke-width="1.500"/><path d="M24 1C10 1 2 11 2 22C2 32 11 37 16 43H32C37 37 46 32 46 22C46 11 38 1 24 1z" fill="#24506b"/><path d="M24 1C10 1 2 11 2 22C2 32 11 37 16 43H20C12 32 9 12 24 1z" fill="#3b7da0"/><path d="M15.500 42H32.500V45H15.500z" fill="#f4cf6a"/><path d="M18 51H30L29 60H19z" fill="#b5793f"/><path d="M17.500 50H30.500V52.500H17.500z" fill="#8a5a2c"/><circle cx="24" cy="10" r="3.600" fill="#fff"/><path d="M13.500 17L24 18.500L34.500 17M24 18.500V26M24 26L19 36M24 26L29 36" fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const IC={espacio:'<path d="M3 5h18M3 12h18M3 19h18"/><path d="M3 5h.01M21 19h.01"/>',lista:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',calma:'<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>'};
const cambio={};
function pon(k,v){if(v)R.dataset[k]=v;else delete R.dataset[k];const a={};for(const x of ['letra','espacio','calma'])if(R.dataset[x])a[x]=R.dataset[x];try{Object.keys(a).length?localStorage.calleAccesible=JSON.stringify(a):delete localStorage.calleAccesible}catch{}
 marca();if(k==='calma')oyen.forEach(f=>f());else cambio.f?.()}
function marca(){for(const b of document.querySelectorAll('#acc [data-letra-n]'))b.setAttribute('aria-pressed',(R.dataset.letra||'')===b.dataset.letraN);for(const b of document.querySelectorAll('#acc [data-a]'))b.setAttribute('aria-checked',!!R.dataset[b.dataset.a])}
function textos(){const n=T('acc');$('#ba').innerHTML=GLOBO;$('#ba').title=n;$('#ba').setAttribute('aria-label',n);
 $('#acc').innerHTML=`<h2>${n}</h2><p id="acc-l">${T('acc_letra')}</p><div role="group" aria-labelledby="acc-l">${['','1','2','3'].map((v,i)=>`<button data-letra-n="${v}" title="${T('acc_l'+i)}" aria-label="${T('acc_l'+i)}">A</button>`).join('')}</div>${['espacio','calma'].filter(k=>k!=='calma'||!mq.matches).map(k=>`<button role="switch" data-a="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg><span>${T('acc_'+k)}</span><i aria-hidden="true"></i></button>`).join('')}<a href="../?vista=catalogo"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.lista}</svg><span>${T('en_lista')}</span></a>`;marca()}
function abre(v){const p=$('#acc'),b=$('#ba');if(p.hidden===!v)return;p.hidden=!v;b.setAttribute('aria-expanded',v);if(v){const r=b.getBoundingClientRect(),c=$('.cab').getBoundingClientRect();p.style.top=r.bottom-c.top+8+'px'}}
document.addEventListener('click',e=>{const x=e.target,b=x.closest?.('#acc button');if(x.closest?.('#ba'))return abre($('#acc').hidden);if(b){if('letraN' in b.dataset)pon('letra',b.dataset.letraN);else pon(b.dataset.a,R.dataset[b.dataset.a]?'':'1');return}if(!x.closest?.('#acc'))abre(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#acc').hidden){abre(false);$('#ba').focus()}});
// La chincheta de las fichas va donde acaba el tejadillo, que con el texto grande es más alto
const ro=new ResizeObserver(l=>{for(const {target:f} of l)f.parentNode?.style.setProperty('--chin',f.offsetHeight+1+'px')});for(const d of document.querySelectorAll('dialog'))new MutationObserver(()=>{ro.disconnect();const f=d.querySelector('.fc');if(f)ro.observe(f)}).observe(d,{childList:true});
return {CALMA,textos,cambio}})();
