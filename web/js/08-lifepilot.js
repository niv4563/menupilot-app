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
  el.innerHTML='<div><h2 style="margin:0 0 8px">LifePilot ist gesperrt</h2><p style="margin:0;opacity:.85">'+(why==='device_blocked'?'Dieses Gerät ist gesperrt.':why==='not_released'?'Diese App ist noch nicht wieder freigegeben. Die Freigabe erfolgt nur manuell durch den Systeminhaber.':'Sicherheitssperre aktiv. Die Wiederfreigabe erfolgt nur manuell durch den Systeminhaber.')+'</p><button id="lpretry" style="margin-top:16px;padding:10px 16px">Erneut prüfen</button></div>';
  others.forEach(x=>{x.inert=true})}
 else if(el){el.remove();others.forEach(x=>{x.inert=false})}}

/** Kosten des laufenden Monats aus dem bestehenden Finanzexport (Abschnitt «lifepilot», Rappen, feste Referenzen). */
function lpMonth(){let ym=TODAY.slice(0,7),last=new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5,7),0)).getUTCDate();return[ym+'-01',ym+'-'+String(last).padStart(2,'0')]}
/** Revision je Referenz: steigt nur, wenn sich der Betrag ändert (Hub erkennt Wiederholungen als Duplikat). */
function lpEntries(){let[a,b]=lpMonth(),fc=financial(a,b).lifepilot;S.lpSent=S.lpSent||{};
 return fc.entries.map(e=>{let s=S.lpSent[e.purchase_ref];let rev=!s?1:(s.amount!==e.amount_minor?s.rev+1:s.rev);return{e:{...e,rev},changed:!s||s.amount!==e.amount_minor||!s.ok}})}

/** Empfang (Kontrollstufe 3): nur Budget von «Finanzen», Felder prüfen, älterer Stand wird nicht übernommen. */
function lpReceive(m){if(m.message_type!=='finance.food-budget.v1'||m.verified_source!=='finanzen')return true;let p=m.payload||{};
 let ok=/^\d{4}-\d{2}-\d{2}$/.test(p.period_start)&&/^\d{4}-\d{2}-\d{2}$/.test(p.period_end)&&['ok','knapp','ueberschritten'].includes(p.status)&&typeof p.as_of==='string'&&
  ['budget_minor','remaining_minor','week_budget_minor'].every(k=>p[k]===undefined||Number.isSafeInteger(p[k]));
 if(!ok)return true;if(S.lpBudget&&S.lpBudget.as_of>p.as_of)return true;
 S.lpBudget={period_start:p.period_start,period_end:p.period_end,status:p.status,budget_minor:p.budget_minor,remaining_minor:p.remaining_minor,week_budget_minor:p.week_budget_minor,as_of:p.as_of};return true}

var lpBusy=false;
async function lpTick(){if(!lpClient||!lpClient.enabled()||lpBusy)return;lpBusy=true;
 try{let s=await lpClient.checkStatus();if(s.locked||!lpClient.exchangeAllowed())return;let dirty=false;
  for(let{e,changed}of lpEntries()){if(!changed)continue;
   let r=await lpClient.send('menu.food-costs.v1','finanzen',e,'Einkaufskosten für «Finanzen»');
   if(r.result==='forward'||r.result==='duplicate'){S.lpSent[e.purchase_ref]={amount:e.amount_minor,rev:e.rev,ok:true};dirty=true}}
  let before=JSON.stringify(S.lpBudget||null);await lpClient.receive(m=>lpReceive(m));
  if(JSON.stringify(S.lpBudget||null)!==before)dirty=true;
  if(dirty){save();if(['shop','settings'].includes(tab))render()}}
 catch(e){}finally{lpBusy=false}}

const lpChf=r=>'CHF '+(r/100).toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});
function lpBudgetPanel(){let b=S.lpBudget;if(!lpClient||!lpClient.enabled()||!b)return'';let lab={ok:'im Rahmen',knapp:'knapp',ueberschritten:'überschritten'}[b.status];
 return`<section class="panel" id="lpbudget"><h3>Lebensmittelbudget aus «Finanzen»</h3><p>${b.remaining_minor!==undefined?'Noch '+lpChf(b.remaining_minor)+' bis '+esc(b.period_end.split('-').reverse().join('.'))+(b.week_budget_minor!==undefined?' · diese Woche etwa '+lpChf(b.week_budget_minor):''):'Status: '+esc(lab)} <span class="chip">${esc(lab)}</span></p><p class="muted">Stand ${esc(new Date(b.as_of).toLocaleString('de-CH'))}. Berechnet in «Finanzen»; MenuPilot sieht keine Konten oder Einkommen.</p></section>`}

function lpCard(){if(!lpClient)return'';let c=lpClient.cfg(),st=lpClient.status();
 if(!LP_ORIGINS.length)return`<section class="panel"><h3>LifePilot <span class="chip">nicht verfügbar</span></h3><p class="muted">Diese App-Version wurde ohne LifePilot-Server gebaut.</p></section>`;
 return`<section class="panel" id="lpcard"><h3>LifePilot ${c.enabled?'<span class="chip">ein</span>':'<span class="chip">aus</span>'}</h3>
 <p class="muted">Verbindet MenuPilot über den LifePilot-Hub mit «Finanzen». Gesendet werden nur geplante und bezahlte Einkaufskosten (Datum, Geschäft, Betrag) – keine Gesundheits- oder Ernährungsdaten.</p>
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
