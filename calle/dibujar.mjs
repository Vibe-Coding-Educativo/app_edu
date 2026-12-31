// SPDX-License-Identifier: AGPL-3.0-or-later
// Los dibujos de la calle (ADR 0008). «node calle/dibujar.mjs» escribe calle/dibujos.js.
// Dibujos propios del campus de frente. Interiores de 320 × 180 (suelo en y=160); fachadas de 200 de ancho.
const R=(x,y,w,h,f,rx=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${rx?` rx="${rx}"`:''} ${o}/>`;
const C=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const E=(x,y,a,b,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const L=(d,s,w=2,o='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const X=(x,y,s,t,f,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" font-family="Lexend, sans-serif" font-weight="700" ${o}>${t}</text>`;
const G=(t,d)=>`<g transform="${t}">${d}</g>`,N=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// Lo que se mueve lleva una clase (o1, o2…), que busca movimiento.js
const M=(k,d)=>`<g class="${k}">${d}</g>`;
const osc=(c,f=.8)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
const p1='#f3c7a2',p2='#c98d62',p3='#8a573a',p4='#e2ab82';
// Figura de perfil, mira a la derecha (d=1) o a la izquierda (d=-1); mide 102. m: mano; m2: la otra
export function fig({x,y=160,s=1,d=1,piel=p1,pelo='#3b2a25',corte='corto',ropa='#d8604c',pant='#38456b',m=[14,-46],m2,sent=0,gafas=0,barba=0,mas=''}){
 const brazo=(q,c,k)=>{const [a,b]=q,cx=a*.42-3,cy=(b-68)/2+7;return `<g class="${k}" data-m="${a},${b}">${L(`M0-68Q${cx} ${cy} ${a} ${b}`,c,8)+C(a,b,4.2,piel)}</g>`};
 const pierna=sent?L('M-1-40H23V-5',osc(pant),10)+L('M-1-39H20V-5',pant,10)+R(15,-6,17,6,'#2a2f45',3):L('M-3-42L-8-5',osc(pant),9.5)+L('M2-42L6-5',pant,9.5)+R(-13,-6,15,6,'#2a2f45',3)+R(1,-6,16,6,'#2a2f45',3);
 return `<g class="fig" data-d="${s*d}" transform="translate(${x} ${y}) scale(${s*d} ${s})">${m2?brazo(m2,osc(ropa,.7),'b2'):''}${pierna}${tronco(piel,ropa)}${M('cz',cabeza({piel,pelo,corte,gafas,barba}))}${mas}${brazo(m,osc(ropa,.86),'b1')}</g>`}
const tronco=(piel,ropa)=>R(-3,-81,8,9,osc(piel,.88))+P('M-11-38C-14-56-13-76-1-77C10-77 12-60 11-38z',ropa);
const cabeza=({piel,pelo,corte,gafas,barba})=>{const cor0=P('M13-95C10-106-8-107-11-94C-12-87-10-83-7-81C-7-88-3-92 3-93C8-94 10-96 13-95z',pelo);
 const pel={corto:cor0,largo:P('M13-95C10-107-9-107-12-94C-14-82-15-72-12-64C-6-62-3-66-4-74C-6-84-3-92 3-93C8-94 10-96 13-95z',pelo),moño:C(-10,-102,6,pelo)+cor0,
  rizo:[[-9,-86],[-11,-94],[-7,-101],[1,-104],[8,-101],[-4,-95]].map(q=>C(...q,6.5,pelo)).join(''),coleta:P('M-9-96C-22-97-23-82-19-74C-15-78-14-86-8-89z',pelo)+cor0,
  velo:P('M12-98C6-109-11-107-13-93C-14-80-16-70-13-62H9C8-70 3-76 3-82C1-90 4-95 12-98z',pelo)}[corte];
 return C(2,-89,11,piel)+P('M12-91L16-86L11-85z',piel)+C(8,-90,1.4,'#2a2f45')+L('M7-83.5q2 1.6 4 .4','#9c4a3c',1.4)+(barba?P('M12-85C13-76 2-75-4-81L-2-86C3-82 7-85 12-85z',pelo):'')+pel+(corte==='velo'||corte==='largo'?'':C(-2,-88,2.4,osc(piel,.88)))+
  (gafas?`<g fill="none" stroke="#2a2f45" stroke-width="1.2"><circle cx="8" cy="-90" r="3.8"/><path d="M4-90H-2"/></g>`:'')};
// La gente que pasea: el cuerpo y la cabeza en las tres vistas. Las piernas y los brazos los pone movimiento.js en cada paso
const pasea=({piel=p1,pelo='#3b2a25',corte='corto',ropa,pant='#38456b',gafas=0,barba=0,mochila=0,bolsa=0,s=1})=>{const q={piel,pelo,corte,ropa,pant,gafas,barba};
 const t2=R(-4,-81,8,9,osc(piel,.88))+P('M-13-38C-15-56-16-75-6-77H6C16-75 15-56 13-38z',ropa),largo=corte==='largo'||corte==='velo';
 const pe=C(0,-91,11.5,pelo)+R(-10,-91,20,8,pelo,4),deEsp={moño:C(0,-104,6,pelo),rizo:[-9,-3,4,10].map((v,i)=>C(v,-97-(i%2)*5,6,pelo)).join('')+C(-10,-88,5,pelo)+C(10,-88,5,pelo),coleta:P('M-4-95Q-7-74 0-68Q7-74 4-95z',osc(pelo,.8))}[corte]||'';
 const cara=C(0,-89,11,piel)+C(-4,-89,1.4,'#2a2f45')+C(4,-89,1.4,'#2a2f45')+L('M-3-83q3 2.400 6 0','#9c4a3c',1.4)+(barba?P('M-10-87C-10-74 10-74 10-87C6-81-6-81-10-87z',pelo):'')+(gafas?`<g fill="none" stroke="#2a2f45" stroke-width="1.2"><circle cx="-4" cy="-89" r="3.600"/><circle cx="4" cy="-89" r="3.600"/></g>`:'')+P('M-12-88C-14-106 14-106 12-88C9-96 3-98-2-97C-7-96-10-94-12-88z',pelo)+(corte==='moño'?C(0,-105,5.5,pelo):'')+(corte==='rizo'?[-10,-4,4,10].map((v,i)=>C(v,-97-(i%3?5:0),5.5,pelo)).join(''):'');
 return {piel,ropa,pant,s,lado:(mochila?R(-21,-74,12,28,mochila,4)+R(-19,-60,7,12,osc(mochila,.85),2):'')+tronco(piel,ropa)+(mochila?L('M-7-76Q2-66-5-52',osc(mochila,.75),3):'')+cabeza(q)+(bolsa?L('M4-77L-9-46',osc(bolsa,.7),2)+R(-16,-48,15,13,bolsa,2):''),
  espalda:(largo?P('M-12-92V-64Q0-58 12-64V-92z',pelo):'')+t2+(mochila?R(-11,-75,22,30,mochila,5)+R(-8,-60,16,12,osc(mochila,.85),3):'')+C(-11,-88,2.4,piel)+C(11,-88,2.4,piel)+pe+(largo?P('M-12-92V-66Q0-60 12-66V-92z',pelo):'')+deEsp,
  frente:(largo?P('M-13-92V-64Q0-58 13-64V-92z',pelo):'')+t2+(mochila?L('M-8-76V-54M8-76V-54',mochila,3.5):'')+C(-11,-88,2.4,piel)+C(11,-88,2.4,piel)+cara}};
const sala=(a,b,s)=>R(0,0,320,180,a)+R(0,118,320,42,b)+R(0,117,320,2,'#ffffff66')+R(0,160,320,20,s);
const colg=(x,h)=>L(`M${x} 0V${h}`,'#4b4f63',1.5)+P(`M${x-13} ${h+9}A13 11 0 0 1 ${x+13} ${h+9}z`,'#f4a63a')+C(x,h+10,3.5,'#fff6d0')+`<path class="haz" d="M${x-12} ${h+10}L${x-60} 160H${x+60}L${x+12} ${h+10}z" fill="#ffeeb0"/>`;
const tabla=(x,y,w,c='#d7a46c')=>L(`M${x+10} ${y+4}L${x+3} 160M${x+w-10} ${y+4}L${x+w-3} 160`,osc(c,.7),4)+R(x,y,w,6,c,2);
const maceta=(x,y,s=1)=>G(`translate(${x} ${y}) scale(${s})`,N(5,i=>P(`M0-16Q${-26+i*13} ${-34-(i%2)*8} ${-20+i*10} ${-50-(i===2?14:0)}Q${-6+i*4}-34 0-16z`,i%2?'#4e9a62':'#6bb478'))+P('M-10-18H10L7 0H-7z','#f2ead8'));
const S={};
S.organizar=sala('#fff0c9','#f4dca0','#b98d5a')+colg(262,14)+
 R(24,16,150,84,'#fff',4,'stroke="#d3b478" stroke-width="3"')+N(3,k=>R(32+k*47,23,41,9,['#ef8d5a','#5aa1c9','#6bb478'][k],2)+N(k===1?2:3,f=>G(`rotate(${(k+f)%2?3:-3} ${50+k*47} ${46+f*20})`,R(35+k*47,38+f*20,16,15,['#ffd95a','#f7a8b8','#a9dcc4'][(k+f)%3])+(f%2?'':k===2&&f===2?M('o1',R(148,78,16,15,'#ffd95a')):R(54+k*47,38+f*20,16,15,['#a9d4ee','#ffd95a','#f7a8b8'][(k+f)%3])))))+
 fig({x:196,d:-1,ropa:'#3f8f8a',corte:'moño',piel:p2,m:[33,-78],m2:[12,-46]})+tabla(214,124,94)+
 R(224,100,20,3,'#8a5a3a',1)+P('M226 103H242C242 111 236 112 236 113C236 114 242 115 242 122H226C226 115 232 114 232 113C232 112 226 111 226 103z','#d8f0f7')+P('M229 106H239C238 110 234 112 234 113L238 121H230L234 113C233 111 230 110 229 106z','#ef8d5a')+R(224,121,20,3,'#8a5a3a',1)+
 N(3,i=>R(262,114-i*8,36,7,['#5aa1c9','#6bb478','#ef8d5a'][i],2)+R(268,116-i*8,14,3,'#ffffffaa'));
S.participar=sala('#dccdf4','#c3aeea','#7f66b0')+L('M0 10Q80 38 160 12Q240 38 320 10','#6a4fa8',2)+N(11,i=>{const x=14+i*29,y=14+12*Math.sin(((x%160)/160)*3.14);return P(`M${x-8} ${y}H${x+8}L${x} ${y+15}z`,['#ffd95a','#ef6f61','#5cc0b0','#fff'][i%4])})+
 R(112,46,96,48,'#3a2c66',6)+X(138,79,26,'3',"#ffd95a",'text-anchor="middle"')+X(160,77,20,':','#fff','text-anchor="middle"')+X(182,79,26,'2','#8fe3d2','text-anchor="middle"')+
 fig({x:74,d:1,ropa:'#ef6f61',corte:'rizo',piel:p3,m:[18,-112],m2:[24,-52]})+fig({x:246,d:-1,ropa:'#2f9c8c',corte:'coleta',pelo:'#a4552d',m:[26,-52],m2:[8,-50]})+
 [[84,'#ffd95a'],[202,'#8fe3d2']].map(([x,c])=>P(`M${x-2} 112H${x+36}L${x+31} 160H${x+3}z`,'#5a4396')+M(x===84?'o1':'o2',E(x+17,106,10,5,c))+R(x-5,107,44,6,'#fff',2)+R(x+8,122,18,18,c,9)).join('')+maceta(296,160,.8);
S.crear=sala('#ffe0d0','#f8c2a8','#a86b50')+
 R(20,14,120,86,'#fffaf0',3,'stroke="#d98a6a" stroke-width="3"')+R(29,23,46,32,'#f6b26b')+P('M29 55L46 36L57 48L63 42L75 55z','#c9684a')+N(4,i=>R(82,25+i*8,i===3?28:48,4,'#d9c5b8',2))+R(29,64,46,26,'#a9d4ee')+C(52,77,8,'#fff')+P('M50 73L56 77L50 81z','#c9684a')+R(82,64,48,26,'#d5ecc6')+L('M88 77l5 5 10-11M108 73H124M108 82H120','#4e9a62',3)+
 G('translate(222 150)',L('M-34 10L30-62M34 10L-10-40','#8d5a3c',5)+P('M-52-24L26-78L34-66L-44-12z','#e0a876')+P('M-38-28L12-63L20-52L-30-17z','#fff')+L('M-26-26Q-10-44 2-34T12-50','#5aa1c9',2.5))+
 fig({x:262,d:-1,ropa:'#46628f',corte:'corto',pelo:'#8f8a88',barba:1,gafas:1,m:[34,-62],m2:[12,-46],mas:''})+M('o1',L('M226 96L236 86','#ef6f61',4))+
 N(4,i=>R(286+i*7,100-(i%2)*10,6,60+(i%2)*10,['#fff','#f6b26b','#a9d4ee','#d5ecc6'][i],3)+E(289+i*7,100-(i%2)*10,3,2,'#c9a48f'))+colg(180,8);
S.ia=sala('#dfe3fb','#c3caf3','#5d64a4')+
 R(22,16,88,82,'#fff',7)+R(120,16,88,82,'#fff',7)+[22,120].map((x,k)=>R(x+9,25,k?34:46,8,k?'#f4a63a':'#5a62c0',4)+N(5,i=>R(x+9,41+i*9,[66,58,70,46,62][(i+k*2)%5],4,(k&&i===2)?'#f7a08f':'#cfd5ef',2))).join('')+
 C(98,90,12,'#3f9c68')+L('M92 90l4 5 8-9','#fff',3)+C(196,90,12,'#e8883a')+X(196,96,16,'?','#fff','text-anchor="middle"')+
 fig({x:244,d:-1,ropa:'#f4a63a',corte:'velo',pelo:'#2f7f8f',piel:p4,m:[34,-70],m2:[8,-46],mas:''})+M('o1',G('translate(204 86)',L('M4 4L12 13','#5b4a3a',5)+C(-4,-5,11,'#ffffff99','stroke="#5b4a3a" stroke-width="3"')))+
 tabla(20,130,150,'#a9b1de')+R(40,113,44,16,'#fff',2)+L('M46 119H76M46 124H66','#9aa3d4',2)+P('M112 130V116H126V130z','#ef6f61')+L('M126 119q7 1 5 6t-5 2','#ef6f61',2.5)+maceta(292,160,1.1);
const lom=(x,y,n,k)=>{let q=x;return N(n,i=>{const w=6+((i*7+k)%5),h=19+((i*5+k*3)%8),c=['#a8453a','#2f6d73','#d99a3b','#5b6b3f','#ead9b5','#6c4a7a'][(i*3+k)%6];const s=R(q,y-h,w,h,c,1)+R(q,y-h+5,w,2,'#ffffff55');q+=w+1;return s})};
S.biblioteca=sala('#ecd9bd','#dcc19b','#7a4e33')+R(16,8,172,152,'#8a5a3a',2)+N(4,f=>R(22,14+f*36,160,31,'#5f3a26')+lom(24,45+f*36,f===1?9:17,f*2+1)+(f===1?lom(122,81,7,4):''))+
 L('M118 160L136 12M146 160L158 12','#e0b176',4)+N(6,i=>L(`M${121+i*3} ${138-i*23}H${148+i*2}`,'#e0b176',3))+M('o1',R(98,59,8,22,'#d99a3b',1)+R(98,64,8,2,'#ffffff55'))+fig({x:134,y:114,s:.92,d:-1,ropa:'#4f7f55',corte:'coleta',pelo:'#5d2f22',m:[34,-62],m2:[10,-60]})+
 P('M222 160V112C222 98 230 96 236 100L242 130H286V160z','#a8453a')+P('M236 134H288C294 134 294 146 288 146H236z','#c25a4b')+fig({x:248,y:160,s:.96,d:1,sent:1,ropa:'#e4c27a',pelo:'#c9c3bb',corte:'corto',gafas:1,piel:p1,m:[24,-60]})+M('o2',P('M264 104L278 92L292 98L280 110z','#fff')+P('M264 104L280 110L279 113L263 107z','#2f6d73'))+
 L('M304 160V74','#5b4a3a',3)+P('M290 76L296 56H312L318 76z','#f4c35a')+`<path class="haz" d="M290 76L250 160H320V76z" fill="#ffeeb0"/>`;
S.direccion=sala('#e6ebf1','#cfd8e2','#8b8478')+R(26,14,136,84,'#fff',3,'stroke="#8493a8" stroke-width="3"')+N(5,k=>R(50+k*21,20,18,7,'#71839b',1)+N(5,f=>R(50+k*21,31+f*13,18,10,['#ffd98a','#a9dcc4','#a9d4ee','#f5b9b0','#e7ebf0'][(k*3+f*2)%5],1)))+N(5,f=>R(32,31+f*13,14,10,'#e7ebf0',1))+
 R(200,18,46,56,'#cfe6ee',2,'stroke="#fff" stroke-width="5"')+L('M223 18V74M200 46H246','#fff',3)+
 fig({x:92,d:1,sent:1,ropa:'#7a5a96',corte:'largo',pelo:'#d9d5cf',gafas:1,m:[36,-56]})+fig({x:216,d:-1,sent:1,ropa:'#3f8f8a',corte:'corto',piel:p3,pelo:'#241d1e',m:[36,-56],m2:[24,-60]})+
 E(154,120,52,8,'#d7a46c')+R(149,124,10,32,'#a87846')+E(154,158,24,4,'#a87846')+P('M138 117L144 110H172L176 117z','#fff')+R(182,100,10,16,'#ef8d5a',2)+
 R(262,70,44,90,'#9aa7b8',2)+N(3,i=>R(266,75+i*28,36,24,'#b7c2d0',1)+R(279,84+i*28,10,4,'#5f6f86',2));
S.matematicas=sala('#d9eafb','#b5d3f1','#7f8ea8')+
 G('translate(96 78)',P('M0 0H40V-30z','#ffd95a','stroke="#2a4a7a" stroke-width="2"')+R(0,0,40,26,'#8fc3ee',0,'stroke="#2a4a7a" stroke-width="2"')+R(40,-30,30,30,'#f59a83',0,'stroke="#2a4a7a" stroke-width="2"')+P('M0 0L40-30L10-66L-30-36z','#a9dcb4','stroke="#2a4a7a" stroke-width="2"')+R(33,-7,7,7,'none',0,'stroke="#2a4a7a" stroke-width="1.5"'))+
 [[196,30],[232,48],[266,26]].map(([x,h],i)=>M('o'+(i+1),L(`M${x} -40V${h}`,'#5b6b86',1.2)+[P(`M${x} ${h}L${x+17} ${h+13}L${x} ${h+38}L${x-17} ${h+13}z`,'#ef6f61')+P(`M${x} ${h}L${x+6} ${h+15}L${x} ${h+38}L${x-17} ${h+13}z`,'#ffffff40'),P(`M${x} ${h}L${x+18} ${h+31}H${x-18}z`,'#5cae7c')+P(`M${x} ${h}L${x+6} ${h+31}H${x-18}z`,'#ffffff40'),P(`M${x-14} ${h+7}L${x} ${h}L${x+14} ${h+7}V${h+24}L${x} ${h+32}L${x-14} ${h+24}z`,'#8a6bc4')+P(`M${x-14} ${h+7}L${x} ${h+14}V${h+32}L${x-14} ${h+24}z`,'#ffffff40')][i])).join('')+
 fig({x:176,d:1,ropa:'#e8883a',corte:'rizo',piel:p3,pelo:'#241d1e',m:[36,-50],m2:[30,-60]})+tabla(196,126,108,'#c99a68')+
 M('o4',L('M213 106L206 124M213 106L230 124','#4b5b78',3)+C(213,104,3.5,'#4b5b78'))+L('M206 124A24 5 0 0 0 230 124','#ef6f61',1.5)+
 R(248,92,46,34,'none',2,'stroke="#8d5a3c" stroke-width="4"')+N(3,f=>L(`M250 ${100+f*9}H292`,'#8d5a3c',1.2)+N(5,i=>E(255+i*6+(i>f+1?9:0),100+f*9,2.8,3.8,['#ef6f61','#3f7fd1','#f4c33a'][f])));
S.ciencias=sala('#e0f3dd','#bfe3bf','#6f8f7a')+
 G('translate(44 84)',N(8,i=>{const y=-68+i*18.5,a=Math.cos(i*.85)*18;return L(`M${a.toFixed(1)} ${y}H${(-a).toFixed(1)}`,['#ef6f61','#f4c33a','#5a9bd0','#8a6bc4'][i%4],4)})+[1,-1].map(k=>L('M'+Array.from({length:29},(_,i)=>`${(Math.cos(i*.2125)*18*k).toFixed(1)} ${(-68+i*4.625).toFixed(1)}`).join('L'),k>0?'#2f7f8f':'#4e9a62',4)).join('')+R(-3,61,6,8,'#6b5a48')+R(-20,68,40,8,'#6b5a48',2))+
 R(96,20,84,54,'#fff',3)+N(3,f=>N(6,k=>(f===0&&k>0&&k<5)?'':R(101+k*12.6,26+f*15,11,13,['#f7c0b4','#fbe3a0','#b8dcf2','#c9e8c0','#d9c9ee','#f3d2e2'][(k+f)%6],1)))+
 fig({x:122,d:1,ropa:'#f7fafc',pant:'#4b6a8a',corte:'moño',pelo:'#5d2f22',gafas:1,piel:p4,m:[40,-64],m2:[34,-50]})+tabla(142,126,166,'#eef2ee')+
 M('o1',G('translate(166 92) rotate(38)',P('M-3-12H3V-3L9 9H-9L-3-3z','#8fd6ea')+R(-4,-14,8,3,'#5b8fa8')))+P('M176 126L184 108V96H192V108L200 126z','#d8f0f7')+P('M179 126L185 113H191L197 126z','#ef8dc0')+[[188,90],[193,83],[186,77]].map((q,i)=>M('o'+(i+3),C(...q,2.6,'#f7b6d8'))).join('')+
 R(224,82,74,44,'#a9dcf0',3)+R(224,82,74,6,'#e7f7fc',2)+P('M224 126V118Q240 113 256 118T298 116V126z','#e0c48a')+L('M238 118Q232 106 238 98M244 118Q250 108 245 102','#4e9a62',3)+M('o2',P('M262 103q8-8 16 0l6-5v10l-6-5q-8 8-16 0z','#ef8d3a')+C(266,102,1.2,'#2a2f45'))+R(224,82,74,44,'none',3,'stroke="#6f97a6" stroke-width="2.5"');
S.tecnologia=sala('#d5eff1','#abdbe0','#66808c')+
 [[52,50,26,'#f4a63a'],[92,74,17,'#ef6f61'],[88,30,12,'#5a8fa8']].map(([x,y,r,c],g)=>M('o'+(g+1),N(8,i=>`<rect x="${x-r*.17}" y="${y-r*1.25}" width="${r*.34}" height="${r*.5}" fill="${c}" transform="rotate(${i*45} ${x} ${y})"/>`)+C(x,y,r,c)+C(x,y,r*.42,'#d5eff1'))).join('')+
 M('o4',G('translate(248 40)',R(-14,-5,28,12,'#33475c',5)+C(0,9,4,'#8fe3d2')+L('M-12-2L-28-8M12-2L28-8M-10 7L-14 16M10 7L14 16','#33475c',3)+M('o5',E(-28,-11,15,2.4,'#7fa3b5'))+M('o6',E(28,-11,15,2.4,'#7fa3b5'))))+
 fig({x:226,d:-1,ropa:'#d1568a',corte:'coleta',pelo:'#241d1e',piel:p2,m:[32,-50],m2:[26,-54]})+tabla(108,126,196,'#c9a06c')+P('M136 88H180L186 122H142z','#33475c')+P('M139 91H178L183 118H145z','#123')+X(161,110,14,'&lt;/&gt;','#8fe3d2','text-anchor="middle"')+R(150,122,46,4,'#7f93a3',2)+
 R(252,96,40,30,'#f2efe6',3)+C(262,111,6,'#f4a63a')+N(3,i=>R(274,102+i*7,13,4,['#5cae7c','#ef6f61','#5a9bd0'][i],1))+L('M252 118Q238 118 234 126','#ef6f61',2.5)+
 R(20,112,58,48,'#5a8fa8',2)+N(2,i=>R(25,117+i*21,48,17,'#7fb0c4',1)+R(43,123+i*21,12,4,'#33475c',2));
S.lengua=sala('#fbdcea','#f2bbd3','#a87286')+
 M('o1',P('M30 6H98A12 12 0 0 1 110 18V38A12 12 0 0 1 98 50H92L88 60L78 50H30A12 12 0 0 1 18 38V18A12 12 0 0 1 30 6z','#fff')+X(64,37,27,'¿Què?','#d1568a','text-anchor="middle"'))+
 M('o2',P('M222 8H296A12 12 0 0 1 308 20V40A12 12 0 0 1 296 52H244L230 61L232 52H222A12 12 0 0 1 210 40V20A12 12 0 0 1 222 8z','#8b3f6b')+X(259,38,23,'Hola!','#fff','text-anchor="middle"'))+
 fig({x:98,d:1,ropa:'#3f7fb0',corte:'largo',pelo:'#c2803a',m:[34,-62],m2:[12,-44]})+fig({x:220,d:-1,ropa:'#f4a63a',corte:'corto',piel:p3,pelo:'#241d1e',m:[30,-58],m2:[10,-44]})+
 [[136,136,'ñ','#ef6f61',-4],[160,137,'ç','#2f9c8c',3],[148,113,'x','#6a4fa8',2]].map(([x,y,t,c,a])=>G(`rotate(${a} ${x+11} ${y+11})`,R(x,y,23,23,c,3)+X(x+11.5,y+17,16,t,'#fff','text-anchor="middle"'))).join('')+
 R(268,112,42,48,'#8d5a3c',2)+lom(271,136,5,2)+R(268,136,42,3,'#6b4230')+lom(271,158,5,5)+maceta(26,160,1.1);
S.sociales=sala('#fbecc9','#f0d59a','#9a7446')+
 R(20,12,128,84,'#fdf8e8',2)+R(16,9,136,6,'#7a4e33',3)+R(16,94,136,6,'#7a4e33',3)+L('M34 80C48 72 46 54 62 52S86 66 98 52S118 30 136 32','#c25a4b',2.5,'stroke-dasharray="6 5"')+C(34,80,4,'#c25a4b')+[[52,34],[62,28],[72,35]].map(([x,y])=>P(`M${x-9} ${y+9}L${x} ${y-8}L${x+9} ${y+9}z`,'#b59a6a')).join('')+N(3,i=>L(`M${96+i*3} ${74+i*6}q5-4 10 0t10 0`,'#5a9bd0',2))+G('translate(122 60)',C(0,0,0,'none')+P('M0-9L3 0L0 9L-3 0z','#7a4e33')+P('M-9 0L0-3L9 0L0 3z','#c9a468'))+
 fig({x:172,d:-1,ropa:'#7a8f3f',corte:'corto',pelo:'#5d2f22',barba:1,piel:p4,m:[34,-80],m2:[10,-46]})+
 tabla(194,122,116,'#b98350')+G('translate(196 122)',R(4,-34,104,7,'#d8c3a0')+N(4,i=>P(`M${4+i*26}-28H${30+i*26}V0H${25+i*26}V-12A8 8 0 0 0 ${9+i*26}-12V0H${4+i*26}z`,'#cbb48c'))+N(7,i=>P(`M${5+i*14.7}-34V-46H${18+i*14.7}V-34H${14.5+i*14.7}V-38A3 3 0 0 0 ${8.5+i*14.7}-38V-34z`,'#d8c3a0'))+R(4,-50,104,4,'#cbb48c'))+
 M('o1',G('translate(262 44)',P('M-34 8H30L20 22H-24z','#8d5a3c')+L('M-10 8V-32M12 8V-24','#6b4230',2.5)+P('M-8-28Q10-18-8 2H-26Q-14-14-8-28z','#fff')+P('M14-20Q28-10 14 4H2Q12-8 14-20z','#fff')))+R(224,68,72,4,'#b98350',1);
S.artes=sala('#fadfd3','#eebba7','#8f5f4f')+R(18,14,54,42,'#fff',0,'stroke="#c9a04a" stroke-width="4"')+C(37,32,9,'#ef6f61')+R(44,28,16,20,'#3f7fb0')+P('M26 50L36 36L46 50z','#f4c33a')+R(86,20,34,46,'#fff',0,'stroke="#5b4a3a" stroke-width="3"')+L('M94 56C94 40 110 48 106 34S96 30 98 40','#8b3f6b',3)+
 G('translate(58 160)',P('M-20 0L-15-38H15L20 0z','#efe6d8')+R(-19,-42,38,5,'#ddd0bd')+P('M-13-42C-13-52-6-52-5-58C-14-64-12-84 2-84C14-84 15-72 13-68L16-63L12-61C12-55 8-55 6-55C6-50 13-50 13-42z','#fffaf0')+P('M-12-70C-14-86 8-92 13-76C6-80-2-76-3-68C-5-62-10-62-12-70z','#ddd0bd'))+
 fig({x:112,d:-1,ropa:'#2f9c8c',corte:'rizo',pelo:'#a4552d',m:[32,-66],m2:[26,-54]})+M('o6',L('M80 94L72 90','#5b4a3a',3))+
 R(214,124,34,6,'#6b4230',2)+L('M218 130L214 160M244 130L248 160','#6b4230',3)+
 fig({x:232,y:163,d:-1,sent:1,ropa:'#3b3f63',corte:'moño',pelo:'#241d1e',piel:p2,pant:'#3b3f63',m2:[24,-82]})+G('translate(204 150) rotate(12)',P('M0-52C-12-54-15-42-10-36C-6-32-7-28-11-24C-19-14-14 2 0 2C14 2 19-14 11-24C7-28 6-32 10-36C15-42 12-54 0-52z','#b5622e')+R(-2,-90,4,58,'#3a2620')+L('M-6-20q2-6 0-10M6-20q-2-6 0-10','#3a2620',1.6)+L('M0 2V11','#3a2620',2)+C(0,-92,3.5,'#3a2620'))+M('o1',L('M180 116L236 124','#5b4a3a',2))+
 [[176,42],[196,30],[270,36],[290,52]].map(([x,y],i)=>M('o'+(i+2),i%2?E(x,y+14,5,4,'#8b3f6b')+E(x+16,y+11,5,4,'#8b3f6b')+L(`M${x+4} ${y+13}V${y-6}L${x+20} ${y-9}V${y+10}`,'#8b3f6b',2.5):E(x,y+14,5,4,'#c25a4b')+L(`M${x+4} ${y+13}V${y-6}q7 2 7 9`,'#c25a4b',2.5))).join('')+maceta(298,160,.9);
S.estudiar=sala('#d9f0ea','#b2ddd2','#7d9a8e')+R(28,14,84,66,'#bfe5f5',3,'stroke="#fff" stroke-width="6"')+P('M31 77V62Q50 48 70 60T109 54V77z','#7cbf7a')+L('M70 14V80','#fff',4)+
 fig({x:62,d:1,sent:1,ropa:'#ef8d5a',corte:'coleta',pelo:'#3b2a25',m:[36,-54],m2:[30,-58]})+R(48,124,28,5,'#6b8a7e',2)+L('M52 128V160M72 128V160','#6b8a7e',3)+tabla(84,120,70,'#e0b176')+P('M94 119L108 113L122 118L136 113L148 119V121H94z','#fff')+L('M108 114L121 118.500L135 114','#b9c7c2',1)+R(140,98,8,21,'#ef6f61',2)+
 R(182,155,120,5,'#8a6bc4',2)+M('o1',G('translate(240 155)',P('M-34 0C-34-14-12-16 0-14C12-16 34-14 34 0C20 2-20 2-34 0z','#38456b')+P('M-13-10C-16-32-12-50 0-50C12-50 16-32 13-10z','#f4c33a')+L('M-10-42Q-26-26-27-9M10-42Q26-26 27-9','#d9a52a',7)+C(-27,-8,4,p3)+C(27,-8,4,p3)+R(-4,-56,8,9,osc(p3))+C(0,-65,11.5,p3)+P('M-12-66C-13-82 13-82 12-66C6-74-6-74-12-66z','#241d1e')+C(0,-80,5,'#241d1e')+L('M-6-64q2 2 4 0M2-64q2 2 4 0M-3-58q3 2 6 0','#2a2f45',1.3)))+
 C(186,40,20,'#fff')+L('M186 28V40L195 46','#2f7f73',3)+M('o2',L('M186 43V25','#ef6f61',1.4))+C(186,40,20,'none','stroke="#5aa3a0" stroke-width="4"')+C(298,146,13,'#ef6f61')+L('M286 142Q298 150 310 142','#fff',2)+R(224,24,72,24,'#fff',4)+N(3,i=>C(236+i*24,36,7,['#5cae7c','#5cae7c','#d9e5e1'][i])+(i<2?L(`M${232+i*24} 36l3 3 5-6`,'#fff',2):''));
S.todo=R(0,0,320,180,'#fbeecb')+R(0,120,320,60,'#ecd6a0')+N(6,i=>R(22+(i%3)*30,26+Math.floor(i/3)*42,24,34,['#ef6f61','#5a9bd0','#5cae7c','#f4a63a','#8a6bc4','#2f9c8c'][i],2)+R(26+(i%3)*30,32+Math.floor(i/3)*42,16,4,'#ffffffbb')+R(26+(i%3)*30,40+Math.floor(i/3)*42,11,3,'#ffffffbb'))+N(4,i=>R(236+(i%2)*36,30+Math.floor(i/2)*44,28,34,['#2f9c8c','#f4a63a','#d1568a','#5a62c0'][i],2)+R(240+(i%2)*36,36+Math.floor(i/2)*44,18,4,'#ffffffbb'))+
 fig({x:172,y:186,s:1.2,d:-1,ropa:'#2f7f8f',corte:'coleta',pelo:'#5d2f22',piel:p4,m:[34,-58],m2:[14,-40]});
// Fachadas. Colores que cambian con el tema: pared, sombra, tejado, vidrio
const W='var(--pared)',O='var(--som)',T='var(--tej)',V='var(--vid)',K='var(--marco)',B='var(--sombra2)';
const sil=h=>`<g stroke="${O}" stroke-width="1.2" opacity=".6">${N(Math.floor(h/17),f=>`<path d="M0 ${17+f*17}H200${N(4,k=>`M${(f%2?28:4)+k*50} ${f*17}v17`)}"/>`)}</g>`;
const cor=y=>R(-1,y,202,6,O)+R(-1,y,202,2,'#fff6');
const to=(x,w,y,c)=>N(Math.round(w/12),i=>P(`M${x+i*12} ${y}h12v11a6 6 0 0 1-12 0z`,i%2?'#fffaf0':c));
// [alto de arriba, tejado y remate, pared, tejado, forma del ventanal]. Sin puertas ni ventanas: el ventanal ya enseña el interior
const F={
organizar:[46,()=>P('M-4 34L100 2L204 34z',T)+P('M20 30L100 6L180 30z',W)+C(100,21,8,'#fffaf0',`stroke="${K}" stroke-width="2"`)+L('M100 16V21L103.500 23','#2a2f45',1.6)+R(0,34,200,12,W)+cor(32),'#f6e3b6','#c65f3c','2px'],
participar:[46,()=>P('M0 46V28Q100-22 200 28V46z',T)+P('M30 27Q100-6 170 27','none','stroke="#fff" stroke-width="3" opacity=".6" stroke-dasharray="2 9" stroke-linecap="round"')+R(0,28,200,18,W)+to(4,192,29,'#7b5cc4'),'#efe6f7','#6c4fb3','2px'],
crear:[42,()=>R(6,6,188,3,'#5b4a3a')+N(16,i=>R(10+i*12,7,2,12,'#5b4a3a'))+[36,60,150].map((x,i)=>E(x,10,12-i,9,i%2?'#6bb478':'#4e9a62')).join('')+R(0,20,200,22,W)+cor(18)+to(4,192,26,'#e8734a'),'#d99a7c','#a34d33','2px'],
ia:[34,()=>L('M40 14V1M33 5H47','#5b6485',2)+R(118,3,60,12,T)+R(-3,14,206,8,T)+R(0,22,200,12,W),'#e9ecf6','#4a529f','2px'],
biblioteca:[46,()=>P('M-4 32L100 0L204 32z',T)+P('M26 28L100 6L174 28z',W)+G('translate(100 21)',P('M-15-6Q-7-10 0-6Q7-10 15-6V5Q7 1 0 5Q-7 1-15 5z','#fffaf0')+L('M0-6V5',K,1.4))+R(0,32,200,14,W)+N(16,i=>R(5+i*12.4,38,5,5,O))+cor(30),'#e6d9c2','#74503a','60px 60px 2px 2px'],
direccion:[50,()=>L('M100 22V0','#5b6485',2)+P('M101 1H124L118 6L124 11H101z','#e8b23a')+P('M56 34L100 12L144 34z',T)+C(100,27,4,'#fffaf0')+R(0,34,200,16,W)+cor(32)+G('translate(0 38)',sil(12)),'#dcdfe2','#56667f','2px'],
matematicas:[36,()=>N(7,i=>P(`M${i*28+2} 18L${i*28+16} 2L${i*28+30} 18z`,i%2?T:'var(--c)'))+R(-3,18,206,6,T)+R(0,24,200,12,W),'#eef1f4','#345f9e','2px'],
ciencias:[54,()=>P('M118 40A30 32 0 0 1 178 40z','#dfe7ea')+P('M142 9H152L156 40H140z','#2b3350')+L('M147 24L138 6','#8493a8',6)+R(112,37,72,6,O)+R(24,26,60,14,'#33507a')+L('M24 33H84M44 26V40M64 26V40','#8fb3d9',1.2)+R(-3,40,206,5,T)+R(0,44,200,10,W),'#f1ead9','#3c8156','2px'],
tecnologia:[38,()=>N(4,i=>P(`M${i*50} 28V8L${50+i*50} 28z`,T)+P(`M${i*50+5} 25V15L${29+i*50} 25z`,'#ffffff40'))+R(0,28,200,10,W)+cor(27),'#b9775a','#2b7480','2px'],
lengua:[46,()=>P('M8 34L34 6H166L192 34z',T)+[[62,'a'],[87,'ñ'],[112,'ç'],[137,'è']].map(([x,t])=>X(x,28,21,t,'#fff','text-anchor="middle"')).join('')+R(0,34,200,12,W)+cor(32),'#f7e2dd','#a63f6d','26px 26px 2px 2px'],
sociales:[60,()=>R(76,2,48,44,W)+P('M70 14L100-2L130 14z',T)+P('M90 40V26A10 10 0 0 1 110 26V40z',B)+P('M94 34Q95 24 100 24Q105 24 106 34z','#d9a23a')+R(0,44,200,16,W)+R(-3,40,206,6,T)+G('translate(0 47)',sil(13)),'#ecd3a0','#b0673a','2px'],
artes:[46,()=>P('M0 46V22C40-6 76 34 116 14S180 2 200 18V46z',T)+P('M0 46V30C40 2 76 42 116 22S180 10 200 26V46z',W)+[['#ef6f61',26,30],['#f4c33a',52,29],['#2f9c8c',148,28],['#5a9bd0',174,28]].map(([c,x,y])=>P(`M${x-7} ${y}L${x} ${y-7}L${x+7} ${y}L${x} ${y+7}z`,c)).join(''),'#f3d9c6','#9c4837','2px 34px 2px 2px'],
estudiar:[46,()=>P('M-4 36L62 5H138L204 36z',T)+R(150,6,14,20,'#a8705a')+R(147,4,20,4,O)+R(0,36,200,10,W)+N(9,i=>C(4+i*8,37+(i%3)*3,5.5,i%2?'#5fae70':'#4e9a62')),'#e3efe9','#417d79','2px'],
};
const arr=(h,d)=>`<svg class="techo" viewBox="0 0 200 ${h}" aria-hidden="true">${d}</svg>`;
export const ESC=Object.fromEntries(Object.entries(S).map(([k,v])=>[k,v]));
export const EDI=Object.fromEntries(Object.entries(F).map(([k,[h,a,p,t,f]])=>[k,{a:arr(h,a()),p,t,f}]));
EDI.todo={a:arr(56,P('M-2 56L22 22Q100 2 178 22L202 56z',T)+N(5,i=>P(`M${8+i*40} 56L${34+i*28} 17h12L${28+i*40} 56z`,'#ffffff30'))+C(100,16,15,'#fffaf0',`stroke="${T}" stroke-width="4"`)+R(97.500,14,5,11,'#1d2b4a',1)+C(100,9.500,2.8,'#1d2b4a')),p:'#8d5a3c',t:'#2f5d8a',f:'0'};
const arbol=(a,b,k)=>`<svg class="arbol" viewBox="0 0 100 150" aria-hidden="true">${P('M45 150L47 88H53L56 150z','#7a5540')}${L('M50 104L34 84M51 98L66 78','#7a5540',4)}<g class="mece">${k?P('M50 2C78 20 88 62 78 96C68 112 32 112 22 96C12 62 22 20 50 2z',a)+P('M50 2C62 22 66 60 56 106C34 110 26 104 22 96C12 62 22 20 50 2z',b):P('M22 92C2 88 2 60 20 56C14 30 40 14 56 24C78 14 96 36 86 54C104 66 94 92 74 92C62 102 34 102 22 92z',a)+P('M30 82C14 78 18 60 32 60C28 42 46 32 58 40C52 52 60 60 48 68C46 78 38 84 30 82z',b)}</g></svg>`;
export const GENTE=[{ropa:'#d1568a',corte:'coleta',pelo:'#241d1e',piel:p2,mochila:'#2f7f8f'},{ropa:'#5cae7c',pelo:'#cfcac2',gafas:1,barba:1},{ropa:'#f4a63a',corte:'largo',pelo:'#5d2f22',bolsa:'#8d5a3c'},{ropa:'#3f7fb0',piel:p3,pelo:'#241d1e',pant:'#4a4038'},{ropa:'#7a5a96',corte:'velo',pelo:'#2f7f8f',piel:p4,bolsa:'#d98a5a'},{ropa:'#ef6f61',corte:'rizo',pelo:'#a4552d',s:.7,mochila:'#f4c33a',pant:'#3f7fb0'},{ropa:'#46628f',corte:'moño',pelo:'#8f8a88',gafas:1},{ropa:'#2f9c8c',corte:'corto',pelo:'#a4552d',pant:'#2f3550'}].map(pasea);
export const COSAS={
// El atril con la relación de recursos (lleva a la lista) y el catalejo de mirador (lleva al campus en 3D)
atril:'<svg viewBox="0 0 80 84" aria-hidden="true"><ellipse cx="40" cy="80" rx="21" ry="3.500" fill="var(--mata)"/><path d="M36.500 38h7v42h-7z" fill="#6d4a2f"/><path d="M41 38h2.500v42H41z" fill="#573a24"/><path d="M12 6h56l9 40H3z" fill="#8d5a34"/><path d="M3 46h74v5H3z" fill="#6d4a2f"/><path d="M16 10h48l7 32H9z" fill="#fff6df"/>'+[[16,'#c9503c'],[22.500,'#e0a22e'],[29,'#2f7f8f'],[35.500,'#5a58c0']].map(([y,c])=>{const k=(y-10)/32*7;return `<circle cx="${21-k}" cy="${y}" r="2.300" fill="${c}"/><path d="M${27-k} ${y}H${58+k*.6}" stroke="#7d6a55" stroke-width="2.400" stroke-linecap="round"/>`}).join('')+'</svg>',
// La tarima del mirador, con barandilla, donde están los dos
tarima:'<svg viewBox="0 0 200 104" aria-hidden="true"><ellipse cx="100" cy="99" rx="97" ry="4.500" fill="var(--mata)"/>'+[6,68,126,188].map(x=>`<path d="M${x} 42h6v42h-6z" fill="#7d5636"/><path d="M${x+4} 42h2v42h-2z" fill="#5f4029"/>`).join('')+'<path d="M2 40h196v6H2z" fill="#a06c42"/><path d="M2 45h196v2H2z" fill="#6d4a2f"/><path d="M8 62h184v3.500H8z" fill="#8d5a34"/><path d="M12 90h8v9h-8zM96 90h8v9h-8zM180 90h8v9h-8z" fill="#573a24"/><path d="M6 80h188l6 7H0z" fill="#b98354"/><path d="M0 87h200v6H0z" fill="#8d5a34"/><path d="M42 80l-2 7M80 80l-1 7M120 80l1 7M158 80l2 7" stroke="#8d5a34" stroke-width="1.200"/></svg>',
mirador:'<svg viewBox="0 0 80 84" aria-hidden="true"><ellipse cx="38" cy="80" rx="20" ry="3.500" fill="var(--mata)"/><path d="M27 80l4-8h14l4 8z" fill="#3c4a63"/><path d="M34 38h8v36h-8z" fill="#5c6c88"/><path d="M39.500 38H42v36h-2.500z" fill="#46546e"/><path d="M27 30h22l-4 12H31z" fill="#3c4a63"/><g transform="rotate(-13 38 24)"><path d="M12 15q0-3 3-3h36l15-4v29l-15-4H15q-3 0-3-3z" fill="#2f7f8f"/><path d="M12 25h39l15 4v8l-15-4H15q-3 0-3-3z" fill="#24646f"/><path d="M48 12.500h4v20h-4z" fill="#e0b04a"/><ellipse cx="66" cy="22.500" rx="4.500" ry="14.500" fill="#e0b04a"/><ellipse cx="66.500" cy="22.500" rx="3" ry="11.500" fill="var(--vid,#cfeaf5)"/><path d="M5 16h8v13H5q-2-6.500 0-13z" fill="#27324a"/></g></svg>',
arbol1:arbol('#4d9459','#66ad6c',0),arbol2:arbol('#3b7d5a','#4c9268',1),
farola:`<svg class="farola" viewBox="0 0 60 130" aria-hidden="true"><path class="haz" d="M22 24L0 130H60L38 24z" fill="#ffe9a0"/>${R(28,24,4,106,'#36415f')+R(22,122,16,8,'#36415f',2)+P('M21 10H39L36 26H24z','#fff3c4','class="foco"')+P('M17 10L30 1L43 10z','#36415f')}</svg>`,
nube:`<svg viewBox="0 0 160 60" aria-hidden="true"><path d="M24 54C4 54 2 32 22 31C22 12 48 6 58 20C70 2 104 6 104 28C124 20 142 32 134 46C130 54 122 54 118 54z" fill="var(--nube)"/></svg>`,
colinas:`<svg class="colinas" viewBox="0 0 1400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V92C160 30 300 60 460 96S760 20 940 66S1240 40 1400 84V200z" fill="var(--col1)"/><path d="M0 200V140C200 96 380 150 600 124S1040 100 1400 142V200z" fill="var(--col2)"/></svg>`,
// El camino de tierra: los bordes ondulados, piedras y matas; se recorta a lo ancho de la pantalla
camino:(()=>{const b=(y,a,k)=>Array.from({length:121},(_,i)=>`${i*24} ${(y+a*Math.sin(i*.52*k)+a*.7*Math.sin(i*.23+k*2)).toFixed(1)}`),al=i=>((Math.sin(i*127.1)*43758.5)%1+1)%1;
 return `<svg class="camino" viewBox="0 0 2880 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M${b(6,1.5,1).join('L')}L${b(42,2,1.4).reverse().join('L')}z" fill="var(--tierra2)"/><path d="M${b(8.5,1.5,1).join('L')}L${b(38.5,2,1.4).reverse().join('L')}z" fill="var(--tierra)"/>${N(150,i=>E((al(i)*2870).toFixed(0),(13+al(i+400)*23).toFixed(1),(1.2+al(i+800)*2.600).toFixed(1),(.8+al(i+900)*1.1).toFixed(1),i%3?'var(--tierra2)':'var(--piedras)'))}${N(90,i=>{const q=(al(i+50)*2870).toFixed(0),y=i%2?7+al(i)*2:42+al(i)*2;return L(`M${q} ${y.toFixed(1)}l-3-5m3 5v-7m0 7l3-5`,'var(--mata)',1.5)})}</svg>`})(),
// La calle en pequeño: el botón de volver de cada edificio
mini:(()=>{const casa=(x,w,h,c,t,f)=>R(x,37-h,w,h,c)+P(t,f)+R(x+2.5,37-h+3,w-5,h-10,'#fff3cf',1)+C(x+w/2-1,37-h+6.5,1.7,'#5d2f22')+R(x+w/2-3,37-h+8,4,h-15,'#2f7f8f',1);
 return `<svg class="mini" viewBox="0 0 132 46" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${R(0,0,132,46,'var(--cielo2)')+P('M0 30Q24 16 52 25T100 20T132 26V46H0z','var(--col1)')+R(0,31,132,15,'var(--hierba)')+C(121,8,4.5,"var(--astro)")+R(33.5,24,2,13,'#7a5540')+E(34.5,21,6,8,'#4d9459')+casa(43,20,19,'#f4b52f','M41 18L53 10L65 18z','#c65f3c')+casa(67,17,18,'#7d5cc4','M66 19Q75.5 8 85 19z','#6c4fb3')+casa(88,21,22,'#3c8156','M87 15V11L94 15V11L101 15V11L110 15z','#2b7480')+R(121,25,2,12,'#7a5540')+E(122,22,6,7,'#3b7d5a')+P('M0 38Q40 36 70 37.5T132 37V43Q90 45 60 43T0 44z','var(--tierra)')}</svg>`})(),
sol:`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="#ffd44d" opacity=".28"/><circle cx="30" cy="30" r="22" fill="#ffd44d" opacity=".4"/><circle cx="30" cy="30" r="16" fill="#ffc62e"/></svg>`,
luna:`<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#f6efcf" opacity=".12"/><circle cx="30" cy="30" r="18" fill="#f3ebc8"/><circle cx="24" cy="25" r="4.500" fill="#dcd2a6"/><circle cx="36" cy="33" r="5.500" fill="#dcd2a6"/><circle cx="27" cy="39" r="3" fill="#dcd2a6"/></svg>`};

// Medidas de cada edificio: ancho relativo y cuánto más alto es su techo por dentro (con lo que cuelga de él)
const MED={organizar:[.98,0],participar:[.88,38],crear:[1.06,0],ia:[.88,74,[70,250]],biblioteca:[1.1,34],direccion:[.94,0],matematicas:[1.1,30],ciencias:[.93,0],tecnologia:[1,58,[60,170]],lengua:[.9,0],sociales:[1.06,72,[92,214]],artes:[.93,34],estudiar:[1.08,0]};
for(const [k,[w,e,lam]] of Object.entries(MED)){const c=S[k].match(/fill="(#[0-9a-f]{6})"/)[1];
 EDI[k].w=w;EDI[k].e=e;EDI[k].x=e?R(0,-e,320,e+1,c)+R(0,-e,320,7,osc(c,.86))+(lam||[]).map(q=>G(`translate(0 ${-e+7})`,colg(q,16))).join('')+(k==='matematicas'?L(`M196 ${-e+7}V0M232 ${-e+7}V0M266 ${-e+7}V0`,'#5b6b86',1.2):'')+(k==='biblioteca'?R(16,-e+14,172,e-5,'#8a5a3a',2)+R(22,-e+19,160,e-16,'#5f3a26')+lom(24,3,17,6):''):''}

import fs from 'node:fs';
fs.writeFileSync(new URL('dibujos.js', import.meta.url), '// Lo escribe dibujar.mjs: no se edita a mano.\nconst DIBUJOS=' + JSON.stringify({ esc: ESC, edi: EDI, cosas: COSAS, gente: GENTE }).replace(/<\//g, '<\\/') + ';\n');
// La miniatura, suelta y con los colores puestos, para volver desde el campus en 3D
const tono = { dia: { cielo2: '#e6f5fd', col1: '#a9d6a5', hierba: '#79ba68', tierra: '#dcc394', astro: '#ffc62e' }, noche: { cielo2: '#26305f', col1: '#234160', hierba: '#24523f', tierra: '#5d5650', astro: '#f3ebc8' } };
for (const [n, c] of Object.entries(tono)) fs.writeFileSync(new URL(`mini-${n}.svg`, import.meta.url), COSAS.mini.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="132" height="46" ').replace(/var\(--(\w+)\)/g, (_, v) => c[v]) + '\n');
