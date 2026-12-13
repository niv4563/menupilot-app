'use strict';
// ---------- ICS-Export ----------
function exportICS(){let [a,b]=range(),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MenuPilot//DE-CH','CALSCALE:GREGORIAN'],stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),e=x=>String(x).replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');for(let d of days(a,b))for(let [j,k] of SLOTS.entries()){let s=effective(d,k);if(s.t==='none')continue;let n=slotLabel(d,k).name;L.push('BEGIN:VEVENT',`UID:${d}-${k}@menupilot.local`,`DTSTAMP:${stamp}`,`DTSTART:${d.replace(/-/g,'')}T${S.settings.times[j].replace(':','')}00`,`SUMMARY:${e(SLOT_NAMES[k]+': '+n)}`,'END:VEVENT')}for(let d of new Set(shopping(a,b).rows.map(r=>r.date)))L.push('BEGIN:VEVENT',`UID:${d}-shop@menupilot.local`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${d.replace(/-/g,'')}`,'SUMMARY:Lebensmittel einkaufen','END:VEVENT');L.push('END:VCALENDAR');download(`MenuPilot-${a}.ics`,L.join('\r\n')+'\r\n','text/calendar')}

// ---------- Ereignisse ----------
function openDlg(html){let d=$('dlg');d.innerHTML=html;if(!d.open)d.showModal()}
function closeDlg(){let d=$('dlg');if(d.open)d.close();dlgCtx=null}
function setSlot(d,k,v){S.days[d]=S.days[d]||{};let fx=$('fzextra')?.checked;let s=v==='left'?{t:'left'}:v==='ext'?{t:'ext'}:v==='none'?{t:'none'}:v.startsWith('fz:')?{t:'fz',pid:v.slice(3)}:{t:'r',id:v.slice(2)};if(s.t==='r'&&fx&&recipe(s.id).flags.has('f'))s.fzExtra=2;if(s.t==='ext'){}s.manual=true;S.days[d][k]=s;delete S.done[doneKey(d,k)];if(S.settings.zeroWaste){let f=d<TODAY?TODAY:add(d,-3)<TODAY?TODAY:add(d,-3);zeroWaste(f,add(f,7))}}
document.addEventListener('click',async e=>{let b=e.target.closest('button,[data-act="goweek"]');if(!b)return;if(b.dataset.step){let el=$(b.dataset.step);el.value=Math.max(Number(el.min),Math.min(Number(el.max),(Number(el.value)||0)+Number(b.dataset.d)));return}if(b.dataset.tab){tab=b.dataset.tab;closeDlg();render();scrollTo(0,0);return}if(b.dataset.view){view=b.dataset.view;if(view!=='month')W=monday(W);render();return}if(b.dataset.shopdays){shopDays=Number(b.dataset.shopdays);render();return}if(b.dataset.daysel){selDay=b.dataset.daysel;render();return}
 let a=b.dataset.act;if(!a)return;e.preventDefault();let id=b.dataset.id,d=b.dataset.d,k=b.dataset.k,i=Number(b.dataset.i);
 switch(a){
 case'prev':W=view==='month'&&tab==='plan'?(()=>{let m=date(W);return iso(new Date(m.getFullYear(),m.getMonth()-1,1))})():add(W,tab==='shop'?-shopDays:view==='2w'?-14:-7);break;
 case'next':W=view==='month'&&tab==='plan'?(()=>{let m=date(W);return iso(new Date(m.getFullYear(),m.getMonth()+1,1))})():add(W,tab==='shop'?shopDays:view==='2w'?14:7);break;
 case'todayw':W=view==='month'?iso(new Date(date(TODAY).getFullYear(),date(TODAY).getMonth(),1)):monday(TODAY);break;
 case'goweek':W=monday(d);view='week';break;
 case'gen':{let [x,y]=range();let from=x<TODAY?TODAY:x;if(from>y){toast('Zeitraum liegt in der Vergangenheit.');return}if(!confirm(`${diffDays(from,y)+1} Tage ab ${nice(from)} planen? Manuell gewählte und bereits erfasste Mahlzeiten bleiben erhalten.`))return;generate(from,diffDays(from,y)+1);toast('Zeitraum geplant.');break}
 case'pick':openDlg(pickDialog(d,k));setTimeout(()=>$('pickq')?.focus(),50);return;
 case'setslot':if(!dlgCtx)return;setSlot(dlgCtx.d,dlgCtx.k,b.dataset.v);closeDlg();save();render();toast('Geändert – Einkauf und Kosten aktualisiert.');return;
 case'done':openDlg(doneDialog(d,k));return;
 case'confirmdone':{let {d:dd,k:kk}=dlgCtx,ef=effective(dd,kk),rid=ef.id,min=$('donemin')?.value,rt=document.querySelector('input[name=rating]:checked');let res=markDone(dd,kk,min);if(rt)S.ratings[rid]=Number(rt.value);closeDlg();save();render();toast(res.ok?(res.missing.length?'Erfasst. Nicht im Vorrat erfasst: '+res.missing.map(x=>I[x].name).join(', '):'Erfasst und aus dem Vorrat ausgebucht.'):res.msg);return}
 case'undone':delete S.done[doneKey(d,k)];toast('Markierung entfernt. Ausgebuchte Mengen ggf. im Vorrat korrigieren.');break;
 case'dayflags':openDlg(dayFlagDialog(d));return;
 case'savedayflags':{let dd=dlgCtx.d,f=S.dayFlags[dd]={...(S.dayFlags[dd]||{})};f.type=$('dftype').value||undefined;f.busy=$('dfbusy').checked;f.training=$('dftrain').checked;f.away=$('dfaway').checked;f.sport=$('dfsport').checked;f.guestsL=Math.max(0,Math.min(10,+$('dfgl').value||0));f.guestsD=Math.max(0,Math.min(10,+$('dfgd').value||0));delete f.src;let th=$('dftheme').value,sl=[...document.querySelectorAll('input[name=dfslot]:checked')].map(x=>x.value);if(th==='auto')delete S.dayThemes[dd];else S.dayThemes[dd]={theme:th,slots:sl.length?sl:['d']};if(!b.dataset.keep){if(S.days[dd])for(let k of SLOTS)if(S.days[dd][k])delete S.days[dd][k].manual;generate(dd,1);toast('Tag neu geplant.')}closeDlg();break}
 case'close':closeDlg();return;
 case'eatout':openDlg(eatOutDialog(d,k));return;
 case'eatouttoday':openDlg(eatTodayDialog());return;
 case'eatoutslot':openDlg(eatOutDialog(TODAY,k));return;
 case'confirmeatout':{let {d:dd,k:kk}=dlgCtx;let c=Number($('eocost').value)||null,ti=$('eotitle').value.trim();let res=skipMeal(dd,kk,c,ti?ti:null);closeDlg();toast(res.moved?`«${res.recipe}» verschoben auf ${niceL(res.moved.date)} ${SLOT_NAMES[res.moved.slot]}.${res.dropped?' Dafür entfällt «'+res.dropped+'».':''}`:res.recipe?`«${res.recipe}» entfällt – Einkaufsliste angepasst.`:'Als auswärts eingetragen.');break}
 case'moveeat':openDlg(moveEatDialog(d,k));return;
 case'confirmmove':{let {d:dd,k:kk}=dlgCtx,nd=$('mvdate').value,ns=$('mvslot').value;if(!nd||nd<TODAY){toast('Bitte ein Datum ab heute wählen.');return}let x=ev(dd,kk);if(x){S.events=S.events.filter(e=>!(e.date===nd&&e.slot===ns));x.date=nd;x.slot=ns}fillEmpty(dd<TODAY?TODAY:dd,dd);if(S.settings.zeroWaste)zeroWaste(TODAY,add(TODAY,13));closeDlg();toast('Verschoben – Einkauf angepasst.');break}
 case'athome':{let x=ev(d,k);if(x){S.events=S.events.filter(e=>e!==x);if(x.source==='plan')(S.eatOutSkip=S.eatOutSkip||[]).push(d)}S.days[d]=S.days[d]||{};delete S.days[d][k];fillEmpty(d<TODAY?TODAY:d,d);if(S.settings.zeroWaste)zeroWaste(TODAY,add(TODAY,13));toast('Mahlzeit zu Hause neu geplant.');break}
 case'checkin':openDlg(checkinDialog());return;
 case'snooze':S.checkinSnooze=add(TODAY,7);break;
 case'savecheckin':{const g=id=>Math.max(0,Number($(id).value)||0);saveCheckin({meat:g('ci_meat'),fish:g('ci_fish'),genuss:g('ci_genuss'),tamil:g('ci_tamil'),time:Math.max(10,g('ci_time')),newShare:g('ci_new')});if(!b.dataset.keep){let from=TODAY;generate(from,14);toast('Gespeichert – die nächsten 14 Tage wurden neu geplant.')}else toast('Gespeichert.');closeDlg();break}
 case'challengeok':{let d=acceptChallenge();toast('Eingeplant am '+niceL(d)+'. En Guete!');break}
 case'challengeskip':{let id=pickChallenge(S.challenge?.id);if(id)S.challenge={week:monday(TODAY),id,status:'offen'};break}
 case'novel':rf.novel=!rf.novel;break;
 case'more':openDlg(`<div class="dlghead"><h2>Mehr</h2><button class="btn" data-act="close">Schliessen</button></div><div style="display:flex;flex-direction:column;gap:4px">${NAV.slice(4).map(([k,n])=>`<button class="navbtn ${tab===k?'active':''}" data-tab="${k}">${ico(k)}<span>${n}</span></button>`).join('')}</div>`);return;
 case'recipe':openDlg(recipeDialog(id,Number(b.dataset.p)||1));return;
 case'fav':S.favorites=S.favorites.includes(id)?S.favorites.filter(x=>x!==id):[...S.favorites,id];save();if($('dlg').open){openDlg(recipeDialog(id,Number($('portions')?.value)||1));render();return}break;
 case'rate':S.ratings[id]=Number(b.dataset.v);save();openDlg(recipeDialog(id,Number($('portions')?.value)||1));render();return;
 case'dislike':S.disliked=S.disliked.includes(id)?S.disliked.filter(x=>x!==id):[...S.disliked,id];save();openDlg(recipeDialog(id,Number($('portions')?.value)||1));render();toast(S.disliked.includes(id)?'Wird nicht mehr vorgeschlagen.':'Wird wieder vorgeschlagen.');return;
 case'addplan':{let dd=$('addd').value,kk=$('adds').value;if(!dd)return;setSlot(dd,kk,'r:'+id);closeDlg();save();render();toast('In den Plan übernommen.');return}
 case'rsearch':rf.q=$('rq').value;break;
 case'favonly':rf.fav=!rf.fav;break;
 case'rtemplate':download('MenuPilot-Rezeptvorlage.json',JSON.stringify({hinweis:'Liste von Rezepten. meal: F/H/Z; seasons: J oder Kombination aus F,S,H,W; t: [Vorbereitung, aktiv, passiv] in Minuten; flags siehe flagNamen; items: Zutatenschlüssel → Menge pro Portion in der Einheit des Zutatenstamms.',flagNamen:FLAG_NAMES,zutaten:Object.fromEntries(Object.values(I).map(i=>[i.key,`${i.name} (${i.unit}, Packung ${i.pack})`])),rezepte:[{id:'eigen1',name:'Mein Gericht',meal:'H',cuisine:'Schweiz',seasons:'J',t:[10,15,0],diff:1,flags:'t',items:{reis:75,ei:2,erbsen:80},steps:['Schritt 1','Schritt 2'],source:'Eigenes Rezept'}]},null,2));return;
 case'rexport':download('MenuPilot-eigene-Rezepte.json',JSON.stringify({rezepte:S.customRecipes},null,2));return;
 case'freeze':freezeItem(S.pantry[i]);toast('Eingefroren – mit Datum beschriften.');break;
 case'thaw':thawItem(S.pantry[i]);toast('Im Kühlschrank auftauen, nicht roh wieder einfrieren.');break;
 case'open':{let p=S.pantry[i];p.opened=TODAY;let oe=add(TODAY,I[p.key].open);if(!p.expiry||oe<p.expiry)p.expiry=oe;break}
 case'used':S.pantry.splice(i,1);break;
 case'waste':{let p=S.pantry[i],max=p.recipeId?p.portions:p.amount;let v=prompt(`Entsorgte Menge (${p.recipeId?'Portionen':p.key?unitOf(p.key):'Stk.'}), max. ${max}:`,max);if(v===null)return;let reason=prompt('Grund (optional): z. B. verdorben, zu viel gekauft, vergessen','')||'';wasteItem(p,Math.min(Number(v)||0,max),reason);toast('Erfasst. Die Planung berücksichtigt das künftig.');break}
 case'complete':{let [dd,st]=b.dataset.g.split('|'),sh=shopping(W,add(W,shopDays-1)),rows=sh.rows.filter(r=>r.date===dd&&r.store===st&&S.checks[rowKey(r)]);if(!rows.length){toast('Zuerst gekaufte Positionen abhaken.');return}completePurchase(rows,TODAY);toast(rows.length+' Positionen in den Vorrat übernommen.');break}
 case'copyshop':{let sh=shopping(W,add(W,shopDays-1)),t=sh.rows.map(r=>`${niceL(r.date)} | ${r.store} | ${r.label} ${I[r.key].name}`).join('\n');try{await navigator.clipboard.writeText(t);toast('Liste kopiert.')}catch{download('Einkaufsliste.txt',t,'text/plain')}return}
 case'finjson':download(`MenuPilot-Finanzen-${W}.json`,JSON.stringify(financial(W,add(W,shopDays-1)),null,2));return;
 case'fincsv':{let f=financial(W,add(W,shopDays-1)),q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';download(`MenuPilot-Finanzen-${W}.csv`,'\ufeff'+['Datum;Händler;Beschreibung;Kategorie;Währung;Plan regulär CHF;Schätzung;Bestätigte Aktion CHF;Ist CHF;Gekauft',...f.items.map(r=>[r.date,r.merchant,r.description,f.category,f.currency,r.plannedAmount,r.plannedAmountIsEstimate?'ja':'nein',r.confirmedOfferAmount,r.actualAmount,r.purchased?'ja':'nein'].map(q).join(';'))].join('\r\n'),'text/csv;charset=utf-8');return}
 case'deloffer':S.offers=S.offers.filter(o=>o.id!==id);break;
 case'delevent':{let x=S.events[i];if(x&&x.source==='plan')(S.eatOutSkip=S.eatOutSkip||[]).push(x.date);S.events.splice(i,1);if(x&&x.date>=TODAY){S.days[x.date]=S.days[x.date]||{};delete S.days[x.date][x.slot];fillEmpty(x.date,x.date)}break}
 case'ics':exportICS();return;
 case'resetweights':S.settings.weights={...DEFAULT_WEIGHTS};break;
 case'resetlearn':if(!confirm('Bewertungen, Favoriten und Ausschlüsse zurücksetzen?'))return;S.ratings={};S.disliked=[];S.favorites=[];break;
 case'resetlog':if(!confirm('Koch-Historie (gelernte Zeiten, Häufigkeiten) löschen?'))return;S.cookLog=[];break;
 case'backup':download(`MenuPilot-Backup-${TODAY}.json`,JSON.stringify(S,null,2));return;
 case'reset':if(!confirm('Alle lokalen MenuPilot-Daten löschen?'))return;S=defaults();rebuildRecipes();W=monday(TODAY);break;
 case'tests':testResults=runTests();break;
 default:return}
 save();render()});
document.addEventListener('input',e=>{let t=e.target;if(t.id==='pickq')$('picklist').innerHTML=pickList(t.value);if(t.dataset.wout)$('wo_'+t.dataset.wout).textContent=t.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='rq'){rf.q=e.target.value;render()}});
document.addEventListener('change',async e=>{let t=e.target;
 if(t.dataset.rf!==undefined){rf[t.dataset.rf]=t.value;render();return}
 if(t.dataset.check){S.checks[t.dataset.check]=t.checked;save();render();return}
 if(t.dataset.actual){if(t.value==='')delete S.actual[t.dataset.actual];else if(Number(t.value)>=0)S.actual[t.dataset.actual]=Number(t.value);save();render();return}
 if(t.dataset.pa!==undefined){let p=S.pantry[Number(t.dataset.pa)];if(p&&Number(t.value)>=0)p.amount=Number(t.value);S.pantry=S.pantry.filter(p=>!(p.key&&p.amount<=0));save();render();return}
 if(t.dataset.pp!==undefined){let p=S.pantry[Number(t.dataset.pp)];if(p&&Number(t.value)>=0)p.portions=Math.round(Number(t.value));S.pantry=S.pantry.filter(p=>!(p.recipeId&&p.portions<=0));save();render();return}
 if(t.id==='okey'){$('opack').textContent=I[t.value].pack+' '+I[t.value].unit;return}
 if(t.id==='portions'){openDlg(recipeDialog(t.dataset.id,Number(t.value)));return}
 if(t.id==='importfile'&&t.files[0]){try{let x=JSON.parse(await t.files[0].text());if(!validState(x))throw Error();if(confirm('Lokale Daten durch dieses Backup ersetzen?')){S=migrate(x);rebuildRecipes();save();render();toast('Backup importiert.')}}catch{toast('Import fehlgeschlagen: ungültiges Backup.')}t.value='';return}
 if(t.id==='icsimport'&&t.files[0]){try{let st=applyICS(parseICS(await t.files[0].text()));save();render();toast(`Importiert: ${st.meals} Essen auswärts, ${st.away} Abwesenheitstage, ${st.busy} volle Abende, ${st.training} Trainings. Betroffene Tage ggf. neu planen.`)}catch(err){toast('Kalender konnte nicht gelesen werden.')}t.value='';return}
 if(t.id==='rimport'&&t.files[0]){try{let x=JSON.parse(await t.files[0].text()),list=Array.isArray(x)?x:x.rezepte;let okN=0,bad=[];for(let r of list||[]){let err=validRecipe(r);if(err){bad.push((r.name||r.id||'?')+': '+err);continue}S.customRecipes=S.customRecipes.filter(c=>c.id!==r.id);S.customRecipes.push({id:String(r.id),name:String(r.name),meal:r.meal,cuisine:String(r.cuisine||'International'),seasons:String(r.seasons||'J'),t:r.t.map(Number),diff:Number(r.diff)||1,flags:String(r.flags||''),items:r.items,steps:r.steps.map(String),source:String(r.source||'Eigenes Rezept'),updated:TODAY});okN++}rebuildRecipes();save();render();toast(`${okN} Rezepte importiert${bad.length?', '+bad.length+' abgelehnt ('+bad[0]+')':''}.`)}catch{toast('Rezeptdatei ungültig.')}t.value='';return}
 if(t.id==='csvimport'&&t.files[0]){let txt=(await t.files[0].text()).replace(/^\ufeff/,''),n=0,bad=0;for(let line of txt.split(/\r?\n/).slice(1)){if(!line.trim())continue;let [typ,key,store,price,regular,from,to,src]=line.split(';').map(x=>x.trim().replace(/^"|"$/g,''));if(!I[key]||!(Number(price)>0)||!/^\d{4}-\d{2}-\d{2}$/.test(from||'')){bad++;continue}if(/aktion/i.test(typ))S.promoHistory.push({key,store,price:Number(price),regular:Number(regular)||null,from,to:to||from,source:src||'CSV-Import',reliability:'Import (eigene Daten)'});else S.priceHistory.push({key,store,date:from,price:Number(price),type:'regulär',source:src||'CSV-Import'});n++}save();render();toast(`${n} Zeilen importiert${bad?', '+bad+' ungültig':''}.`);t.value='';return}});
function validRecipe(r){if(!r||!r.id||!r.name)return'ID/Name fehlt';if(RAW.some(x=>x[0]===r.id))return'ID bereits vergeben';if(!['F','H','Z'].includes(r.meal))return'meal ungültig';if(!Array.isArray(r.t)||r.t.length!==3)return't ungültig';if(!r.items||!Object.keys(r.items).length)return'Zutaten fehlen';for(let [k,v] of Object.entries(r.items))if(!I[k]||!(Number(v)>0))return'Zutat '+k+' ungültig';if(!Array.isArray(r.steps)||!r.steps.length)return'Schritte fehlen';return null}
document.addEventListener('submit',e=>{e.preventDefault();let f=e.target,fd=new FormData(f),v=k=>String(fd.get(k)??'');
 switch(f.id){
 case'pform':{let kind=v('kind'),amt=Number(v('amount')),loc=v('loc');if(!(amt>0))return;let p={id:uid('p'),added:TODAY,expiry:v('expiry')};if(kind==='meal'){Object.assign(p,{recipeId:v('recipe'),portions:Math.round(amt),location:loc==='auto'?'tk':loc,cat:'Vorbereitete Mahlzeit'})}else if(kind==='cube'){Object.assign(p,{key:v('key')||null,amount:amt,location:loc==='auto'?'tk':loc,cat:v('cat')||'Saucen-Cubes',label:v('label')||'Cubes'});if(!v('label'))p.label=I[p.key]?.name+' (Cubes)'}else Object.assign(p,{key:v('key'),amount:amt,location:loc==='auto'?storeLoc(v('key')):loc,cat:v('cat')||undefined});if(p.location==='tk'){p.frozen=TODAY;if(!p.expiry)p.expiry=add(TODAY,Math.round(freezeMonths(p)*30))}S.pantry.push(p);break}
 case'oform':if(v('to')<v('from')){toast('Enddatum vor Startdatum.');return}{let o={id:uid('o'),key:v('key'),store:v('store'),price:Number(v('price')),from:v('from'),to:v('to'),cond:v('cond'),source:'Eigene Erfassung'};S.offers.push(o);S.promoHistory.push({key:o.key,store:o.store,price:o.price,regular:Number(v('regular'))||null,from:o.from,to:o.to,source:o.source,reliability:'bestätigt (eigene Erfassung)'});if(Number(v('regular'))>0)S.priceHistory.push({key:o.key,store:o.store,date:o.from,price:Number(v('regular')),type:'regulär',source:'Regalpreis bei Aktion'})}break;
 case'prform':S.priceHistory.push({key:v('key'),store:v('store'),date:v('date'),price:Number(v('price')),type:'regulär',source:v('source')});break;
 case'eform':S.events=S.events.filter(x=>x.date!==v('date')||x.slot!==v('slot'));S.events.push({date:v('date'),slot:v('slot'),title:v('title'),cost:Number(v('cost'))||null,source:'manuell'});break;
 case'nform':S.settings.weight=Number(v('weight'))||null;S.settings.proteinPerKg=Number(v('ppk'))||1.6;S.settings.trainingDays=fd.getAll('train').map(Number);break;
 case'sform':{let s=S.settings;let oldFz=s.freezer;Object.assign(s,{yearPlan:fd.has('yearPlan'),provenOnly:fd.has('provenOnly'),eatOutPerMonth:Number(v('eatOutPerMonth'))||0,eatOutDays:fd.getAll('eatOutDays').map(Number),eatOutBudget:Number(v('eatOutBudget'))||null,officeLunch:fd.has('officeLunch'),bloatMode:v('bloatMode')||'mittag',zeroWaste:fd.has('zeroWaste'),loose:fd.has('loose'),freezer:v('freezer')||'none',autoThemes:fd.has('autoThemes'),region:v('region'),store:v('store'),budget:Number(v('budget'))||s.budget,maxTime:Number(v('maxTime'))||30,maxTimeHome:Number(v('maxTimeHome'))||40,maxTimeWeekend:Number(v('maxTimeWeekend'))||75,household:Math.max(1,Math.min(8,Number(v('household'))||1)),times:SLOTS.map((k,i)=>v('time'+i)||s.times[i]),weekProfile:dayNames.map((n,i)=>v('wp'+i)),shopping:fd.getAll('shopping').map(Number),stores:fd.getAll('stores'),extraStoreMin:Number(v('extraStoreMin')),maxStores:Number(v('maxStores'))||2,freezerLiters:Number(v('freezerLiters'))||0,leftovers:fd.has('leftovers'),lunchHeat:fd.has('lunchHeat'),snacks:fd.has('snacks'),batch:fd.has('batch'),batchDay:Number(v('batchDay')),repeatDays:Number(v('repeatDays'))||14,newShare:Number(v('newShare')),maxMeatPerWeek:Number(v('maxMeatPerWeek')),genussPerWeek:Number(v('genussPerWeek')),tamilPerWeek:Number(v('tamilPerWeek')),videoTemplate:v('videoTemplate').trim(),minFishPerWeek:Number(v('minFishPerWeek')),diet:v('diet'),allergens:fd.getAll('allergens'),avoid:fd.getAll('avoid')});for(let k in DEFAULT_WEIGHTS)s.weights[k]=Number(v('w_'+k));if(!s.stores.includes(s.store))s.stores.unshift(s.store);if(s.freezer==='none')s.batch=false;if(s.freezer!=='none'&&!s.freezerLiters)s.freezerLiters=s.freezer==='fach'?15:60;rebuildRecipes();if(oldFz!==s.freezer){let from=TODAY>monday(TODAY)?TODAY:monday(TODAY);generate(from,14);toast('Tiefkühler-Einstellung geändert – die nächsten 14 Tage wurden neu geplant.');save();render();return}break}
 default:return}
 save();render();toast('Gespeichert.')});
// ---------- Änderungen sofort speichern (2.10.2) ----------
function applyDayFlags(dd){let f=S.dayFlags[dd]={...(S.dayFlags[dd]||{})};f.type=$('dftype').value||undefined;f.busy=$('dfbusy').checked;f.training=$('dftrain').checked;f.away=$('dfaway').checked;f.sport=$('dfsport').checked;f.guestsL=Math.max(0,Math.min(10,+$('dfgl').value||0));f.guestsD=Math.max(0,Math.min(10,+$('dfgd').value||0));delete f.src;let th=$('dftheme').value,sl=[...document.querySelectorAll('input[name=dfslot]:checked')].map(x=>x.value);if(th==='auto')delete S.dayThemes[dd];else S.dayThemes[dd]={theme:th,slots:sl.length?sl:['d']};save()}
document.addEventListener('change',e=>{let t=e.target;
 if(t.closest&&t.closest('#sform')){let y=scrollY,f=$('sform');if(f.reportValidity&&!f.checkValidity())return;f.requestSubmit();requestAnimationFrame(()=>scrollTo(0,y));return}
 if(dlgCtx&&dlgCtx.d&&$('dftype')&&t.closest&&t.closest('#dlg')&&(/^df/.test(t.id)||t.name==='dfslot')){applyDayFlags(dlgCtx.d);toast('Gespeichert.');render()}},true);

// ---------- Kochmodus: Schritt für Schritt, grosse Schrift, Timer, Bildschirm bleibt an ----------
let ck=null;
const FRAC={.25:'¼',.5:'½',.75:'¾',.33:'⅓',.67:'⅔'};
function niceQty(v,unit){let x=Math.round(v*100)/100;if(unit==='Stk.'){let w=Math.floor(x),f=Math.round((x-w)*100)/100,fs=FRAC[f];if(fs)return(w?w+' ':'')+fs;}return String(x).replace('.',',')}
function qLabel(k,v){if(k==='knoblauch'){let z=Math.max(1,Math.round(v*10));return z+(z===1?' Zehe':' Zehen')+' Knoblauch'}return niceQty(v,unitOf(k))+' '+unitOf(k)+' '+I[k].name}
function stepItems(r,s){let t=s.toLowerCase();return Object.keys(r.items).filter(k=>(typeof rgWords==='function'?rgWords(k):[I[k].name.toLowerCase()]).some(w=>t.includes(w)))}
function stepTimers(s){let out=[],re=/(\d+)(?:\s*[–-]\s*(\d+))?\s*(Minuten|Min\.|Stunden?)/g,m;while((m=re.exec(s))){let a=+m[1],b=m[2]?+m[2]:a,mult=/Stunde/.test(m[3])?60:1;out.push({min:Math.round((a+b)/2*mult),label:m[0]})}return out}
function cookView(){let r=recipe(ck.id),p=ck.p,n=r.steps.length,i=ck.i,g=typeof recipeGaps==='function'?recipeGaps(r):{pantry:[]};
 let head=`<div class="dlghead"><div><small>Kochmodus · ${p} Portion(en)</small><h2>${esc(r.name)}</h2></div><button class="btn" data-act="ckclose">Beenden</button></div>
 <div class="ckprog" aria-hidden="true"><span style="width:${Math.round(i/(n+1)*100)}%"></span></div>${timerBar()}`;
 let body;
 if(i===0)body=`<p class="cklabel">Bereitstellen</p><ul class="ckitems">${Object.entries(r.items).map(([k,v])=>`<li><label><input type="checkbox"> ${esc(qLabel(k,v*p))}</label></li>`).join('')}${g.pantry.map(x=>`<li><label><input type="checkbox"> ${esc(x)} <small class="muted">nach Anleitung</small></label></li>`).join('')}</ul><p class="muted">Geräte: ${equipment(r).join(', ')}</p>`;
 else if(i<=n){let s=r.steps[i-1],its=stepItems(r,s),tm=stepTimers(s);
  body=`<p class="cklabel">Schritt ${i} von ${n}</p><p class="ckstep">${esc(s)}</p>${its.length?`<div class="ckuse">${its.map(k=>`<span class="chip">${esc(qLabel(k,r.items[k]*p))}</span>`).join('')}</div>`:''}${tm.map(t=>`<button class="btn" data-act="cktimer" data-min="${t.min}" data-label="${esc('Schritt '+i+': '+t.label)}">⏱ Timer ${t.min} min</button>`).join(' ')}`}
 else body=`<p class="cklabel">Fertig</p><p class="ckstep">En Guete!</p><p class="muted">Reste rasch abkühlen und abgedeckt in den Kühlschrank stellen.</p>`;
 return head+`<div class="ckbody">${body}</div><div class="row ckbtns"><button class="btn" data-act="ckprev" ${i===0?'disabled':''}>‹ Zurück</button>${i<=n?`<button class="btn primary" data-act="cknext">${i===0?'Los geht’s':i===n?'Fertig':'Weiter'} ›</button>`:`<button class="btn primary" data-act="ckclose">Schliessen</button>`}</div>`}
function timerBar(){let ts=Object.entries(ck.timers);if(!ts.length)return'';return`<div class="cktimers">${ts.map(([id,t])=>{let left=Math.max(0,Math.round((t.end-Date.now())/1000));return`<span class="chip ${left===0?'busy':''}" data-tid="${id}">⏱ ${esc(t.label)} · <b>${left===0?'fertig':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')}</b></span>`}).join('')}</div>`}
function cookRender(){if(!ck)return;openDlg(cookView());$('dlg').classList.add('cook')}
function cookTick(){if(!ck)return;let ring=false;for(let t of Object.values(ck.timers))if(!t.rung&&t.end<=Date.now()){t.rung=true;ring=true;toast('Timer abgelaufen: '+t.label)}
 if(ring){try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}try{let a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator();o.frequency.value=880;o.connect(a.destination);o.start();setTimeout(()=>{o.stop();a.close()},900)}catch(e){}}
 let bar=document.querySelector('#dlg .cktimers');if(bar)bar.outerHTML=timerBar();else if(Object.keys(ck.timers).length&&$('dlg').open)cookRender()}
async function cookStart(id,p){ck={id,p,i:0,timers:{},iv:setInterval(cookTick,1000)};try{if(navigator.wakeLock)ck.wl=await navigator.wakeLock.request('screen')}catch(e){}cookRender()}
function cookEnd(){if(!ck)return;clearInterval(ck.iv);try{ck.wl&&ck.wl.release()}catch(e){}ck=null;$('dlg').classList.remove('cook')}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act^="ck"],[data-act="cookstart"]');if(!b)return;e.stopPropagation();e.preventDefault();let a=b.dataset.act;
 if(a==='cookstart'){cookStart(b.dataset.id,Number(b.dataset.p)||1);return}if(!ck)return;
 if(a==='cknext'){ck.i++;cookRender()}else if(a==='ckprev'){ck.i=Math.max(0,ck.i-1);cookRender()}else if(a==='ckclose'){cookEnd();closeDlg()}
 else if(a==='cktimer'){let id='t'+Date.now();ck.timers[id]={label:b.dataset.label,end:Date.now()+Number(b.dataset.min)*60000};cookRender()}},true);
