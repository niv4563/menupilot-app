'use strict';
// ===== MenuPilot v2 – Logik (ohne DOM, automatisiert testbar) =====
const APP_VERSION='2.12.0';
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const date=s=>new Date(s+'T12:00:00');
const add=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return iso(d)};
const diffDays=(a,b)=>Math.round((date(b)-date(a))/86400000);
const monday=s=>add(s,-((date(s).getDay()+6)%7));
const wd=s=>(date(s).getDay()+6)%7; // 0=Mo
let TODAY=iso(new Date());
const dayNames=['Mo','Di','Mi','Do','Fr','Sa','So'];
const SLOTS=['b','l','s','d'];
const SLOT_NAMES={b:'Frühstück',l:'Mittagessen',s:'Zwischenmahlzeit',d:'Abendessen'};
const SEASON_NAMES={F:'Frühling',S:'Sommer',H:'Herbst',W:'Winter'};
const MONTHS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const seasonOf=s=>{let m=date(s).getMonth()+1;return m>=3&&m<=5?'F':m<=8&&m>=6?'S':m>=9&&m<=11?'H':'W'};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const r2=x=>Math.round(x*100)/100;
const median=a=>{if(!a.length)return null;let b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};
let uidN=0;const uid=p=>(p||'x')+Date.now().toString(36)+(uidN++).toString(36);
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- Saisonkalender ----------
function parseSeason(s){if(!s)return null;let out={};for(let part of s.split(' ')){let t=part[0];if(t==='I'){out.I=true;continue}let [a,b]=part.slice(1).split('-').map(Number);for(let m=a,i=0;i<12;i++){(out[m]=out[m]||[]).push(t);if(m===b)break;m=m%12+1}}return out}
for(const k in I)I[k].season=parseSeason(I[k].s);
function availability(key,month){let it=I[key];if(!it||!it.season){return it&&it.store==='TK'?{code:'TK',label:'Tiefgekühlt, ganzjährig',score:.7}:{code:'J',label:'Ganzjährig (Vorrat/Kühlregal)',score:.7}}let t=it.season[month]||[];if(t.includes('F'))return{code:'F',label:'Schweizer Freiland',score:1};if(t.includes('L'))return{code:'L',label:'Schweizer Lagerware',score:.8};if(t.includes('G'))return{code:'G',label:'Schweizer Gewächshaus',score:.6};return{code:'I',label:'Import / ausserhalb CH-Saison',score:.25}}
const seasonalProduce=month=>Object.values(I).filter(i=>i.season&&!i.season.I).map(i=>({i,a:availability(i.key,month)})).filter(x=>['F','L','G'].includes(x.a.code));

// ---------- Rezepte ----------
const FLAG_NAMES={j:'Genuss',m:'Meal-Prep',f:'Tiefkühlgeeignet',t:'Zum Mitnehmen',k:'Kalt',o:'One-Pot',b:'Ofengericht',g:'Grillgericht',w:'Aufwendiger / Wochenende',e:'Wenig Zeit / Energie',r:'Resteverwertung',a:'Besonderer Anlass',s:'Suppe / Eintopf',l:'Salat / Bowl'};
function mkRecipe(o){let fl=new Set(String(o.flags||'').replace(/\s/g,'').split('').filter(Boolean));if(typeof GENUSS_IDS!=='undefined'&&GENUSS_IDS.has(o.id))fl.add('j');let seasons=o.seasons==='J'?['F','S','H','W']:String(o.seasons).split('').filter(c=>'FSHW'.includes(c));let [prep,active,passive]=o.t;let r={id:o.id,name:o.name,meal:o.meal,cuisine:o.cuisine,seasons,yearRound:o.seasons==='J',time:{prep,active,passive,total:prep+active+passive},hands:prep+active,diff:o.diff||1,flags:fl,items:o.items,steps:o.steps,source:o.source||'MenuPilot-Eigenrezept',updated:o.updated||DATA_VERSION,custom:!!o.custom,occ:o.occ||OCC[o.id]||[],baseItems:o.items,subst:[],needsFreezer:false};return r}
let RX=new Map(),R=[];
function rebuildRecipes(){R=RAW.map(([id,name,meal,cuisine,seasons,t,diff,flags,items,steps])=>mkRecipe({id,name,meal,cuisine,seasons,t,diff,flags,items,steps}));for(let c of (S&&S.customRecipes)||[]){try{R.push(mkRecipe(Object.assign({},c,{custom:true})))}catch(e){}}const nf=S&&S.settings&&S.settings.freezer==='none';for(let r of R){if(!nf){r.items=r.baseItems;r.subst=[];r.needsFreezer=false;continue}let it={},sub=[],bad=false;for(let [k,a] of Object.entries(r.baseItems)){if(k in NOFREEZE){let m=NOFREEZE[k];if(!m){bad=true;it[k]=a;continue}let names=[];for(let [nk,f] of Object.entries(m)){it[nk]=(it[nk]||0)+a*f;names.push(I[nk].name)}sub.push(`${I[k].name} → ${names.join(' + ')}`)}else it[k]=(it[k]||0)+a}r.items=it;r.subst=sub;r.needsFreezer=bad;if(r.flags.has('f')){}}
 RX=new Map(R.map(r=>[r.id,r]));NUT.clear()}
