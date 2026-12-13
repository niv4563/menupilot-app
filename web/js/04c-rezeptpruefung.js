'use strict';
// ===== Rezeptprüfung (LifePilot MENU-001/MENU-002, Pflichtenheft §65) =====
// Jede Zutat, die in der Anleitung vorkommt, muss auch in der Zutatenliste stehen – auch Öl, Gewürze und Kräuter.
// recipeGaps(r) liefert:
//   pantry : in der Anleitung genannte Grundvorrats-/Gewürzzutaten (werden in der Zutatenliste angezeigt, Menge nach Anleitung)
//   missing: genannte frische Zutaten, die weder in der Liste noch im Grundvorrat sind → fehlen auf der Einkaufsliste
// Erkennung über ein festes Wörterbuch (deterministisch, keine KI). Unbekannte Begriffe werden nicht geraten.
const RG_FRESH=[ // [Muster, Anzeige, passende Zutatenschlüssel]
 [/knoblauch/i,'Knoblauch',['knoblauch']],[/ingwer/i,'Ingwer',['ingwer']],
 [/frühlingszwiebel/i,'Frühlingszwiebeln',['fruehlingszwiebel']],[/(^|[^s])zwiebel(?!n?\s*grün)/i,'Zwiebel',['zwiebel','fruehlingszwiebel','lauch']],
 [/zitrone/i,'Zitrone',['zitrone','limette']],[/limette/i,'Limette',['limette','zitrone']],
 [/curryblätt/i,'Curryblätter',['curryblaetter']],[/(frische[rnms]?\s+koriander|koriandergrün|petersilie|basilikum|schnittlauch|dill\b|minze)/i,'Frische Kräuter',['kraeuter','baerlauch']],
 [/\bbutter\b/i,'Butter',['butter']],[/((^|[^a-zäöüß])öl([^a-zäöüß]|$)|rapsöl|olivenöl|bratöl)/i,'Öl',['oel','olivenoel','butter']],
 [/tamarinde/i,'Tamarinde',['tamarinde']],[/grüne?n?\s+chili|frische?n?\s+chili/i,'Frische Chili',[]],
];
const RG_PANTRY=[ // Grundvorrat und Gewürze (nicht auf der Einkaufsliste, aber in der Zutatenliste sichtbar)
 [/salz/i,'Salz'],[/pfeffer/i,'Pfeffer'],[/kreuzkümmel|cumin/i,'Kreuzkümmel'],[/senfsamen|senfkörner/i,'Senfsamen'],[/kurkuma/i,'Kurkuma'],
 [/chili(flocken|pulver)|cayenne/i,'Chilipulver'],[/paprikapulver/i,'Paprikapulver'],[/garam masala/i,'Garam Masala'],[/currypulver|currygewürz/i,'Currypulver'],
 [/currypaste/i,'Currypaste'],[/zimt/i,'Zimt'],[/kardamom/i,'Kardamom'],[/nelke/i,'Nelken'],[/lorbeer/i,'Lorbeer'],[/muskat/i,'Muskat'],
 [/oregano/i,'Oregano'],[/thymian/i,'Thymian'],[/rosmarin/i,'Rosmarin'],[/(^|[^-])koriander(?!grün)(pulver|samen)?/i,'Koriander (gemahlen)'],
 [/bouillon|brühe/i,'Bouillon'],[/sojasauce/i,'Sojasauce'],[/essig/i,'Essig'],[/\bsenf\b/i,'Senf'],[/honig/i,'Honig'],[/tomatenpüree|tomatenmark/i,'Tomatenpüree'],
 [/fischsauce/i,'Fischsauce'],[/sesamöl/i,'Sesamöl'],[/zucker/i,'Zucker'],[/ghee/i,'Ghee'],[/sambarpulver/i,'Sambarpulver'],[/(^|[^z])kümmel/i,'Kümmel'],[/austernsauce/i,'Austernsauce'],[/sesamöl/i,'Sesamöl'],
];
function recipeGaps(r){const txt=(r.steps||[]).join(' '),have=new Set(Object.keys(r.items||{})),missing=[],pantry=[];
 for(const[re,label,keys]of RG_FRESH){if(re.test(txt)&&!keys.some(k=>have.has(k))){
  // Öl/Butter, Zitrone & Co. gehören notfalls in den Grundvorrat; echte Frischware (Curryblätter, Kräuter, Tamarinde, Chili, Ingwer, Knoblauch) fehlt
  if(['Öl','Butter'].includes(label))pantry.push(label);else missing.push(label)}}
 for(const[re,label]of RG_PANTRY)if(re.test(txt)&&!pantry.includes(label))pantry.push(label);
 return{missing,pantry}}
