/* LifePilot-Anbindung von MenuPilot (Pflichtenheft §7, §22, §57). Standardmässig AUS.
   Aktiv nur, wenn beim Bauen Serveradressen erlaubt wurden (LIFEPILOT_ORIGINS) und du sie unter Einstellungen einschaltest.
   - sendet geplante und bezahlte Einkaufskosten (menu.food-costs.v1) – keine Gesundheitsdaten
   - empfängt das freigegebene Lebensmittelbudget von «Finanzen» und zeigt es beim Einkauf
   - bestätigter Lockdown, fehlende Freigabe oder gesperrtes Gerät: Sperrbildschirm (gilt auch offline);
     LifePilot nicht erreichbar: MenuPilot läuft normal, nur der Austausch pausiert (ADR-0006) */
var LP_ORIGINS=(window.APP_BUILD&&Array.isArray(window.APP_BUILD.lifepilot))?window.APP_BUILD.lifepilot:[];
var lpClient=(typeof LifePilot!=='undefined')?LifePilot.createClient({app:'menupilot',allowedOrigins:LP_ORIGINS,onLock:(v,why)=>lpOverlay(v,why)}):null;

function lpOverlay(on,why){let el=document.getElementById('lplock'),others=[...document.body.children].filter(x=>x.id!=='lplock');
 if(on){if(!el){el=document.createElement('div');el.id='lplock';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');
   el.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font:16px system-ui,sans-serif';document.body.appendChild(el)}
  if(el.dataset.why===why&&el.firstChild){others.forEach(x=>{x.inert=true});return}el.dataset.why=why;
  el.innerHTML='<div><h2 style="margin:0 0 8px">LifePilot ist gesperrt</h2><p style="margin:0;opacity:.85">'+(why==='device_blocked'?'Dieses Gerät ist gesperrt.':why==='not_released'?'Diese App ist noch nicht wieder freigegeben. Die Freigabe erfolgt nur manuell durch den Systeminhaber.':'Sicherheitssperre aktiv. Die Wiederfreigabe erfolgt nur manuell durch den Systeminhaber.')+'</p>'+(why==='device_blocked'?'<p style="margin:12px 0 0;opacity:.85;font-size:14px">Neues Gerät? Dann ist es noch nicht eingetragen. Schlüssel-ID: <b>'+String((lpClient&&lpClient.cfg().keyId)||'–').replace(/[<>&"]/g,'')+'</b>. Den öffentlichen Schlüssel in der Verwaltungsseite eintragen, die Datei aufs NAS legen, dann «Erneut prüfen».</p><div style="margin-top:10px;font-size:14px"><label>Schlüssel-ID ändern (jedes Gerät braucht eine eigene, z. B. menu-s24): <input id="lplockkid" value="'+String((lpClient&&lpClient.cfg().keyId)||'').replace(/[<>&"]/g,'')+'" autocapitalize="off" spellcheck="false" style="color:#111;padding:6px;width:11em"></label> <button id="lplockkidsave" style="padding:8px 12px">Übernehmen</button><div id="lplockkidmsg" style="margin-top:6px;opacity:.85"></div></div><button id="lplockpub" style="margin-top:12px;padding:10px 16px">Öffentlichen Schlüssel anzeigen</button><pre id="lplockout" style="display:none;margin:12px auto 0;max-width:640px;white-space:pre-wrap;word-break:break-all;font-size:12px;text-align:left;background:#222;padding:10px;border-radius:8px;user-select:all"></pre><button id="lplockcopy" style="display:none;margin-top:8px;padding:10px 16px">Kopieren</button>':'')+'<br><button id="lpretry" style="margin-top:16px;padding:10px 16px">Erneut prüfen</button></div>';
  // 2.16.3: Ein noch nicht eingetragenes Gerät kam sonst nicht mehr an seinen öffentlichen Schlüssel (alles gesperrt). Der öffentliche Schlüssel ist nicht geheim; die Sperre bleibt bestehen.
  let pb=document.getElementById('lplockpub');if(pb)pb.onclick=async()=>{let o=document.getElementById('lplockout');try{o.textContent=JSON.stringify(await lpClient.publicJwk())}catch(e){o.textContent='Schlüssel nicht verfügbar'}o.style.display='block';document.getElementById('lplockcopy').style.display='inline-block'};
  let cb=document.getElementById('lplockcopy');if(cb)cb.onclick=async()=>{try{await navigator.clipboard.writeText(document.getElementById('lplockout').textContent);cb.textContent='Kopiert'}catch(e){cb.textContent='Bitte von Hand markieren'}};
  others.forEach(x=>{x.inert=true})}
 else if(el){el.remove();others.forEach(x=>{x.inert=false})}}

/** Kosten des laufenden Monats aus dem bestehenden Finanzexport (Abschnitt «lifepilot», Rappen, feste Referenzen). */
function lpMonth(){let ym=TODAY.slice(0,7),last=new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5,7),0)).getUTCDate();return[ym+'-01',ym+'-'+String(last).padStart(2,'0')]}
/** Revision je Referenz: steigt nur, wenn sich der Betrag ändert (Hub erkennt Wiederholungen als Duplikat). */
function lpEntries(){let[a,b]=lpMonth(),fc=financial(a,b).lifepilot;S.lpSent=S.lpSent||{};
 return fc.entries.map(e=>{let s=S.lpSent[e.purchase_ref];let rev=!s?1:(s.amount!==e.amount_minor?s.rev+1:s.rev);return{e:{...e,rev},changed:!s||s.amount!==e.amount_minor||!s.ok}})}

/** Empfang (Kontrollstufe 3): nur Budget von «Finanzen», Felder prüfen, älterer Stand wird nicht übernommen. */
function lpReceive(m){if(m.message_type==='menu.shopping-bought.v1')return m.verified_source==='einkauf'?lpBought(m.payload||{}):true;if(m.message_type!=='finance.food-budget.v1'||m.verified_source!=='finanzen')return true;let p=m.payload||{};
 let ok=/^\d{4}-\d{2}-\d{2}$/.test(p.period_start)&&/^\d{4}-\d{2}-\d{2}$/.test(p.period_end)&&['ok','knapp','ueberschritten'].includes(p.status)&&typeof p.as_of==='string'&&
  ['budget_minor','remaining_minor','week_budget_minor'].every(k=>p[k]===undefined||Number.isSafeInteger(p[k]));
 if(!ok)return true;if(S.lpBudget&&S.lpBudget.as_of>p.as_of)return true;
 S.lpBudget={period_start:p.period_start,period_end:p.period_end,status:p.status,budget_minor:p.budget_minor,remaining_minor:p.remaining_minor,week_budget_minor:p.week_budget_minor,as_of:p.as_of};return true}

/* ---------- «Einkauf» (2.15): alle offenen Artikel aller Listen als ein Stand senden, «gekauft» in den Vorrat übernehmen ---------- */
const LP_UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const lpTxt=(s,n)=>String(s??'').replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,n);
// Menüplan-Artikel: Referenz je Einkaufstag und Zutat (bleibt gleich, wenn sich nur die Menge ändert); eigene Artikel: je Eintrag
const lpShopKey=it=>it.from==='plan'&&it.row?'shop|'+it.row.date+'|'+it.key:'shop|'+it.id;
function lpShopList(){ensureL();syncPlan();let seen=new Set(),out=[];
 for(let l of S.lists)for(let it of l.items){let ref=lpRef(lpShopKey(it)),name=lpTxt(it.name,80);if(!LP_UUID.test(ref)||seen.has(ref)||!name)continue;seen.add(ref);
  let e={ref,name,cat:LCAT[it.cat]?it.cat:'so'},spec=lpTxt(it.spec,160);if(spec)e.spec=spec;
  if(it.row){e.due=it.row.date;let st=lpTxt(it.row.store,40),c=lpMinor(it.row.offerCost??it.row.regularCost);if(st)e.store=st;if(c>0)e.est_minor=c}out.push(e)}
 return out.slice(0,150)}