const hasFreezer=()=>S.settings.freezer!=='none';
const recipe=id=>RX.get(id);
const grams=(k,a)=>I[k].unit==='Stk.'?a*I[k].w:a;
const NUT=new Map();
const NOT_VEG=new Set(['kartoffel','suesskartoffel','passata','pelati','mais','erbsen','zitrone','limette','ingwer','knoblauch','kraeuter','gnocchi']);
function nutrition(r){if(NUT.has(r.id))return NUT.get(r.id);let n={kcal:0,p:0,c:0,f:0,sat:0,fib:0,veg:0,fruit:0};for(let [k,a] of Object.entries(r.items)){let it=I[k],g=grams(k,a)/100;n.kcal+=it.n[0]*g;n.p+=it.n[1]*g;n.c+=it.n[2]*g;n.f+=it.n[3]*g;n.sat+=it.n[4]*g;n.fib+=it.n[5]*g;if(it.group==='gemuese'&&!NOT_VEG.has(k))n.veg+=g*100;if(it.group==='frucht'&&!['zitrone','limette'].includes(k))n.fruit+=g*100}for(let x in n)n[x]=Math.round(n[x]*10)/10;NUT.set(r.id,n);return n}
function diet(r){let g=Object.keys(r.items).map(k=>I[k].group);if(g.includes('fleisch'))return'Fleisch';if(g.includes('fisch'))return'Fisch';if(Object.keys(r.items).some(k=>['milch','ei'].includes(I[k].group)||['butter','pesto','schoggi'].includes(k)))return'Vegetarisch';return'Vegan'}
function mainProtein(r){let best=null,bp=0;for(let [k,a] of Object.entries(r.items)){let it=I[k];if(!it.ps)continue;let p=grams(k,a)*it.n[1]/100;if(p>bp){bp=p;best=it.ps}}return best||'pflanzlich'}
const allergens=r=>[...new Set(Object.keys(r.items).flatMap(k=>(I[k].a||'').split(',').filter(Boolean)))];
const hasWhole=r=>Object.keys(r.items).some(k=>I[k].vk);
const hasLegume=r=>Object.keys(r.items).some(k=>I[k].group==='huelsen'||['tofu','raeuchertofu','edamame','erbsen'].includes(k));
function bloatScore(r){let s=0;for(let [k,a] of Object.entries(r.items))if(BLOAT[k])s+=grams(k,a)/100*BLOAT[k];return Math.round(s*100)/100}
function bloatSources(r){let o=new Set();for(let [k,a] of Object.entries(r.items)){if(!BLOAT[k]||grams(k,a)/100*BLOAT[k]<.15)continue;let g=I[k].group==='huelsen'||['erbsen','erbsendose','edamame','hummus'].includes(k)?'huelsen':['zwiebel','lauch','knoblauch','fruehlingszwiebel'].includes(k)?'zwiebel':'kohl';o.add(BLOAT_NAMES[g])}return[...o]}
function officeIssues(r){let st=S.settings,n=nutrition(r),out=[];if(r.meal!=='H')return out;
 if(!(toGo(r)||r.flags.has('s')||r.flags.has('o')||r.flags.has('m')))out.push('schlecht transportierbar');
 if(!st.lunchHeat&&!r.flags.has('k'))out.push('braucht Mikrowelle');
 if(diet(r)==='Fisch')out.push('Fischgeruch beim Aufwärmen');
 if((r.items.ei||0)>=2&&!r.flags.has('k'))out.push('Eiergeruch beim Aufwärmen');
 if(r.flags.has('a')||r.flags.has('g'))out.push('Anlass-/Grillgericht');
 if(n.kcal>950||n.sat>16||['raclette','nachos'].some(k=>k in r.items))out.push('schwer, macht müde');
 if(bloatScore(r)>.6)out.push('blähend: '+bloatSources(r).join(', '));
 return out}
const officeOK=r=>officeIssues(r).length===0;
const workLunch=d=>{let p=dayProfile(d);return p.type==='arbeit'&&!p.away};
const lightLunch=d=>{let p=dayProfile(d);return(p.type==='arbeit'||p.type==='homeoffice')&&!p.away};
function slotRule(d,k){let st=S.settings;if(k==='l'&&(S.dayFlags[d]||{}).sport)return'sport';if(k==='l'){if(workLunch(d)&&st.officeLunch)return'office';if(lightLunch(d)&&st.bloatMode!=='egal')return'light'}if(k==='d'){let nl=slotOf(add(d,1),'l');if(nl.t==='left'){let r2=slotRule(add(d,1),'l');if(r2)return r2}}if(st.bloatMode==='immer')return'light';return null}
function fitsRule(r,rule){if(!rule||r.meal!=='H')return true;if(rule==='office')return officeOK(r);if(rule==='light')return bloatScore(r)<=.6;if(rule==='sport')return toGo(r);return true}
const toGo=r=>r.flags.has('t')||r.flags.has('k')||r.flags.has('m');
function categories(r){let c=[],n=nutrition(r),d=diet(r);c.push(r.meal==='F'?'Frühstück':r.meal==='Z'?'Zwischenmahlzeit':'Mittag- / Abendessen');if(r.meal==='H'&&toGo(r))c.push('Mittagessen zum Mitnehmen');c.push(r.flags.has('k')?'Kalte Mahlzeit':'Warme Mahlzeit');if(r.flags.has('l'))c.push('Salat / Bowl');if(r.flags.has('s'))c.push('Suppe / Eintopf');c.push(d==='Fleisch'?'Fleischgericht':d==='Fisch'?'Fischgericht':d==='Vegan'?'Vegan':'Vegetarisch');if(d==='Vegan')c.push('Vegetarisch');if(hasLegume(r))c.push('Hülsenfrüchte');if(n.p>=25)c.push('Proteinreich');if(hasWhole(r))c.push('Vollkorn');if(r.hands<=20)c.push('Schnell');for(let f of 'mfrogbwea')if(r.flags.has(f))c.push(FLAG_NAMES[f]);if(typeof EIGENKREATION!=='undefined'){if(isClassic(r))c.push('Bewährter Klassiker');if(S&&S.ratings&&provenByMe(r))c.push('Von dir bewährt')}if(r.meal==='H'&&typeof officeOK==='function'&&S&&S.settings){if(officeOK(r))c.push('Bürotauglich');if(bloatScore(r)<=.6)c.push('Leicht verdaulich')}return[...new Set(c)]}
function equipment(r){let e=new Set(['Messer & Brett']);let s=r.steps.join(' ').toLowerCase();if(/pfanne|braten|anbraten|rösten|stocken/.test(s))e.add('Bratpfanne');if(/koch|köchel|garen|suppe|topf|quellen/.test(s))e.add('Kochtopf');if(r.flags.has('b')||/ofen|°c/.test(s))e.add('Backofen');if(r.flags.has('g'))e.add('Grill');if(/pürier|mix|mahlen/.test(s))e.add('Stabmixer');if(/raffel/.test(s))e.add('Raffel');if(/form/.test(s))e.add('Ofenform');return[...e]}
function storageHints(r){let h=[],d=diet(r),keys=Object.keys(r.items);if(r.flags.has('k')&&!r.flags.has('m'))h.push('Frisch zubereitet am besten; Reste abgedeckt im Kühlschrank (≤ 5 °C) und am Folgetag essen.');else h.push('Reste innert 2 Stunden abkühlen, abgedeckt im Kühlschrank (≤ 5 °C) lagern und innert 1–2 Tagen essen.');if(keys.some(k=>['reis','basmati','risotto'].includes(k)))h.push('Gekochten Reis besonders rasch abkühlen und spätestens am Folgetag verwenden.');if(d==='Fisch')h.push('Fischgerichte möglichst am Folgetag verbrauchen.');if(r.flags.has('f')&&hasFreezer())h.push('Tiefkühlgeeignet: portioniert, beschriftet (Datum) bei −18 °C bis ca. 3 Monate. Im Kühlschrank auftauen.');else if(r.flags.has('f'))h.push('Wäre tiefkühlgeeignet – ohne Tiefkühler nur so viel kochen, wie in 2 Tagen gegessen wird.');else h.push('Zum Einfrieren nicht empfohlen (Konsistenz oder Hygiene).');if(r.subst.length)h.push('Ohne Tiefkühler angepasst: '+r.subst.join(', ')+'.');return h}
function reheatHints(r){if(r.flags.has('k'))return'Kalt geniessen; gekühlt transportieren.';return'Vollständig und durchgehend kochend heiss erhitzen (Kerntemperatur mind. 70 °C), nur einmal aufwärmen.'}
function leftoverIdeas(r){let k=Object.keys(r.items),o=[];if(k.some(x=>['reis','basmati'].includes(x)))o.push('Übriger Reis (gut gekühlt, max. 1 Tag): Gebratener Reis');if(k.includes('kartoffel'))o.push('Gekochte Kartoffeln: Bauernpfanne oder Rösti');if(k.includes('brot'))o.push('Altbackenes Brot: Panzanella oder Käseschnitte');if(k.some(x=>['passata','pelati'].includes(x)))o.push('Tomatensauce portionsweise als Saucen-Cubes einfrieren');if(k.includes('kraeuter'))o.push('Kräuterreste gehackt mit Öl als Kräuter-Cubes einfrieren');return o}
const describe=r=>{let n=nutrition(r),d=diet(r),m=r.meal==='F'?'Frühstück':r.meal==='Z'?'Zwischenmahlzeit':null;let head=m?`${m} (${d==='Fleisch'?'mit Fleisch':d==='Fisch'?'mit Fisch':d.toLowerCase()})`:{Fleisch:'Fleischgericht',Fisch:'Fischgericht',Vegetarisch:'Vegetarisches Hauptgericht',Vegan:'Veganes Hauptgericht'}[d];return `${head}, ${r.cuisine}, mit ca. ${Math.round(n.p)} g Protein und ${Math.round(n.fib)} g Ballaststoffen pro Portion.`};