function recipeGapsAll(){return R.map(r=>({id:r.id,name:r.name,...recipeGaps(r)})).filter(x=>x.missing.length)}
function gapsHtml(r){const g=recipeGaps(r);if(!g.missing.length&&!g.pantry.length)return'';
 return`<div class="rgaps">${g.pantry.length?`<h4>Gewürze & Grundvorrat</h4>${g.pantry.map(x=>`<div><label><input type="checkbox"> ${esc(x)} <small class="muted">nach Anleitung</small></label></div>`).join('')}`:''}${g.missing.length?`<div class="warn"><small>⚠ In der Anleitung, aber nicht in der Zutatenliste: <b>${g.missing.map(esc).join(', ')}</b>.</small></div>`:''}</div>`}
// Selbsttests (laufen mit den übrigen MenuPilot-Tests)
const RG_BASELINE=0; // seit 2.9: keine Lücken mehr erlaubt
test('Rezeptprüfung: Zutat nur in der Anleitung wird erkannt (MENU-001)',()=>{let r={items:{reis:80,zwiebel:1},steps:['Senfsamen und Curryblätter in Öl anrösten.','Knoblauch und Zwiebel zugeben, mit Salz würzen.']},g=recipeGaps(r);
 ok(g.missing.includes('Curryblätter')&&g.missing.includes('Knoblauch'),'fehlende Frischzutaten');ok(!g.missing.includes('Zwiebel'),'vorhandene Zwiebel nicht melden');
 ok(g.pantry.includes('Senfsamen')&&g.pantry.includes('Salz')&&g.pantry.includes('Öl'),'Grundvorrat sichtbar');
 ok(!recipeGaps({items:{fruehlingszwiebel:1},steps:['Frühlingszwiebeln schneiden.']}).missing.length,'Frühlingszwiebel ist keine Zwiebel-Lücke')});
test('Rezeptprüfung: keine neuen Rezepte mit Lücken (MENU-001)',()=>{let n=recipeGapsAll().length;ok(n<=RG_BASELINE,'Rezepte mit Lücken: '+n+' (Höchstwert '+RG_BASELINE+')')});

