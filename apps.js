'use strict';
/* Mehrere Apps. Die Boule Arena läuft unverändert über kern.js.
   Jede weitere App hat einen eigenen Schlüssel, ein eigenes Kürzel am Anfang der Anforderung
   und eine eigene Kennung in der Unterschrift. So gilt ein Code nie für eine andere App.
   App-Datei (privat): {"app":"Name","kuerzel":"XY1","kennung":"MeineApp.Activation.v1","n":"…","d":"…"} */
const ARENA={app:'Boule Arena',kuerzel:'BA1',kennung:'BouleArena.Activation.v1',n:OEFFENTLICH.n};
const AppCode=(()=>{
 const utf8=new TextEncoder(),big=h=>BigInt('0x'+h);
 function lesen(wert,apps){
  const v=String(wert||'').trim().toUpperCase().replace(/\s+/g,''),k=v.split('-')[0],a=apps.find(x=>x.kuerzel===k);
  if(!a)throw Error(/^[A-Z]{2}\d$/.test(k)?`Die App mit dem Kürzel ${k} ist hier nicht eingerichtet.`:'Ungültiger Anforderungscode.');
  const p=BAActivation.parseRequest('BA1'+v.slice(3));
  return {...p,request:k+p.request.slice(3),app:a};
 }
 function block(p){
  if(p.app.kuerzel==='BA1')return BAActivation.encoded(p.request);
  const h=BAActivation.hex(BAActivation.sha256(utf8.encode(p.app.kennung+':'+p.request.slice(4).replace(/-/g,'')))),pre='3031300d060960864801650304020105000420';
  return '0001'+'ff'.repeat(256-3-(pre.length+h.length)/2)+'00'+pre+h;
 }
 function signieren(p){
  const {n,d}=p.app,soll=block(p),x=BAActivation.modPow(big(soll),big(d),big(n));
  if(BAActivation.modPow(x,65537n,big(n)).toString(16).padStart(512,'0')!==soll)throw Error('Schlüsselprüfung fehlgeschlagen.');
  const code='BF1.'+BAActivation.b64(BAActivation.byteHex(x.toString(16).padStart(512,'0')));
  if(p.app.kuerzel==='BA1'&&!BAActivation.verify(p.request,code,OEFFENTLICH.n))throw Error('Schlüsselprüfung fehlgeschlagen.');
  return code;
 }
 /* Private Datei lesen: Startdatei, bisheriges Werkzeug oder App-Datei. */
 function datei(text){
  const w=(k,m)=>text.match(new RegExp(`"${k}"\\s*:\\s*"(${m})"`))?.[1],n=w('n','[0-9a-f]{512}'),d=w('d','[0-9a-f]{100,512}');
  if(!n||!d)throw Error('In dieser Datei ist kein Schlüssel.');
  let a;
  if(n===ARENA.n)a={...ARENA,d};
  else{
   a={app:w('app','[^"\\\\]{1,30}'),kuerzel:w('kuerzel','[A-Z]{2}\\d'),kennung:w('kennung','[A-Za-z0-9.]{5,60}'),n,d};
   if(!a.app||!a.kuerzel||!a.kennung)throw Error('Der Schlüssel gehört nicht zur Boule Arena, und die Angaben zur App fehlen.');
   if(a.kuerzel===ARENA.kuerzel||a.kennung===ARENA.kennung)throw Error('Kürzel und Kennung der Boule Arena sind geschützt.');
  }
  try{signieren(lesen(a.kuerzel+BAActivation.makeRequest('Test').slice(3),[a]))}catch{throw Error('Der Schlüssel in dieser Datei ist beschädigt.')}
  return a;
 }
 function hinzufuegen(apps,a){
  const alt=apps.find(x=>x.kuerzel===a.kuerzel);
  if(alt&&(alt.n!==a.n||alt.kennung!==a.kennung))throw Error(`Das Kürzel ${a.kuerzel} gehört schon zu „${alt.app}“.`);
  if(!alt&&apps.some(x=>x.n===a.n||x.kennung===a.kennung))throw Error('Schlüssel oder Kennung gehört schon zu einer anderen App.');
  return alt?apps.map(x=>x===alt?a:x):[...apps,a];
 }
 return {lesen,signieren,datei,hinzufuegen};
})();