/** Unbekannte oder schon verarbeitete Referenzen haben keine Wirkung (gleiche Meldung zweimal = einmal im Vorrat). */
function lpBought(p){if(!Array.isArray(p.items)||p.items.length>200)return true;ensureL();
 for(let b of p.items){if(!b||!LP_UUID.test(b.ref||'')||!/^\d{4}-\d{2}-\d{2}$/.test(b.date||''))continue;
  let k=Object.keys(S.refs||{}).find(x=>x.startsWith('shop|')&&S.refs[x]===b.ref);if(!k)continue;
  for(let l of S.lists){let it=l.items.find(i=>lpShopKey(i)===k);if(it){lBought(it.id,l,b.date>TODAY?TODAY:b.date);break}}
  delete S.refs[k]}                                   // wird die Zutat später wieder gebraucht, ist es ein neuer Wunsch
 return true}
async function lpSendShop(){let items=lpShopList(),h=JSON.stringify(items),l=S.lpShop;if(l&&l.h===h&&Date.now()-l.at<12*3600e3)return false;
 let r=await lpClient.send('menu.shopping-list.v1','einkauf',{as_of:new Date().toISOString(),items},'Offene Einkäufe für «Einkauf»');
 if(r.result!=='forward'&&r.result!=='duplicate')return false;S.lpShop={h,at:Date.now()};return true}