// Umgekehrte Prüfung (Pflichtenheft: «In der Zubereitung müssen alle Zutaten verkocht werden»):
// Jede Zutat der Liste muss in der Anleitung vorkommen. Wörter je Zutat; sonst aus dem Namen abgeleitet.
const RG_WORDS={"joghurt":["joghurt","tzatziki","raita"],"oel":["öl","braten","anbraten","rösten","dünsten","anschwitzen","frittier"],"reis":["reis"],"basmati":["reis"],"brot":["brot","toast","stulle"],"poulet":["poulet","huhn","chicken"],"pouletschenkel":["poulet","huhn","chicken"],"ei":["ei ","eier","ei,","ei.","spiegelei","rührei","omelett","eiern"],"karotte":["rüebli","karotte","möhre"],"gruyere":["käse","gruyère","gruyere","reibkäse"],"hack":["hack","ghackets","fleischbällchen"],"mehl":["mehl","béchamel","teig","panier"],"kraeuter":["kräuter","petersilie","koriander","basilikum","schnittlauch","dill","minze","salbei"],"hafer":["hafer","porridge","flocken","müesli"],"bohnen":["bohnen"],"salat":["salat"],"gurke":["gurke"],"pasta":["pasta","nudeln","penne","teigwaren"],"rahm":["rahm","sahne"],"zwiebel":["zwiebel"],"champignons":["champignon","pilz"],"wrap":["wrap","tortilla","fladen"],"kartoffel":["kartoffel","härdöpfel","rösti","gschwellti"],"tomate":["tomate"],"paprika":["peperoni","paprika"],"speck":["speck"],"nuessli":["nüssli","salat"],"weisskohl":["kabis","kohl"],"quark":["quark"],"nuss":["nüss","nuss","cashew"],"lachs":["lachs"],"rind":["rind","fleisch"],"kokosraspel":["kokos"],"samen":["kerne","samen"],"schwein":["schwein","fleisch"],"schinken":["schinken"],"sellerie":["sellerie"],"spinatfrisch":["spinat"],"tamarinde":["tamarind"],"tkgemuese":["gemüse"],"lauch":["lauch"],"milch":["milch"],"erbsen":["erbsen"],"risotto":["risotto","reis"],"nudelnreis":["reisnudel","nudel"],"bratwurst":["bratwurst","wurst"],"zucchetti":["zucchetti","zucchini"],"brokkoli":["brokkoli","broccoli"],"brokkolif":["brokkoli","broccoli"],"parmesan":["parmesan","sbrinz","käse"],"gnocchi":["gnocchi"],"toordal":["dal"],"paniermehl":["panier"],"butter":["butter"],"pizzateig":["teig","pizza"],"lasagne":["lasagne","schicht"],"trute":["trute","fleisch"],"forelle":["forelle","fisch"],"aubergine":["aubergine"],"lamm":["lamm"],"ingwer":["ingwer"],"pastinake":["pastinake"],"zopf":["zopf"],"lammvoressen":["lamm"],"banane":["banane","früchte"],"schnitzel":["schnitzel"],"gulasch":["fleisch","gulasch"],"erdnussbutter":["erdnuss"],"schoggi":["schoko","schoggi"],"spinat":["spinat"],"soba":["soba","nudel"],"spaghetti":["spaghetti"],"crevetten":["crevette","garnele"],"crevettenk":["crevette"],"feta":["feta"],"mais":["mais"],"avocado":["avocado","guacamole"],"kuerbis":["kürbis"],"wirz":["wirz"],"gerste":["gerste"],"raclette":["raclette","käse"],"knoblauch":["knoblauch"],"zitrone":["zitrone"],"limette":["limette"],"curryblaetter":["curryblätt"],"fischtk":["fisch"],"pelati":["pelati","tomate"],"passata":["passata","tomate"],"kokosmilch":["kokos"],"mozz":["mozzarella"],"kicher":["kichererbse","hummus","falafel"],"weissebohnen":["bohnen"],"spaetzli":["spätzli"],"apfel":["apfel","äpfel"],"beerenfrisch":["beeren"],"erdbeeren":["erdbeer"],"hummus":["hummus"],"tofu":["tofu"],"randen":["rande"],"rucola":["rucola"],"raeucherlachs":["lachs"],"halloumi":["halloumi"],"skyr":["skyr"],"dosateig":["teig","dosa","idli"],"paratha":["paratha","roti"],"beeren":["beeren"],"pita":["pita"],"couscous":["couscous"],"burgerbrot":["brötli","bun","burgerbrot"],"mienudeln":["nudeln","mie"],"griess":["griess"],"nachos":["chips","nachos"],"baguette":["brot","baguette"],"spareribs":["ribs"],"rehfleisch":["reh"],"kalb":["plätzli","kalb"],"rindsschmor":["braten"],"rollschinkli":["schinkli"],"schweinsfilet":["filet"],"miso":["miso"],"lebkuchen":["lebkuchen"],"mandarine":["mandarine"],"fruehlingszwiebel":["frühlingszwiebel"],"rotkohl":["rotkabis","kabis"],"orange":["orange"],"ananas":["ananas","früchte"]};
function rgWords(k){if(RG_WORDS[k])return RG_WORDS[k];const nm=((I[k]&&I[k].name)||k).toLowerCase().replace(/\(.*?\)/g,'').trim();return nm.split(/[\s\/,]+/).filter(w=>w.length>=3).map(w=>w.replace(/(en|n|e|s)$/,''))}
function unusedItems(r){const t=(r.steps||[]).join(' ').toLowerCase();return Object.keys(r.baseItems||r.items||{}).filter(k=>!rgWords(k).some(w=>t.includes(w)))}
test('Rezeptprüfung: jede Zutat wird in der Anleitung verwendet',()=>{let bad=R.filter(r=>!r.custom&&unusedItems(r).length).map(r=>r.id+':'+unusedItems(r).join('/'));ok(!bad.length,'nicht verwendet: '+bad.slice(0,8).join(', '))});
