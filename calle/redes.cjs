// SPDX-License-Identifier: AGPL-3.0-or-later
// La imagen que sale al compartir la calle en redes: calle/redes.jpg, de 1200 × 630, hecha con los dibujos de la propia página.
// Con un servidor en la raíz (python3 -m http.server 8391): node calle/redes.cjs  (pide Playwright e ImageMagick)
const path = require('path'), cp = require('child_process'), fs = require('fs'), os = require('os');
const { chromium } = require(path.join(cp.execSync('npm root -g').toString().trim(), 'playwright'));
const EDIFICIOS = [['matematicas', 238], ['biblioteca', 262], ['ciencias', 244], ['artes', 240]];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, locale: 'es-ES' });
  await p.goto('http://localhost:8391/calle/'); await p.waitForSelector('a.ed'); await p.waitForTimeout(1500);
  await p.evaluate((E) => {
    const flores = document.querySelector('.total>svg').outerHTML.replace('<svg ', '<svg preserveAspectRatio="none" '), cosa = (n) => COSAS[n];
    const casas = E.map(([id, w]) => { const e = document.querySelector(`.ed[href="#${id}"]`); e.style.setProperty('--w', w + 'px'); e.querySelector('.rot b').remove(); return e.outerHTML; }).join('');
    // Cuatro paseantes de perfil, uno con cada carga: carrito, carpeta, pila y hoja; los pasos de cada uno, distintos
    const figura = ([carga, d, paso, x], n) => { const a = Movimiento.gente.filter((g) => !g.bici && !g.crio)[n], q = { ...FIGURAS.aspecto(['redes-a', 'redes-c', 'redes-g', 'redes-k'][n]), carga };
      a.q = q; a.aspecto(FIGURAS.dibuja(q)); a.autor = {}; a.ve = 1; a.vuelta = a.de = null; a.o = { x: 1e4 }; a.vista = 'lado'; a.d = d; a.x = 300; a.p = paso; a.modo = 'anda'; a.dibuja(innerWidth, 0);
      a.svg.style.cssText = ''; a.svg.querySelectorAll('.toca').forEach((t) => t.remove()); return `<div style="left:${x}px">${a.svg.outerHTML}</div>`; };
    const personas = [[3, 1, .1, 330], [1, -1, .8, 608], [2, 1, .55, 822], [0, -1, .3, 1120]].map(figura).join('');
    document.body.className = ''; document.body.innerHTML = `<div class="lienzo"><div class="cielo2"><div class="nube" style="left:70px;top:190px;width:210px">${cosa('nube')}</div><div class="nube" style="left:930px;top:150px;width:230px">${cosa('nube')}</div>${cosa('colinas')}</div><div class="prado"></div>
      <div class="arb" style="left:-34px">${cosa('arbol2')}</div><div class="arb" style="right:-46px">${cosa('arbol1')}</div>
      <div class="casas">${casas}</div><div class="cam">${cosa('camino')}</div><div class="gen"></div>
      <div class="mur"><div class="muro"><img src="../campus/escudo.webp" alt=""><div><strong><em>Campus</em>del Repositorio de recursos educativos digitales</strong><span>Comunidad Vibe Coding Educativo</span></div><p><b>+400</b>recursos</p></div>${flores}</div></div>`;
    document.querySelector('.gen').innerHTML = personas;
  }, EDIFICIOS);
  await p.addStyleTag({ content: `*{animation:none!important}body{overflow:hidden;min-height:0}.lienzo{position:relative;width:1200px;height:630px;overflow:hidden;--w:240px}.lienzo>*{position:absolute}
    .cielo2{inset:0 0 400px;background:linear-gradient(var(--cielo1),var(--cielo2))}.cielo2 .colinas{height:150px}.prado{inset:228px 0 0;background:linear-gradient(var(--hierba2),var(--hierba))}
    .arb{bottom:270px;height:270px}.arb svg{height:100%;width:auto}
    .casas{left:0;right:0;bottom:312px;display:flex;align-items:end;justify-content:center;gap:16px}.casas .ed{--k:1;--a:1!important;width:var(--w)}.casas .rot{font-size:23px;justify-content:center;text-align:center;min-height:46px}
    .cam{left:0;right:0;bottom:240px;height:76px}.cam .camino{width:100%;height:100%}.gen>div{position:absolute;bottom:0;translate:-50%}.gen>div:nth-child(2n){bottom:20px}.gen{left:0;top:0;width:100%;height:382px}.gen svg{position:static!important;transform:none!important;height:88px!important;width:auto!important;overflow:visible;display:block}
    .mur{left:80px;width:1040px;bottom:14px}.mur .muro{flex-direction:row;align-items:center;gap:26px;height:214px;padding:0 30px 44px;border:10px solid var(--esc1);border-bottom:0;border-radius:18px 18px 0 0;color:#fff}.mur img{width:124px;height:124px}.mur .muro div{flex:1}.mur strong{display:block;font-size:29px;line-height:1.12;color:#fff}.mur em{font-size:54px;line-height:1;letter-spacing:-.5px;margin-bottom:2px}.mur .muro div span{display:block;margin-top:4px;font-size:21px;font-weight:500;color:#d5e6ee;text-align:left}
    .mur p{margin:0;font-size:25px;font-weight:600;line-height:1.1;text-align:center}.mur p b{display:block;font-size:66px}.mur>svg{position:absolute;left:-2%;bottom:-10px;width:104%;height:64px}` });
  await p.waitForTimeout(700); const t = path.join(os.tmpdir(), 'redes-calle.png'); await p.screenshot({ path: t }); await b.close();
  cp.execFileSync('convert', [t, '-quality', '90', '-set', 'comment', 'Juan José de Haro · CC BY-SA 4.0', path.join(__dirname, 'redes.jpg')]); fs.unlinkSync(t);
})();
