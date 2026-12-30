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
    const gente = [...document.querySelectorAll('.gentio svg')], tela = document.querySelector('.tela').outerHTML, flores = document.querySelector('.total svg').outerHTML, cosa = (n) => COSAS[n];
    const casas = E.map(([id, w]) => { const e = document.querySelector(`.ed[href="#${id}"]`); e.style.setProperty('--w', w + 'px'); e.querySelector('.rot b').remove(); return e.outerHTML; }).join('');
    const personas = gente.map((g) => g.outerHTML.replace(/transform:[^;"]*;?/g, ''));
    document.body.className = ''; document.body.innerHTML = `<div class="lienzo"><div class="cielo2"><div class="nube" style="left:70px;top:190px;width:210px">${cosa('nube')}</div><div class="nube" style="left:930px;top:150px;width:230px">${cosa('nube')}</div>${cosa('colinas')}</div><div class="prado"></div>
      <div class="arb" style="left:-34px">${cosa('arbol2')}</div><div class="arb" style="right:-46px">${cosa('arbol1')}</div>
      <i class="pal" style="left:52px"></i><i class="pal" style="right:52px"></i><svg class="cuer" viewBox="0 0 1200 60"><path d="M57 22Q90 34 132 32Q600 46 1068 32Q1110 34 1143 22" fill="none" stroke="#8a6a3f" stroke-width="6"/><path d="M57 22Q90 34 132 32Q600 46 1068 32Q1110 34 1143 22" fill="none" stroke="#d9bd86" stroke-width="2.5" stroke-dasharray="6 6"/></svg>
      <div class="panc">${tela}<img src="../campus/escudo.webp" alt=""><div><b>Campus de recursos educativos</b><span>Comunidad Vibe Coding Educativo</span></div></div>
      <div class="casas">${casas}</div><div class="cam">${cosa('camino')}</div><div class="gen"></div>
      <div class="mur"><span class="muro"><b>+400</b><span>recursos</span></span>${flores}</div></div>`;
    document.querySelector('.gen').innerHTML = [1, 4, 3].filter((i) => personas[i]).map((i, n) => `<div style="left:${[312, 588, 640][n]}px">${personas[i]}</div>`).join('');
  }, EDIFICIOS);
  await p.addStyleTag({ content: `*{animation:none!important}body{overflow:hidden;min-height:0}.lienzo{position:relative;width:1200px;height:630px;overflow:hidden;--w:240px}.lienzo>*{position:absolute}
    .cielo2{inset:0 0 224px;background:linear-gradient(var(--cielo1),var(--cielo2))}.cielo2 .colinas{height:190px}.prado{inset:404px 0 0;background:linear-gradient(var(--hierba2),var(--hierba))}
    .arb{bottom:118px;height:300px}.arb svg{height:100%;width:auto}.pal{top:12px;bottom:150px;width:14px;border-radius:5px 5px 0 0;background:linear-gradient(90deg,#8f6440,#a97a50 35%,#69462a)}.cuer{left:0;top:0;width:1200px;height:60px;z-index:2}
    .panc{left:120px;width:960px;top:32px;height:138px;display:flex;align-items:center;justify-content:center;gap:24px;color:#3a2a1c}.panc .tela{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 5px 4px #0003)}.panc img{position:relative;width:98px;height:98px;border-radius:50%}.panc div{position:relative;top:-5px}.panc b{display:block;font-size:50px;line-height:1.1;font-weight:700;letter-spacing:-.5px}.panc span{font-size:27px;line-height:1.1;font-weight:500;color:#7a3a2a}
    .casas{left:0;right:0;bottom:166px;display:flex;align-items:end;justify-content:center;gap:16px}.casas .ed{--k:1;--a:1!important;width:var(--w)}.casas .rot{font-size:23px;justify-content:center;text-align:center;min-height:46px}
    .cam{left:0;right:0;bottom:92px;height:78px}.cam .camino{width:100%;height:100%}.gen>div{position:absolute;bottom:0}.gen{left:0;top:0;width:100%;height:528px}.gen svg{position:static!important;transform:none!important;height:88px!important;width:auto!important;overflow:visible;display:block}
    .mur{right:56px;bottom:8px;width:262px}.mur .muro{padding:4px 8px 22px;border-width:7px;border-radius:14px 14px 0 0}.mur .muro b{font-size:58px}.mur .muro span{font-size:23px;color:#fff}.mur svg{position:absolute;left:-4%;bottom:-8px;width:108%;height:auto}` });
  await p.waitForTimeout(700); const t = path.join(os.tmpdir(), 'redes-calle.png'); await p.screenshot({ path: t }); await b.close();
  cp.execFileSync('convert', [t, '-quality', '90', '-set', 'comment', 'Juan José de Haro · CC BY-SA 4.0', path.join(__dirname, 'redes.jpg')]); fs.unlinkSync(t);
})();