// ---------- Zustand ----------
const OLD_WEIGHTS={health:30,fitness:15,taste:15,variety:10,cost:10,waste:10,season:5,time:5};
const W22={health:22,fitness:12,taste:22,variety:14,cost:10,waste:8,season:5,time:7};
const DEFAULT_WEIGHTS={health:20,fitness:11,taste:20,variety:12,cost:8,waste:15,season:5,time:9};
const WEIGHT_NAMES={health:'Gesundheit & Ausgewogenheit',fitness:'Muskelaufbau, Fitness & Regeneration',taste:'Geschmack & Genuss',variety:'Abwechslung',cost:'Lebensmittelkosten (regulär)',waste:'Resteverwertung & Food Waste',season:'Saisonal & regional',time:'Kochzeit & Alltag'};
const STORES=['Coop','Migros','Denner','Aldi Suisse','Lidl Schweiz','Tamil-/Asia-Shop','Volg','Markt / Hofladen','Fachgeschäft','Andere'];
function defaults(){return{schemaVersion:2,settings:{region:'Aarburg / Aarau',store:'Coop',stores:['Coop','Migros','Denner','Aldi Suisse','Lidl Schweiz','Tamil-/Asia-Shop'],budget:125,maxTime:30,maxTimeHome:40,maxTimeWeekend:75,shopping:[0,3,5],times:['07:00','12:00','16:00','19:00'],avoid:[],allergens:[],diet:'alle',leftovers:true,snacks:true,lunchHeat:true,batch:false,batchDay:6,repeatDays:14,newShare:30,maxMeatPerWeek:4,minFishPerWeek:1,genussPerWeek:2,tamilPerWeek:2,loose:true,zeroWaste:true,officeLunch:true,bloatMode:'mittag',eatOutPerMonth:2,eatOutDays:[4,5],eatOutBudget:35,provenOnly:true,videoPref:'youtube',videoTemplate:'',extraStoreMin:6,maxStores:2,freezer:'none',freezerLiters:0,autoThemes:true,weekProfile:['arbeit','arbeit','arbeit','arbeit','arbeit','frei','frei'],weights:{...DEFAULT_WEIGHTS},weight:null,proteinPerKg:1.6,trainingDays:[],horizon:7,yearPlan:true,household:1,newPerWeek:1,bkPerWeek:2},days:{},done:{},pantry:[],offers:[],promoHistory:[],priceHistory:[],purchases:[],events:[],dayFlags:{},checks:{},actual:{},favorites:[],disliked:[],ratings:{},cookLog:[],waste:[],customRecipes:[],icsEvents:[],dayThemes:{},checkins:[],checkinSnooze:'',challenge:null,seed:1}}
let S=defaults();
function storeLoc(key){let it=I[key];if(!it)return'vorrat';if(it.store==='TK')return'tk';if(it.loc==='Vorrat'||it.store==='Vorrat'||it.store==='Brot')return'vorrat';return'kuehl'}
function migrate(x){if(!x||typeof x!=='object')return defaults();if(x.schemaVersion===2){let d=defaults();let s=Object.assign(d,x);s.settings=Object.assign(defaults().settings,x.settings||{});s.settings.weights=Object.assign({...DEFAULT_WEIGHTS},(x.settings||{}).weights||{});if([OLD_WEIGHTS,W22].some(o=>Object.keys(o).every(k=>Number(s.settings.weights[k])===o[k])))s.settings.weights={...DEFAULT_WEIGHTS};return s}
 if(x.schemaVersion!==1)return defaults();let s=defaults(),o=x.settings||{};
 Object.assign(s.settings,{region:o.region||s.settings.region,store:o.store==='Aldi'?'Aldi Suisse':o.store==='Lidl'?'Lidl Schweiz':(o.store||'Coop'),budget:Number(o.budget)||125,maxTime:Number(o.maxTime)||30,shopping:Array.isArray(o.shopping)?o.shopping:[0,3],avoid:Array.isArray(o.avoid)?o.avoid.filter(k=>I[k]):[],leftovers:o.leftovers!==false});
 if(Array.isArray(o.times)&&o.times.length===3)s.settings.times=[o.times[0],o.times[1],'16:00',o.times[2]];
 const conv=v=>v==='left'?{t:'left'}:v==='external'?{t:'ext'}:(typeof v==='string'&&I&&v)?{t:'r',id:v}:{t:'none'};
 for(let [w,arr] of Object.entries(x.weeks||{}))if(Array.isArray(arr))arr.forEach((day,i)=>{let d=add(w,i);s.days[d]={b:conv(day.b),l:conv(day.l),s:{t:'none'},d:conv(day.d)}});
 s.pantry=(x.pantry||[]).filter(p=>I[p.key]).map(p=>({id:uid('p'),key:p.key,amount:Number(p.amount)||0,expiry:p.expiry||'',location:storeLoc(p.key),added:TODAY}));
 s.offers=(x.offers||[]).filter(o=>I[o.key]).map(o=>({id:uid('o'),key:o.key,store:o.store==='Aldi'?'Aldi Suisse':o.store==='Lidl'?'Lidl Schweiz':o.store,price:o.price,from:o.from,to:o.to,cond:'',source:'Eigene Erfassung (v1)'}));
 s.promoHistory=s.offers.map(o=>({key:o.key,store:o.store,price:o.price,regular:null,from:o.from,to:o.to,source:o.source,reliability:'bestätigt (eigene Erfassung)'}));
 s.events=(x.events||[]).map(e=>({date:e.date,slot:e.slot,title:e.title,source:'manuell'}));
 s.checks=x.checks||{};s.actual=x.actual||{};s.favorites=(x.favorites||[]);s.cookLog=[];
 return s}