document.addEventListener('keydown',e=>{if(!ck||!$('dlg').open)return;let r=recipe(ck.id);if(e.key==='ArrowRight'&&ck.i<=r.steps.length){ck.i++;cookRender()}else if(e.key==='ArrowLeft'&&ck.i>0){ck.i--;cookRender()}});
$('dlg').addEventListener('close',()=>{if(ck)cookEnd()});

var LOCK={grace:0}; // Rest der früheren App-Sperre, damit Speichern/Teilen unverändert funktioniert
// ===== App-Version (Android via Capacitor, Web via GitHub Pages) =====
const NATIVE=!!(window.Capacitor&&typeof window.Capacitor.isNativePlatform==='function'&&window.Capacitor.isNativePlatform());
const BUILD=Object.freeze({version:APP_VERSION,channel:'datei',repo:'',build:'',...(window.APP_BUILD||{})});
const PLUG={};const plug=n=>{if(!NATIVE)return null;if(PLUG[n])return PLUG[n];let C=window.Capacitor||{};const viaPromise=new Proxy({},{get:(_,m)=>{if(m==='then')return undefined;if(m==='addListener')return(ev,cb)=>typeof C.addListener==='function'?C.addListener(n,ev,cb):{remove(){}};return(opt={})=>typeof C.nativePromise==='function'?C.nativePromise(n,m,opt):Promise.reject(new Error('Android-Funktion «'+n+'» nicht verfügbar'))}});return PLUG[n]=(C.Plugins&&C.Plugins[n])||(typeof C.registerPlugin==='function'?C.registerPlugin(n):viaPromise)};
const vcmp=(a,b)=>{let p=x=>String(x).split('.').map(n=>parseInt(n,10)||0),A=p(a),B=p(b);for(let i=0;i<3;i++)if((A[i]||0)!==(B[i]||0))return(A[i]||0)-(B[i]||0);return 0};
// Dateien speichern: in der App über «Teilen» (Google Drive, Mail, Dateien), im Browser als Download
const browserDownload=download;
download=async function(name,data,type){if(!NATIVE)return browserDownload(name,data,type);LOCK.grace=Date.now();try{let FS=plug('Filesystem'),SH=plug('Share');let r=await FS.writeFile({path:name,data:String(data),directory:'CACHE',encoding:'utf8'});await SH.share({title:name,files:[r.uri],dialogTitle:'Datei speichern oder teilen'})}catch(e){if(!/cancel/i.test(String(e&&e.message)))toast('Speichern nicht möglich: '+(e&&e.message||e))}};
// Externe Links (Kochvideos, Rezeptseiten, Händler) in der App ausserhalb öffnen – YouTube-Links öffnen die YouTube-App
document.addEventListener('click',e=>{let a=e.target.closest('a[href^="https://"]');if(!a||!NATIVE)return;LOCK.grace=Date.now();e.preventDefault();e.stopPropagation();location.href=a.href},true);
// Zurück-Taste (Android): Dialog schliessen, sonst zu «Heute», sonst App in den Hintergrund
if(NATIVE){try{plug('App')?.addListener('backButton',()=>{if($('dlg').open){closeDlg();return}if(tab!=='today'){tab='today';render();return}plug('App').minimizeApp?.()})}catch(e){}}
// Update-Prüfung wie bei der FinanzApp: nur Kanal «direct», nur Dateien aus dem eigenen GitHub-Projekt
let UPD={info:null,err:null,busy:false,checked:false,later:''};
async function checkUpdate(manual){if(!NATIVE||BUILD.channel!=='direct'||!/^[\w.-]+\/[\w.-]+$/.test(BUILD.repo))return;let st={};try{st=JSON.parse(localStorage.getItem('menupilot.update')||'{}')}catch(e){}
 if(!manual&&Date.now()-(st.at||0)<12*3600e3){UPD.info=st.v&&vcmp(st.v,BUILD.version)>0?st:null;return}
 UPD.busy=true;if(manual)render();
 try{let r=await fetch(`https://api.github.com/repos/${BUILD.repo}/releases/latest`,{headers:{Accept:'application/vnd.github+json'},cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error(r.status===404?'Noch keine Version veröffentlicht oder Projekt nicht öffentlich.':'GitHub antwortet mit Fehler '+r.status+'.');let j=await r.json(),v=String(j.tag_name||'').replace(/^v/,''),pre=`https://github.com/${BUILD.repo}/releases/download/`;let apk=(j.assets||[]).find(a=>/\.apk$/i.test(a.name)&&String(a.browser_download_url).startsWith(pre));let res={at:Date.now(),v,url:apk?.browser_download_url||'',notes:String(j.body||'').split('---')[0].slice(0,1500)};localStorage.setItem('menupilot.update',JSON.stringify(res));UPD.info=apk&&vcmp(v,BUILD.version)>0?res:null;UPD.err=null}catch(e){UPD.err=e.message||'Keine Verbindung.'}
 UPD.busy=false;UPD.checked=true;render()}
function updateBanner(){let u=UPD.info;if(!u||UPD.later===u.v)return'';return `<div class="note"><div><b>Neue Version ${esc(u.v)} verfügbar.</b> Deine Daten bleiben erhalten.${u.notes?`<details class="small"><summary>Was ist neu?</summary><div style="white-space:pre-wrap">${esc(u.notes)}</div></details>`:''}</div><div class="row"><button class="btn quiet" data-act="updlater">Später</button><button class="btn primary" data-act="doupdate">Jetzt aktualisieren</button></div></div>`}
function appCard(){let ch=BUILD.channel==='direct'?`Android-App. Updates kommen aus deinem GitHub-Projekt <b>${esc(BUILD.repo)}</b>; Android installiert sie nur mit deinem Signatur-Schlüssel.`:BUILD.channel==='web'?'Web-Version. Im Browser über «App installieren» als eigenes Fenster nutzbar (Windows, Android). Updates kommen automatisch beim nächsten Öffnen.':'Einzeldatei-Version im Browser.';
 return `<section class="panel"><h3>App & Updates</h3><p class="small">Version <b>${esc(BUILD.version)}</b>${BUILD.build?`, Build ${esc(BUILD.build)}`:''}</p><p class="small muted">${ch} Daten liegen nur auf diesem Gerät – zwischen Handy und PC per Backup übertragen.</p>${UPD.err?`<p class="small warn">Update-Prüfung fehlgeschlagen: ${esc(UPD.err)}</p>`:UPD.checked&&!UPD.info&&BUILD.channel==='direct'?'<p class="small">Du hast die neueste Version.</p>':''}${BUILD.channel==='direct'?`<button class="btn" data-act="chkupdate" ${UPD.busy?'disabled':''}>${UPD.busy?'Suche …':'Nach Updates suchen'}</button>`:''}</section>`}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-act]');if(!b)return;let a=b.dataset.act;if(a==='updlater'){UPD.later=UPD.info?.v||'';render()}else if(a==='doupdate'){let u=UPD.info?.url||'';if(u.startsWith(`https://github.com/${BUILD.repo}/releases/download/`))location.href=u}else if(a==='chkupdate')checkUpdate(true)});
// Web-Version: offline nutzbar und installierbar (Service Worker nur über https)
if(BUILD.channel==='web'&&'serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
if(NATIVE)document.documentElement.classList.add('native');

// Start
load();rebuildRecipes();
if(!Object.keys(S.days).some(d=>d>=W&&d<=add(W,6)&&Object.values(S.days[d]).some(s=>s.t==='r'))){generate(TODAY>W?TODAY:W,diffDays(TODAY>W?TODAY:W,add(W,13))+1);save()}
if(S.settings.zeroWaste){try{zeroWaste(TODAY,add(TODAY,13));save()}catch(e){console.error(e)}}
render();
// App-Sperre entfernt (2.10.1): MenuPilot enthält nur Essensdaten. Alte PIN-Daten löschen.
try{localStorage.removeItem('menupilot.lock')}catch(e){}
checkUpdate(false);
// Jahresplan im Hintergrund ergänzen (monatsweise, damit die App flüssig bleibt)
(function fillYear(){if(S.settings.yearPlan===false)return;setTimeout(()=>{let n=0;try{n=extendPlan()}catch(e){console.error(e);return}if(n>0){save();if(tab==='plan'&&!$('dlg').open)render();fillYear()}},400)})();
