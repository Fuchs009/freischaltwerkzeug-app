// Prüft Update-Fenster, Fußzeile und Weiterleiten im Browser. Dieselbe Datei wie im Freischaltwerkzeug.
// Aufruf: NODE_PATH=$(npm root -g) node tests/update.browser.js [Ordner für Bilder] [veröffentlichter Stand, z. B. origin/main]
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert'), {execFileSync} = require('child_process');
const NEU = path.join(__dirname, '..'), BILDER = process.argv[2], ALT = process.argv[3];
const typ = {html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', webp: 'image/webp', webmanifest: 'application/manifest+json'};
const datei = f => fs.readFileSync(path.join(NEU, f)), adresse = 'https://' + String(datei('CNAME')).trim() + '/';
const version = /VERSION ?= ?'([^']+)'/.exec(datei('sw.js'))[1];
const git = f => execFileSync('git', ['show', ALT + ':' + f], {cwd: NEU, maxBuffer: 3e7, stdio: ['ignore', 'pipe', 'ignore']});
const kuenftig = f => {
  const b = datei(f);
  if (f === 'sw.js' || f === 'app.js') return String(b).replace(new RegExp(`(VERSION ?= ?)'${version}'`), "$1'99'");
  return f === 'neuigkeiten.js' ? String(b).replace('NEUIGKEITEN=[', 'NEUIGKEITEN=[["99","01.01.2099",[["neu","🧪","Punkt aus der Zukunft","Beispiel."]]],') : b;
};
let quelle = ALT ? git : datei;
const server = http.createServer((q, r) => {
  const f = q.url.split('?')[0].slice(1) || 'index.html';
  try { const b = quelle(f); r.writeHead(200, {'content-type': typ[f.split('.').pop()] || 'text/plain'}); r.end(b); } catch { r.writeHead(404); r.end(); }
});
(async () => {
  await new Promise(ok => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), fehler = [];
  const c = await b.newContext({viewport: {width: 390, height: 800}, deviceScaleFactor: 2}), p = await c.newPage();
  p.setDefaultTimeout(9000);
  p.on('pageerror', e => fehler.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) fehler.push(m.text()); });
  const bild = n => BILDER && p.screenshot({path: path.join(BILDER, n + '.png')});
  const bereit = () => p.evaluate(async () => { await navigator.serviceWorker.ready; });
  const fenster = async w => { await p.waitForSelector('dialog.ff[open]'); assert.match(await p.innerText('dialog.ff'), w); };
  const suchen = () => p.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
  await p.goto(url); await bereit();
  if (ALT) {
    quelle = datei; await suchen();
    await p.waitForTimeout(1500);
    const frage = await p.locator('#updateDialog [data-update]').isVisible(); // Rechne wie ein Fuchs bis 1.2.1: lädt sich danach selbst neu
    if (frage) await Promise.all([p.waitForNavigation(), p.click('#updateDialog [data-update]')]);
    if (!frage && await p.locator('dialog.ff .haupt').isVisible()) { // ab 1.3.0 beziehungsweise Fassung 3
      await p.click('dialog.ff .haupt'); await p.waitForFunction(v => document.getElementById(document.getElementById('appVersion') ? 'appVersion' : 'version')?.textContent === v, version);
    } else { if (!frage) await p.goto(url); await fenster(/Update fertig[\s\S]*bisher[\s\S]*neu/); await p.click('.ff summary'); await bild('fertig'); await p.click('.ff .haupt'); }
    await p.reload(); await p.waitForTimeout(2500);
    assert.equal(await p.locator('dialog.ff').count(), 0, 'erscheint nur einmal');
  }
  quelle = kuenftig; await suchen();
  await fenster(/Neues Update ist da/); await p.click('.ff summary'); assert.match(await p.innerText('dialog.ff'), /Punkt aus der Zukunft/); await bild('update');
  await p.locator('.ff button', {hasText: 'Später'}).click(); await p.waitForTimeout(1500);
  assert.equal(await p.locator('dialog.ff').count(), 0, 'Später schließt');
  await p.reload(); await fenster(/Neues Update ist da/);
  await Promise.all([p.waitForNavigation(), p.click('.ff .haupt')]); await p.waitForTimeout(2500);
  assert.equal(await p.locator('dialog.ff').count(), 0, 'danach nicht doppelt');
  assert.deepEqual(await p.evaluate(async () => (await caches.keys()).length), 1, 'alter Speicher entfernt');
  await c.setOffline(true); await p.reload();
  for (const w of [320, 390, 1000]) {
    await p.setViewportSize({width: w, height: 800});
    const quer = () => p.evaluate(() => { const d = document.querySelector('dialog[open]') || document.documentElement; return d.scrollWidth - d.clientWidth; });
    assert(await quer() <= 0, 'Seite zu breit ' + w);
    await p.locator('footer').scrollIntoViewIfNeeded(); await bild('fuss-' + w);
    for (const [t, r] of [['Impressum', /32339 Espelkamp[\s\S]*Hobbyprojekt/], ['Datenschutz', /GitHub Pages[\s\S]*Nordrhein-Westfalen/]]) {
      await p.locator('footer button', {hasText: t}).click(); assert.match(await p.innerText('dialog[open]'), r); assert(await quer() <= 0, t); await p.locator('dialog[open] button').last().click();
    }
    await p.locator('footer button', {hasText: 'Weiterleiten'}).click();
    const wege = await p.$$eval('.ff a', l => l.map(a => decodeURIComponent(a.href)));
    assert(wege.length === 2 && wege[0].startsWith('https://wa.me/?text=') && wege[1].startsWith('mailto:?subject=') && wege.every(x => x.includes(adresse)), wege.join());
    assert(await quer() <= 0, 'Weiterleiten zu breit'); await bild('weiterleiten-' + w); await p.locator('.ff button', {hasText: 'Schließen'}).click();
  }
  assert.deepEqual(fehler, []);
  console.log('Update-Fenster, Fußzeile und Weiterleiten: alles in Ordnung'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