function validState(x){try{return x&&(x.schemaVersion===1||x.schemaVersion===2)&&x.settings&&typeof x.settings==='object'&&Array.isArray(x.pantry)&&Array.isArray(x.events)&&(x.schemaVersion===1?typeof x.weeks==='object':typeof x.days==='object')&&x.pantry.every(p=>p&&(p.key==null||I[p.key])&&Number.isFinite(Number(p.amount??p.portions??0)))}catch(e){return false}}

// ---------- Preise ----------
function regPrice(key,store){let st=store||S.settings.store;let rec=S.priceHistory.filter(p=>p.key===key&&p.store===st&&p.type==='regulär').sort((a,b)=>b.date.localeCompare(a.date))[0];if(rec)return{price:rec.price,est:false,src:`Erfasst ${rec.date} (${rec.source})`};return{price:I[key].price,est:true,src:'Schätzung (Richtpreis Grossverteiler, konservativ gerundet)'}}
const offerValid=(o,d)=>o.from<=d&&o.to>=d;
function confirmedOffer(key,d,stores){return S.offers.filter(o=>o.key===key&&offerValid(o,d)&&(!stores||stores.includes(o.store))).sort((a,b)=>a.price-b.price)[0]||null}
function recipeCost(r,p=1){let reg=0,off=0,est=false;for(let [k,a] of Object.entries(r.items)){let rp=regPrice(k);est=est||rp.est;reg+=a/I[k].pack*rp.price}return{regular:r2(reg*p),est}}
function recipeOfferCost(r,d){let s=0,any=false;for(let [k,a] of Object.entries(r.items)){let o=confirmedOffer(k,d);if(o)any=true;s+=a/I[k].pack*(o?Math.min(o.price,regPrice(k,o.store).price):regPrice(k).price)}return any?r2(s):null}
// Aktionsprognose: ausschliesslich aus erfasster Historie, nie für Budget oder Einkaufspreis
function forecast(key){let h=S.promoHistory.filter(p=>p.key===key&&p.from);let stores=[...new Set(h.map(p=>p.store))];return stores.map(store=>{let obs=h.filter(p=>p.store===store).sort((a,b)=>a.from.localeCompare(b.from));let n=obs.length,span=n?diffDays(obs[0].from,obs[n-1].from):0;let months=Array(12).fill(0);obs.forEach(o=>months[date(o.from).getMonth()]++);let disc=obs.filter(o=>o.regular).map(o=>1-o.price/o.regular);let base={key,store,n,months,observations:obs,avgDiscount:disc.length?median(disc):null};if(n<3||span<180)return Object.assign(base,{ok:false,reason:`Keine belastbare Prognose möglich: ${n} Beobachtung(en) über ${span} Tage (mind. 3 Beobachtungen über ≥ 180 Tage nötig).`});let iv=[];for(let i=1;i<n;i++)iv.push(diffDays(obs[i-1].from,obs[i].from));let m=Math.max(7,Math.round(median(iv)));let next=add(obs[n-1].from,m);while(next<TODAY)next=add(next,m);let spread=Math.round(median(iv.map(x=>Math.abs(x-m))))||7;return Object.assign(base,{ok:true,interval:m,next,windowFrom:add(next,-spread),windowTo:add(next,spread),confidence:n>=8?'mittel':'tief',label:'Statistische Annahme – keine bestätigte Aktion'})})}

// ---------- Kalender & Tagesprofil ----------
function easter(y){let a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return iso(new Date(y,mo-1,da))}
const HOL_CACHE={};function holidays(y){if(HOL_CACHE[y])return HOL_CACHE[y];let e=easter(y),h={[y+'-01-01']:'Neujahr',[y+'-01-02']:'Berchtoldstag',[add(e,-2)]:'Karfreitag',[add(e,1)]:'Ostermontag',[add(e,39)]:'Auffahrt',[add(e,50)]:'Pfingstmontag',[y+'-08-01']:'Bundesfeier',[y+'-12-24']:'Heiligabend',[y+'-12-25']:'Weihnachten',[y+'-12-26']:'Stephanstag',[y+'-12-31']:'Silvester'};return HOL_CACHE[y]=h}
const holiday=d=>holidays(date(d).getFullYear())[d]||null;
function autoTheme(d){let y=date(d).getFullYear(),md=d.slice(5),e=easter(y);if(md==='12-06')return{theme:'samichlaus',slots:['b','s']};if(md==='12-24'||md==='12-26')return{theme:'weihnachten',slots:['d']};if(md==='12-25')return{theme:'weihnachten',slots:['b','d']};if(md==='12-31')return{theme:'silvester',slots:['d']};if(d===e)return{theme:'ostern',slots:['b','d']};if(d===add(e,1))return{theme:'ostern',slots:['d']};if(md==='08-01')return{theme:'bundesfeier',slots:['d']};if(md==='01-14')return{theme:'pongal',slots:['b','d']};if(md>='12-01'&&md<='12-23')return{theme:'advent',slots:['b','s','d']};if(md>='09-15'&&md<='11-30'&&dayProfile(d).type==='frei')return{theme:'wild',slots:['d']};return null}
function dayTheme(d){let o=S.dayThemes[d];if(o)return o.theme==='none'?null:o;return S.settings.autoThemes?autoTheme(d):null}
function themeMatch(r,th){if(!th)return false;if(th.theme==='festlich')return r.flags.has('a')||r.flags.has('w')||r.occ.length>0;if(th.theme==='grill')return r.flags.has('g');if(th.theme==='tamil')return r.cuisine==='Tamilisch';if(th.theme==='genuss')return r.flags.has('j');return r.occ.includes(th.theme)}
const ev=(d,k)=>S.events.find(e=>e.date===d&&e.slot===k);
function dayProfile(d){let st=S.settings,type=st.weekProfile[wd(d)]||'arbeit',f=S.dayFlags[d]||{},hol=holiday(d);if(hol&&!['Heiligabend','Silvester'].includes(hol))type='frei';if(f.type)type=f.type;let budget=type==='frei'?st.maxTimeWeekend:type==='homeoffice'?st.maxTimeHome:st.maxTime;if(f.busy)budget=Math.min(budget,15);return{type,busy:!!f.busy,away:!!f.away,training:!!f.training||!!f.sport||st.trainingDays.includes(wd(d)),sport:!!f.sport,guests:{l:+f.guestsL||0,d:+f.guestsD||0},budget,holiday:hol}}