var lpBusy=false;
async function lpTick(){if(!lpClient||!lpClient.enabled()||lpBusy)return;lpBusy=true;
 try{let s=await lpClient.checkStatus();if(s.locked||!lpClient.exchangeAllowed())return;let dirty=false;
  for(let{e,changed}of lpEntries()){if(!changed)continue;
   let r=await lpClient.send('menu.food-costs.v1','finanzen',e,'Einkaufskosten für «Finanzen»');
   if(r.result==='forward'||r.result==='duplicate'){S.lpSent[e.purchase_ref]={amount:e.amount_minor,rev:e.rev,ok:true};dirty=true}}
  let before=JSON.stringify(S.lpBudget||null);let got=await lpClient.receive(m=>lpReceive(m));if(got)dirty=true;
  if(JSON.stringify(S.lpBudget||null)!==before)dirty=true;
  if(await lpSendShop())dirty=true;
  if(dirty){save();if(['shop','settings','liste','pantry'].includes(tab)&&!$('dlg').open)render()}}
 catch(e){}finally{lpBusy=false}}

const lpChf=r=>'CHF '+(r/100).toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});
function lpBudgetPanel(){let b=S.lpBudget;if(!lpClient||!lpClient.enabled()||!b)return'';let lab={ok:'im Rahmen',knapp:'knapp',ueberschritten:'überschritten'}[b.status];
 return`<section class="panel" id="lpbudget"><h3>Lebensmittelbudget aus «Finanzen»</h3><p>${b.remaining_minor!==undefined?'Noch '+lpChf(b.remaining_minor)+' bis '+esc(b.period_end.split('-').reverse().join('.'))+(b.week_budget_minor!==undefined?' · diese Woche etwa '+lpChf(b.week_budget_minor):''):'Status: '+esc(lab)} <span class="chip">${esc(lab)}</span></p><p class="muted">Stand ${esc(new Date(b.as_of).toLocaleString('de-CH'))}. Berechnet in «Finanzen»; MenuPilot sieht keine Konten oder Einkommen.</p></section>`}

function lpCard(){if(!lpClient)return'';let c=lpClient.cfg(),st=lpClient.status();
 if(!LP_ORIGINS.length)return`<section class="panel"><h3>LifePilot <span class="chip">nicht verfügbar</span></h3><p class="muted">Diese App-Version wurde ohne LifePilot-Server gebaut.</p></section>`;
 return`<section class="panel" id="lpcard"><h3>LifePilot ${c.enabled?'<span class="chip">ein</span>':'<span class="chip">aus</span>'}</h3>
 <p class="muted">Verbindet MenuPilot über den LifePilot-Hub mit «Finanzen», «Einkauf» und dem Privatplaner. An «Finanzen» gehen nur geplante und bezahlte Einkaufskosten (Datum, Geschäft, Betrag), an «Einkauf» nur die offene Einkaufsliste, an den Privatplaner nur die Kochzeiten – keine Gesundheits- oder Ernährungsdaten.</p>
 ${c.enabled?`<p>Sicherheitsstatus: ${esc(st.state||'noch nicht geprüft')} · Generation ${esc(String(st.epoch))}</p>${lpClient.exchangeAllowed()?'':'<p><b>Austausch pausiert:</b> LifePilot ist gerade nicht erreichbar. MenuPilot funktioniert normal, der Austausch läuft von selbst weiter.</p>'}`:''}
 <div class="form"><label>Hub-Adresse <input id="lphub" value="${esc(c.hub||LP_ORIGINS[0]||'')}"></label><label>Security-Center-Adresse <input id="lpsc" value="${esc(c.sc||LP_ORIGINS[1]||'')}"></label><label>Schlüssel-ID dieses Geräts <input id="lpkey" value="${esc(c.keyId||'')}" placeholder="z. B. menu-s24"></label></div>
 <p><button type="button" class="btn primary" data-act="lpsave" data-on="${c.enabled?0:1}">${c.enabled?'Ausschalten':'Einschalten'}</button> <button type="button" class="btn" data-act="lppub">Öffentlichen Schlüssel anzeigen</button></p>
 <pre id="lppubout" style="white-space:pre-wrap;word-break:break-all;font-size:12px"></pre></section>`}

