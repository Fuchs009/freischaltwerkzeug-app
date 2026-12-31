'use strict';
const el=id=>document.getElementById(id),SPEICHER='freischalten.tresor.v1',RUNDEN=600000,SPERRE_MS=5*60*1000;
let apps=null,tresor=null,checked=null,verborgenSeit=0;
const zeige=was=>{for(const id of ['setup','lock','tool'])el(id).hidden=id!==was};
const b64=BAActivation.b64,unb64=BAActivation.unb64;

/* Tresor: AES-256-GCM, Schlüssel aus dem Passwort per PBKDF2. Das Passwort wird nie gespeichert. */
async function ableiten(pw,salz,runden){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:salz,iterations:runden},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function neuerTresor(pw){const salz=crypto.getRandomValues(new Uint8Array(16));return {salz,runden:RUNDEN,k:await ableiten(pw,salz,RUNDEN)}}
async function speichern(liste,{salz,runden,k}){
 const iv=crypto.getRandomValues(new Uint8Array(12)),inhalt=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(liste)));
 localStorage.setItem(SPEICHER,JSON.stringify({v:1,runden,salz:b64(salz),iv:b64(iv),inhalt:b64(new Uint8Array(inhalt))}));
}
async function aufschliessen(pw){
 const t=JSON.parse(localStorage.getItem(SPEICHER)),salz=unb64(t.salz),k=await ableiten(pw,salz,t.runden);
 return [JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(t.iv)},k,unb64(t.inhalt)))),{salz,runden:t.runden,k}];
}
function leeren(){checked=null;el('details').hidden=el('result').hidden=true;el('code').textContent=el('status').textContent=el('copyStatus').textContent=''}
function liste(){el('apps').replaceChildren(...apps.map(a=>{const li=document.createElement('li');li.textContent=`${a.app} (${a.kuerzel})`;return li}))}
function oeffnen(a,t){apps=a;tresor=t;liste();zeige('tool')}
function sperren(){apps=tresor=null;leeren();el('apps').replaceChildren();el('addStatus').textContent='';el('addFile').value='';el('verwalten').open=el('pwAendern').open=false;el('pwForm').reset();el('pwStatus').textContent='';el('request').value='';el('reset').hidden=true;el('lockStatus').textContent='';zeige(localStorage.getItem(SPEICHER)?'lock':'setup')}

el('setupForm').onsubmit=async e=>{e.preventDefault();const s=el('setupStatus');s.textContent='';
 if(el('pw1').value!==el('pw2').value){s.textContent='Die Passwörter sind nicht gleich.';return}
 el('setupGo').disabled=true;
 try{const a=AppCode.datei(await el('file').files[0].text());if(a.kuerzel!=='BA1')throw Error('Bitte zuerst die private Startdatei der Boule Arena auswählen.');
  const t=await neuerTresor(el('pw1').value);await speichern([a],t);navigator.storage?.persist?.().catch(()=>{});el('setupForm').reset();oeffnen([a],t)}
 catch(x){s.textContent=x.message||'Einrichten fehlgeschlagen.'}finally{el('setupGo').disabled=false}};
el('lockForm').onsubmit=async e=>{e.preventDefault();const pw=el('pw').value;el('pw').value='';el('lockStatus').textContent='';el('lockGo').disabled=true;
 try{oeffnen(...await aufschliessen(pw))}catch{el('lockStatus').textContent='Passwort falsch.'}finally{el('lockGo').disabled=false}};
el('forgot').onclick=()=>{el('reset').hidden=!el('reset').hidden};
el('resetGo').onclick=()=>{localStorage.removeItem(SPEICHER);sperren()};
el('lockAgain').onclick=sperren;
el('addFile').onchange=async()=>{const f=el('addFile').files[0],s=el('addStatus');if(!f||!apps)return;s.textContent='';
 try{const a=AppCode.datei(await f.text()),t=tresor;if(!apps)return;const neu=AppCode.hinzufuegen(apps,a);await speichern(neu,t);if(tresor!==t)return;apps=neu;leeren();liste();s.textContent=`„${a.app}“ ist eingerichtet.`}
 catch(x){s.textContent=x.message||'Hinzufügen fehlgeschlagen.'}finally{el('addFile').value=''}};