// ---------- Plan ----------
const slotOf=(d,k)=>(S.days[d]&&S.days[d][k])||{t:'none'};
const doneKey=(d,k)=>d+':'+k;
function effective(d,k){if(ev(d,k)||dayProfile(d).away)return{t:'ext',title:ev(d,k)?.title||'Abwesend'};let s=slotOf(d,k);if(s.t==='left'){let p=add(d,-1),prev=slotOf(p,'d');if(!ev(p,'d')&&!dayProfile(p).away&&prev.t==='r'&&recipe(prev.id))return{t:'left',id:prev.id};return{t:'none'}}if(s.t==='r'&&!recipe(s.id))return{t:'none'};if(s.t==='fz'){let p=S.pantry.find(x=>x.id===s.pid);if(!p)return{t:'none'};return{t:'fz',pid:s.pid,id:p.recipeId}}return s}
function cookPortions(d,k){let s=effective(d,k);if(s.t!=='r')return 0;let f=S.dayFlags[d]||{};let p=Math.max(1,+S.settings.household||1)+(k==='l'?+f.guestsL||0:k==='d'?+f.guestsD||0:0);if(k==='d'&&effective(add(d,1),'l').t==='left')p++;if(k==='l'&&effective(d,'d').t==='left')p++;p+=Number(slotOf(d,k).fzExtra)||0;return p}
function needs(from,to){let out=[];for(let d=from;d<=to;d=add(d,1))for(let k of SLOTS){if(S.done[doneKey(d,k)])continue;let s=effective(d,k);if(s.t!=='r')continue;let r=recipe(s.id),p=cookPortions(d,k);for(let [key,n] of Object.entries(r.items))out.push({key,amount:n*p,date:d,slot:k,id:r.id});for(let [key,n] of Object.entries(slotOf(d,k).extra||{}))if(I[key])out.push({key,amount:n,date:d,slot:k,id:r.id,extra:true})}return out.sort((a,b)=>a.date.localeCompare(b.date))}
function reservedFz(pid,except){let n=0;for(let [d,day] of Object.entries(S.days))for(let k of SLOTS){let s=day[k];if(s&&s.t==='fz'&&s.pid===pid&&!S.done[doneKey(d,k)]&&doneKey(d,k)!==except)n++}return n}
function freezerMeals(){return S.pantry.filter(p=>p.recipeId&&recipe(p.recipeId)&&p.portions>0).map(p=>({p,free:p.portions-reservedFz(p.id)}))}