document.addEventListener('click',async e=>{let a=e.target.closest('[data-act^="lp"],#lpretry');if(!a||!lpClient)return;
 if(a.id==='lpretry'){lpTick();return}e.stopPropagation();e.preventDefault();
 try{if(a.dataset.act==='lpsave'){let on=a.dataset.on==='1';lpClient.configure({hub:$('lphub').value.trim(),sc:$('lpsc').value.trim(),keyId:$('lpkey').value.trim(),enabled:on});toast(on?'LifePilot eingeschaltet':'LifePilot ausgeschaltet');render();if(on)lpTick()}
  else if(a.dataset.act==='lppub'){$('lppubout').textContent=JSON.stringify(await lpClient.publicJwk())}}
 catch(err){toast(err.code==='origin_not_allowed'?'Diese Adresse ist in dieser App-Version nicht erlaubt':err.code==='invalid_key_id'?'Schlüssel-ID: 3–64 Zeichen a–z, 0–9, -':'Fehler: '+(err.code||'unbekannt'))}},true);

window.addEventListener('load',()=>{if(!lpClient||!lpClient.enabled())return;{const why=lpClient.initialLock();if(why)lpOverlay(true,why);}
 lpTick();setInterval(lpTick,60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)lpTick()})});

/* Kochzeiten an den Privatplaner (Vertrag «menu.cooking-plan.v1», Status vorbereitet).
   Wird automatisch gesendet, sobald LifePilot eingeschaltet ist; LifePilot bewahrt auf dem NAS nur den neusten Stand auf.
   Nur bei Änderungen senden (Prüfsumme), keine Gesundheits- oder Finanzdaten. */
var lpCookState={msg:''};
function lpCookStatus(){if(!lpClient||!lpClient.enabled())return null;return lpCookState.msg||'Noch nicht gesendet – wird beim nächsten Austausch übertragen.'}
async function lpCookTick(){if(!lpClient||!lpClient.enabled()||!lpClient.exchangeAllowed()||typeof cookingPlan!=='function')return;
 let f=[TODAY,S.settings.planStart||''].sort().pop(),pl=cookingPlan(f,add(f,13)),sum=JSON.stringify(pl.sessions);if(S.lpCookSum===sum)return;
 try{let r=await lpClient.send('menu.cooking-plan.v1','privatplaner',{period_start:pl.period.from,period_end:pl.period.to,sessions:pl.sessions,as_of:pl.as_of},'Kochzeiten für den Privatplaner');
  if(r.result==='forward'||r.result==='duplicate'){S.lpCookSum=sum;lpCookState.msg='Übertragen am '+new Date().toLocaleString('de-CH')+'.';save()}else lpCookState.msg=/Freigabe/.test(r.reason||'')?'Noch keine Freigabe: In der LifePilot-Verwaltung bei «3. Freigaben erteilen» einmal klicken.':/Nachrichtentyp/.test(r.reason||'')?'LifePilot auf dem NAS ist noch nicht aktualisiert (kennt die Kochzeiten noch nicht).':'Von LifePilot abgewiesen: '+String(r.reason||r.result||'?').slice(0,80)}
 catch(err){lpCookState.msg=(err&&err.code==='unverifiable')?'Austausch pausiert – LifePilot gerade nicht erreichbar. MenuPilot versucht es später automatisch wieder.':(err&&err.code==='locked')?'LifePilot ist gesperrt (Sicherheitssperre) – nichts übertragen.':'Übertragung fehlgeschlagen – MenuPilot versucht es später automatisch wieder.'}}
window.addEventListener('load',()=>{if(!lpClient)return;setTimeout(lpCookTick,5000);setInterval(lpCookTick,10*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(lpCookTick,2000)})});

// 2.16.4: Schlüssel-ID auf dem Sperrbildschirm ändern (z. B. wenn zwei Geräte dieselbe ID haben). Gibt keinen Zugang:
// die Sperre bleibt, bis das Security Center dieses Gerät mit dieser ID und diesem Schlüssel kennt.
document.addEventListener('click',e=>{let b=e.target.closest('#lplockkidsave');if(!b||!lpClient)return;e.preventDefault();e.stopPropagation();
 let id=(document.getElementById('lplockkid').value||'').trim().toLowerCase(),m=document.getElementById('lplockkidmsg');
 if(!/^[a-z0-9-]{3,64}$/.test(id)){m.textContent='Nur a–z, 0–9 und «-», 3–64 Zeichen.';return}
 try{let c=lpClient.cfg();lpClient.configure({hub:c.hub,sc:c.sc,keyId:id,enabled:true});m.textContent='Übernommen: '+id+'. Jetzt den öffentlichen Schlüssel mit dieser ID in der Verwaltungsseite eintragen, die Datei «'+id+'.json» aufs NAS legen und «Erneut prüfen».';
  let el=document.getElementById('lplock');if(el){let bb=el.querySelector('p b');if(bb)bb.textContent=id}}catch(err){m.textContent='Fehler: '+(err.code||err.message)}},true);