/* Neues Passwort: erst das bisherige prüfen, dann alle Schlüssel neu verschlüsseln. Vorher bleibt der alte Stand gültig. */
el('pwForm').onsubmit=async e=>{e.preventDefault();const s=el('pwStatus');s.textContent='';
 if(el('pwNeu1').value!==el('pwNeu2').value){s.textContent='Die neuen Passwörter sind nicht gleich.';return}
 el('pwGo').disabled=true;const alt=el('pwAlt').value,neu=el('pwNeu1').value;
 try{let a;try{[a]=await aufschliessen(alt)}catch{throw Error('Das bisherige Passwort ist falsch.')}
  const t=await neuerTresor(neu);await speichern(a,t);if(apps){apps=a;tresor=t;el('pwForm').reset();s.textContent='Neues Passwort gespeichert.'}}
 catch(x){s.textContent=x.message||'Ändern fehlgeschlagen.'}finally{el('pwGo').disabled=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)verborgenSeit=Date.now();else if(apps&&Date.now()-verborgenSeit>SPERRE_MS)sperren()});

el('request').oninput=leeren;
function pruefen(){leeren();try{checked=AppCode.lesen(el('request').value,apps);el('app').textContent=checked.app.app;el('request').value=checked.request;el('name').textContent=checked.name;el('date').textContent=BAActivation.localTime(checked);el('nonce').textContent=checked.nonce;el('details').hidden=false;el('status').textContent='Anforderung gültig. Prüfe App und Namen.'}catch(x){el('status').textContent=x.message||'Anforderung ungültig.'}}
el('inspect').onclick=pruefen;
el('paste').onclick=async()=>{try{el('request').value=await navigator.clipboard.readText();pruefen()}catch{el('status').textContent='Bitte lange in das Feld tippen und „Einfügen“ wählen.'}};
el('generate').onclick=()=>{try{if(!checked||!apps)throw Error('Anforderung erneut prüfen.');el('code').textContent=AppCode.signieren(checked);el('result').hidden=false;el('status').textContent='Freischaltcode erstellt und geprüft.'}catch(x){el('status').textContent=x.message}};
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('code').textContent);el('copyStatus').textContent='Kopiert.'}catch{el('copyStatus').textContent='Bitte den Code markieren und von Hand kopieren.'}};
el('share').hidden=!navigator.share;
el('share').onclick=()=>navigator.share({text:el('code').textContent}).catch(()=>{});

let angebot=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();angebot=e;el('install').hidden=false});
addEventListener('appinstalled',()=>{el('install').hidden=true});
el('install').onclick=()=>{angebot?.prompt();angebot=null;el('install').hidden=true};

/* Fußzeile, Update-Fenster und „Weiterleiten“ (fuchsfenster.js). Verschickt wird nur der Link, nie Schlüssel oder Codes. */
const VERSION='4'; // muss zu VERSION in sw.js passen
for(const n of ['impressum','datenschutz']){const f=el(n+'Fenster');el(n).onclick=()=>{f.showModal();f.scrollTop=0};f.querySelector('button').onclick=()=>f.close()}
el('version').textContent=VERSION;el('neues').onclick=FuchsFenster.neuigkeiten;el('weiterleiten').onclick=FuchsFenster.teilen;
let sw=null,neustart=false;
FuchsFenster.start({version:VERSION,prefix:'freischalten-',url:'https://freischaltung.fuchs-boule.de/',betreff:'Freischaltwerkzeug',
 text:'Hier ist der Link zum Freischaltwerkzeug. Zum Einrichten brauchst du deine eigene private Datei:',
 sicher:'Deine Schlüssel und dein Passwort bleiben erhalten.',hinweis:'Verschickt wird nur der Link zur App. Schlüssel, Passwort und Codes bleiben auf deinem Gerät.',
 wartet:()=>!!sw?.waiting,installieren(){neustart=true;sw.waiting.postMessage({type:'SKIP_WAITING'})},
 frei:()=>![...document.querySelectorAll('input,textarea')].some(x=>x.value)}); // nie mitten in einer Eingabe
navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(neustart)location.reload()});
navigator.serviceWorker?.register('sw.js',{updateViaCache:'none'}).then(r=>{sw=r;FuchsFenster.angebot();
 r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)FuchsFenster.angebot()})});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
sperren();