// ---------- Scoring ----------
function proteinTargetDay(){let st=S.settings;return st.weight?Math.round(st.weight*st.proteinPerKg):null}
const provenByMe=r=>(S.ratings[r.id]||0)>=4&&S.cookLog.some(c=>c.id===r.id);
const isClassic=r=>!EIGENKREATION.has(r.id)&&!r.custom;
function proven(r){return r.custom||isClassic(r)||provenByMe(r)}
function excluded(r){let st=S.settings;if(r.needsFreezer)return true;if(S.disliked.includes(r.id))return true;if(S.ratings[r.id]&&S.ratings[r.id]<=2)return true;if(st.provenOnly&&!proven(r))return true;if(st.avoid.some(k=>k in r.items))return true;let al=allergens(r);if(st.allergens.some(a=>al.includes(a)))return true;let d=diet(r);if(st.diet==='vegetarisch'&&(d==='Fleisch'||d==='Fisch'))return true;if(st.diet==='pescetarisch'&&d==='Fleisch')return true;if(st.diet==='vegan'&&d!=='Vegan')return true;return false}
function learnedTime(r){let l=S.cookLog.filter(c=>c.id===r.id&&c.min>0).map(c=>c.min);return l.length?median(l):r.hands}
function scoreRecipe(r,ctx){let w=S.settings.weights,n=nutrition(r),parts={},why=[];
 // Gesundheit
 if(r.meal==='H'){parts.health=.25*clamp(n.p/25)+.25*clamp(n.fib/8)+.25*clamp((n.veg+n.fruit)/180)+.15*((hasWhole(r)||hasLegume(r))?1:.3)+.1*clamp(1-(n.sat-6)/14)}else{parts.health=.3*clamp(n.p/18)+.3*clamp(n.fib/6)+.2*clamp((n.veg+n.fruit)/120)+.2*(hasWhole(r)?1:.5)}
 let d=diet(r);if(r.meal==='H'){if(hasLegume(r)&&ctx.legumeWeek<2){parts.health=clamp(parts.health+(ctx.legumeWeek<1?.2:.1))}if(r.flags.has('j'))parts.health=Math.max(parts.health,.45)}
 // Fitness
 let tgt=(proteinTargetDay()||100)*(r.meal==='H'?.3:r.meal==='F'?.22:.12);parts.fitness=clamp(n.p/tgt);if(ctx.training&&r.meal==='H'&&n.c>=50){parts.fitness=clamp(parts.fitness+.2);why.push('Trainingstag: ausreichend Kohlenhydrate')}
 // Geschmack
 let rt=S.ratings[r.id];parts.taste=rt?(rt-1)/4:.55;if(S.favorites.includes(r.id)){parts.taste=clamp(parts.taste+.25);why.push('Favorit')}
 // Abwechslung
 let last=ctx.lastSeen[r.id];let v=1;if(last!=null){let dd=diffDays(last,ctx.date);if(r.meal==='H'&&dd<S.settings.repeatDays){v=0}else if(r.meal!=='H'&&dd<4)v=0;else v=r.meal==='H'?clamp(dd/Math.max(S.settings.repeatDays*4,56)+.15-.12*(ctx.freq[r.id]||0)):clamp(dd/(S.settings.repeatDays*2)+.3)}
 if(r.meal==='H'){if(ctx.recentCuisines.slice(-2).includes(r.cuisine))v-=.3;let ps=mainProtein(r);if(ctx.recentProteins.slice(-1).includes(ps))v-=.35;else if(ctx.recentProteins.slice(-3).includes(ps))v-=.15}
 let novel=!ctx.everSeen.has(r.id);if(novel&&ctx.newRatio<S.settings.newShare/100){v+=.3;why.push('Neues Gericht für mehr Abwechslung')}if(r.flags.has('B')&&ctx.bkWeek!=null){let lim=S.settings.bkPerWeek??2;if(lim===0||ctx.bkWeek>=lim){v-=1}else if(ctx.bkWeek<1&&ctx.dayIdx>=1||ctx.bkWeek<2&&ctx.dayIdx>=4){v+=ctx.bkWeek<1?.35:.15;why.push('Baukasten: schnell zusammengestellt')}}
 if(r.meal==='H'&&ctx.famCui){let st=S.settings,lim=st.newPerWeek??1;if(!ctx.famCui.has(r.cuisine)){if(ctx.newCuiWeek>=lim)v-=.6;else{v+=.1;why.push('Neue Küche entdecken: '+r.cuisine)}}let nv=vegKeys(r).filter(k=>!ctx.famVeg.has(k));if(nv.length){if(ctx.newVegWeek>=lim)v-=.5;else{v+=.2;why.push('Neues Gemüse kennenlernen: '+I[nv[0]].name)}}}
 parts.variety=clamp(v);{let nx=ctx.nextSeen&&ctx.nextSeen[r.id];if(nx){let dn=diffDays(ctx.date,nx);if(r.meal==='H'?dn<S.settings.repeatDays:dn<4)parts.variety=0}}
 // Kosten (regulär) + bestätigte Aktionen als kleine Optimierung
 let c=recipeCost(r).regular;parts.cost=r.meal==='H'?clamp(1-(c-2.5)/7):clamp(1-(c-1)/4);if(recipeOfferCost(r,ctx.date)!=null){parts.cost=clamp(parts.cost+.1);why.push('Bestätigte Aktion nutzbar')}
 // Resteverwertung
 let wv=0;for(let k of Object.keys(r.items)){if(ctx.expiring.has(k)){wv+=.5;why.push(`verwertet ${I[k].name} (läuft bald ab)`)}else if(ctx.openPerishables.has(k))wv+=hasFreezer()?.25:.45;else if(ctx.pantryKeys.has(k))wv+=.1;if(ctx.wasteProne.has(k)&&!ctx.pantryKeys.has(k))wv-=.2}parts.waste=clamp(.3+wv);
 // Saison
 let fresh=Object.keys(r.items).filter(k=>I[k].season&&!I[k].season.I);let ss=fresh.length?fresh.reduce((s,k)=>s+availability(k,ctx.month).score,0)/fresh.length:.7;parts.season=r.seasons.includes(ctx.season)?.5+.5*ss:.2*ss;if(parts.season>.85&&fresh.length&&!r.yearRound)why.push('Saisonal: '+SEASON_NAMES[ctx.season]);
 // Zeit
 let h=learnedTime(r),b=ctx.budget;parts.time=h<=b?1:clamp(1-(h-b)/b);if(ctx.dayType==='frei'&&r.flags.has('w'))parts.time=clamp(parts.time+.2);if(ctx.busy&&r.flags.has('e')){parts.time=clamp(parts.time+.3);why.push('Wenig Zeit: einfach')}if(ctx.dayType!=='frei'&&r.flags.has('w'))parts.time*=.5;
 let sw=Object.values(w).reduce((a,b)=>a+Number(b),0)||1,total=0;for(let k in w)total+=Number(w[k])*(parts[k]||0);total/=sw;
 if(parts.variety===0)total*=.15;if(r.meal==='H'&&ctx.freq&&ctx.freq[r.id])total*=1/(1+.3*ctx.freq[r.id]);
 if(r.meal==='H'){let st=S.settings,prog=(ctx.dayIdx+1)/7;const want=(cnt,target,bonus,label)=>{if(target<=0)return null;if(cnt<target*prog-.01){total+=bonus;if(label)why.push(label);return true}if(cnt>=target)return false;return null};
  if(d==='Fleisch'){if(st.maxMeatPerWeek<=0)total*=.05;else{let w=want(ctx.meatWeek,st.maxMeatPerWeek,.07,null);if(w===false){total*=.35}}}
  if(d==='Fisch'){let w=want(ctx.fishWeek,st.minFishPerWeek,.07,'Fisch diese Woche noch nicht eingeplant');if(w===false&&ctx.fishWeek>=st.minFishPerWeek+1)total*=.6}
  if(r.flags.has('j')){if(ctx.genussToday)total*=.4;else if(ctx.genussWeek<st.genussPerWeek&&(ctx.dayType==='frei'||ctx.dayIdx===4)){total+=.1;why.push('Gönn dir: Genussgericht')}else if(ctx.genussWeek>=st.genussPerWeek)total*=.5}
  if(r.cuisine==='Tamilisch'){let w=want(ctx.tamilWeek,st.tamilPerWeek,.09,'Tamilische Küche diese Woche');if(w===false)total*=.75}}
 if(r.meal==='H'){let ps=mainProtein(r);if(ctx.recentProteins.slice(-1)[0]===ps)total*=.75;if((ctx.psWeek[ps]||0)>=3)total*=.7;else if((ctx.psWeek[ps]||0)>=2&&ps!=='huelsen')total*=.85;let hi=Object.keys(r.items).filter(k=>I[k].ps&&(ctx.ingWeek[k]||0)>=2);if(hi.length)total*=.8;if(ctx.festive&&(r.flags.has('a')||r.flags.has('w')))total+=.05}
 if(ctx.theme&&themeMatch(r,ctx.theme)){total+=.08;why.unshift(THEMES[ctx.theme.theme].emoji+' '+THEMES[ctx.theme.theme].name)}// Wiederholungen innerhalb des Abwechslungsfensters stark benachteiligen
 return{total,parts,why}}
// Schritt für Schritt Neues: vertraut ist, was gekocht oder vor über einer Woche schon geplant wurde.
const HOME_CUISINES=new Set(['Schweiz','Tamilisch','Sri-lankisch','Italienisch','International','Indisch','Mexikanisch','Asiatisch','Chinesisch','Thailändisch','Mediterran','Griechisch','Türkisch','Französisch','Spanisch','Orientalisch','Deutsch','Österreichisch','Amerikanisch']);
// Gemüse, das neu kennengelernt wird (alles andere gilt als bekannt)
const NEW_VEG=new Set(['federkohl','chicoree','pastinake','mangold','pakchoi','romanesco','spitzkohl','schwarzwurzel','topinambur','rettich','kefen','okra','bittergurke','drumstick']);
const vegKeys=r=>Object.keys(r.items).filter(k=>NEW_VEG.has(k));
function familiarity(hist,d){let fc=new Set(HOME_CUISINES),fv=new Set(),newC=0,newV=0,recent=[];
 for(let h of hist){let r=recipe(h.id);if(!r||r.meal!=='H')continue;if(diffDays(h.date,d)>7){fc.add(r.cuisine);vegKeys(r).forEach(k=>fv.add(k))}else recent.push(r)}
 for(let c of S.cookLog){let r=recipe(c.id);if(r){fc.add(r.cuisine);vegKeys(r).forEach(k=>fv.add(k))}}
 for(let r of recent){if(!fc.has(r.cuisine))newC++;if(vegKeys(r).some(k=>!fv.has(k)))newV++}
 return{famCui:fc,famVeg:fv,newCuiWeek:newC,newVegWeek:newV}}
function buildCtx(d){let st=S.settings,month=date(d).getMonth()+1,lastSeen={},everSeen=new Set(S.cookLog.map(c=>c.id)),recentCuisines=[],recentProteins=[];
 let hist=[],nextSeen={},lo=add(d,-90),hi=add(d,Math.max(st.repeatDays,4));for(let c of S.cookLog)hist.push({date:c.date,id:c.id});for(let [dd,day] of Object.entries(S.days)){if(dd<lo||dd>hi)continue;for(let k of SLOTS){let s=day[k];if(!(s&&s.t==='r'&&recipe(s.id)))continue;if(dd>d){if(!nextSeen[s.id]||dd<nextSeen[s.id])nextSeen[s.id]=dd}else hist.push({date:dd,id:s.id,k})}}
 hist.sort((a,b)=>a.date.localeCompare(b.date));let freq={};for(let h of hist){everSeen.add(h.id);if(!lastSeen[h.id]||lastSeen[h.id]<h.date)lastSeen[h.id]=h.date;if(diffDays(h.date,d)<=90)freq[h.id]=(freq[h.id]||0)+1}
 for(let h of hist.filter(h=>diffDays(h.date,d)<=4&&recipe(h.id).meal==='H')){recentCuisines.push(recipe(h.id).cuisine);recentProteins.push(mainProtein(recipe(h.id)))}
 let psWeek={},ingWeek={};for(let h of hist.filter(h=>diffDays(h.date,d)<=7&&diffDays(h.date,d)>=0&&recipe(h.id).meal==='H')){let r=recipe(h.id);psWeek[mainProtein(r)]=(psWeek[mainProtein(r)]||0)+1;for(let k of Object.keys(r.items))if(I[k].ps)ingWeek[k]=(ingWeek[k]||0)+1}
 let ws=monday(d),genussWeek=0,tamilWeek=0,meatWeek=0,fishWeek=0,legumeWeek=0,mains=0,news=0;for(let x=ws;x<=d;x=add(x,1))for(let k of ['l','d']){if(x===d&&k==='d')continue;let s=slotOf(x,k);if(s.t!=='r'||!recipe(s.id))continue;let r=recipe(s.id),dt=diet(r);if(dt==='Fleisch')meatWeek++;if(dt==='Fisch')fishWeek++;if(hasLegume(r))legumeWeek++;if(r.flags.has('j'))genussWeek++;if(r.cuisine==='Tamilisch')tamilWeek++}
 let recentMains=hist.filter(h=>diffDays(h.date,d)<=28&&recipe(h.id).meal==='H');let firstSeen={};for(let h of hist)if(!firstSeen[h.id])firstSeen[h.id]=h.date;news=recentMains.filter(h=>firstSeen[h.id]===h.date&&!S.cookLog.some(c=>c.id===h.id&&c.date<h.date)).length;
 let urgent=new Set(S.pantry.filter(p=>p.key&&p.amount>0&&p.expiry&&p.location!=='tk'&&p.expiry>=d&&diffDays(d,p.expiry)<=1&&perishable(p.key)).map(p=>p.key));let pantryKeys=new Set(S.pantry.filter(p=>p.key&&p.amount>0).map(p=>p.key)),expiring=new Set(S.pantry.filter(p=>p.key&&p.amount>0&&p.expiry&&p.location!=='tk'&&diffDays(d,p.expiry)<=3&&p.expiry>=d).map(p=>p.key));
 let openPerishables=new Set();for(let x=add(d,-3);x<d;x=add(x,1))for(let k of SLOTS){let s=effective(x,k);if(s.t==='r')for(let key of Object.keys(recipe(s.id).items))if(['Frisch','Kühl'].includes(I[key].store)&&(I[key].life||30)<=14)openPerishables.add(key)}
 let wasteProne=new Set();let wc={};for(let w of S.waste.filter(w=>diffDays(w.date,d)<=120&&w.key))wc[w.key]=(wc[w.key]||0)+1;for(let k in wc)if(wc[k]>=2)wasteProne.add(k);
 let fam=familiarity(hist,d);let bkWeek=0;{let mo=monday(d);for(let x=mo;x<d;x=add(x,1))for(const kk of['l','d']){let sl=slotOf(x,kk);if(sl.t==='r'&&recipe(sl.id)&&recipe(sl.id).flags.has('B'))bkWeek++}}
 let p=dayProfile(d);let gl=slotOf(d,'l');let genussToday=gl.t==='r'&&recipe(gl.id)&&recipe(gl.id).flags.has('j');return{freq,nextSeen,urgent,genussToday,genussWeek,tamilWeek,theme:dayTheme(d),psWeek,ingWeek,festive:!!p.holiday,date:d,dayIdx:wd(d),month,season:seasonOf(d),lastSeen,everSeen,recentCuisines,recentProteins,meatWeek,fishWeek,legumeWeek,newRatio:recentMains.length?news/recentMains.length:0,pantryKeys,expiring,openPerishables,wasteProne,budget:p.budget,dayType:p.type,busy:p.busy,training:p.training,...fam,bkWeek}}
function candidates(meal,ctx,filter){let all=R.filter(r=>r.meal===meal&&!excluded(r)&&(!filter||filter(r)));let seasonal=all.filter(r=>r.seasons.includes(ctx.season));return seasonal.length>=8?seasonal:all}
function choose(meal,ctx,rand,filter,boost){let c=candidates(meal,ctx,filter);if(ctx.urgent&&ctx.urgent.size&&!ctx.themeSlot){let u=c.filter(r=>Object.keys(r.items).some(k=>ctx.urgent.has(k)));if(u.length)c=u}if(ctx.themeSlot&&THEMES[ctx.themeSlot.theme].strict){let t=R.filter(r=>r.meal===meal&&!excluded(r)&&themeMatch(r,ctx.themeSlot));if(t.length)c=t}if(!c.length)return null;let best=null;for(let r of c){let sc=scoreRecipe(r,ctx);let t=sc.total+(boost&&sc.parts.variety>0?boost(r):0)+rand()*.04;if(!best||t>best.t)best={r,t,sc}}return best}
function legDinnerWeek(d){for(let x=monday(d);x<d;x=add(x,1)){let s=slotOf(x,'d');if(s.t==='r'&&recipe(s.id)&&bloatScore(recipe(s.id))>.6)return true}return false}
function generate(from,ndays,opts={}){if(!opts.noEatOut)planEatingOut(from,add(from,ndays-1));let st=S.settings,rand=rng((opts.seed??S.seed++)*7919+date(from).getTime()/86400000);let keepManual=opts.keepManual!==false;
 for(let i=0;i<ndays;i++){let d=add(from,i);let old=S.days[d]||{};let day={};S.days[d]=day;let p=dayProfile(d);
  for(let k of ['b','l','s','d']){let o=old[k];if(keepManual&&o&&o.manual){day[k]=o;continue}if(S.done[doneKey(d,k)]&&o){day[k]=o;continue}
   if(ev(d,k)||p.away){day[k]={t:'ext'};continue}let ctx=buildCtx(d);let th=dayTheme(d);ctx.themeSlot=th&&th.slots.includes(k)?th:null;
   if(k==='b'){let c=choose('F',ctx,rand,r=>p.type==='frei'||!r.flags.has('w'),p.sport?r=>(nutrition(r).c>=50?.4:0):undefined);day.b=c?{t:'r',id:c.r.id,why:(p.sport?['Sporttag: Energie für den Start']:[]).concat(c.sc.why).slice(0,2)}:{t:'none'};continue}
   if(k==='s'){if(!st.snacks){day.s={t:'none'};continue}let c=choose('Z',ctx,rand);day.s=c?{t:'r',id:c.r.id,why:c.sc.why.slice(0,2)}:{t:'none'};continue}
   if(k==='l'&&p.sport){let c=choose('H',ctx,rand,r=>toGo(r)&&officeOK(r),r=>nutrition(r).c>=60?.4:0)||choose('H',ctx,rand,r=>toGo(r));day.l=c?{t:'r',id:c.r.id,why:['Sporttag: Proviant zum Mitnehmen',...c.sc.why].slice(0,2)}:{t:'none'};continue}
   if(k==='l'){let prev=effective(add(d,-1),'d');let rule=slotRule(d,'l');if(st.leftovers&&prev.t==='r'&&!ctx.themeSlot){let r=recipe(prev.id);if(r&&r.meal==='H'&&p.type!=='frei'&&fitsRule(r,rule||'light')&&!r.flags.has('a')&&!r.flags.has('g')&&(rule!=='office'||officeOK(r))){day.l={t:'left'};continue}}
    let c=choose('H',ctx,rand,r=>fitsRule(r,rule));if(!c)c=choose('H',ctx,rand);if(c&&rule)c.sc.why.unshift(rule==='office'?'Bürotauglich & leicht verdaulich':'Leicht verdaulich');day.l=c?{t:'r',id:c.r.id,why:c.sc.why.slice(0,2)}:{t:'none'};continue}
   if(k==='d'){if(p.busy&&hasFreezer()){let fm=freezerMeals().filter(x=>x.free>0).sort((a,b)=>(a.p.expiry||'9999').localeCompare(b.p.expiry||'9999'))[0];if(fm){day.d={t:'fz',pid:fm.p.id,why:['Wenig Zeit: Tiefkühl-Portion aus eigenem Meal-Prep']};continue}}
    let nextWork=dayProfile(add(d,1)).type!=='frei'&&!dayProfile(add(d,1)).away;let batchDay=hasFreezer()&&st.batch&&wd(d)===st.batchDay&&!p.busy&&freezerFree()>1.5;
    let nextRule=slotRule(add(d,1),'l');let dFilter=r=>(!batchDay||r.flags.has('f'))&&(st.bloatMode!=='immer'||bloatScore(r)<=.6);let c=choose('H',ctx,rand,dFilter,r=>(st.leftovers&&nextWork&&nextRule&&fitsRule(r,nextRule)?.3:0)+(p.sport?(nutrition(r).kcal>=650?.35:0)+(nutrition(r).c>=70?.25:0):0)+(wd(d)>=3&&st.bloatMode!=='immer'&&!legDinnerWeek(d)&&bloatScore(r)>.6?.4:0)+(r.flags.has('B')&&(st.bkPerWeek??2)>0&&!(ctx.lastSeen[r.id]&&diffDays(ctx.lastSeen[r.id],d)<st.repeatDays)&&!(ctx.nextSeen&&ctx.nextSeen[r.id])?(ctx.bkWeek<1&&wd(d)>=2?.5:ctx.bkWeek===1&&(st.bkPerWeek??2)>=2&&wd(d)>=5?.3:0):0));if(c&&p.sport)c.sc.why.unshift('Sporttag: reichlich Kohlenhydrate zum Auffüllen');if(!c&&batchDay)c=choose('H',ctx,rand);
    day.d=c?{t:'r',id:c.r.id,why:c.sc.why.slice(0,2)}:{t:'none'};if(c&&batchDay&&c.r.flags.has('f')){day.d.fzExtra=2;day.d.why=['Meal-Prep: 2 Portionen zusätzlich für den Tiefkühler',...day.d.why].slice(0,2)}}}}
 if(S.settings.zeroWaste&&!opts.noOpt)zeroWaste(from,add(from,Math.min(Math.max(ndays,7),21)-1));
 return S.days}

// ---------- Jahresplan: automatisch 12 Monate voraus ----------
function planEnd(){let e=null;for(let [d,day] of Object.entries(S.days)){if(d<TODAY||(e&&d<=e))continue;if(Object.values(day).some(x=>x&&x.t&&x.t!=='none'))e=d}return e}
function extendPlan(){if(S.settings.yearPlan===false)return 0;let target=add(TODAY,364),e=planEnd(),from=e&&e>=TODAY?add(e,1):TODAY;if(from>target)return 0;let dt=date(from),monthEnd=iso(new Date(dt.getFullYear(),dt.getMonth()+1,0));let to=monthEnd<target?monthEnd:target,n=diffDays(from,to)+1;generate(from,n,{noOpt:true});return n}

