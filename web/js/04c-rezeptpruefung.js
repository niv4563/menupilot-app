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
 [/curryblätt/i,'Curryblätter',[]],[/(frische[rnms]?\s+koriander|koriandergrün|petersilie|basilikum|schnittlauch|dill\b|minze)/i,'Frische Kräuter',['kraeuter','baerlauch']],
 [/\bbutter\b/i,'Butter',['butter']],[/((^|[^a-zäöüß])öl([^a-zäöüß]|$)|rapsöl|olivenöl|bratöl)/i,'Öl',['oel','olivenoel','butter']],
 [/tamarinde/i,'Tamarinde',[]],[/grüne?n?\s+chili|frische?n?\s+chili/i,'Frische Chili',[]],
];
const RG_PANTRY=[ // Grundvorrat und Gewürze (nicht auf der Einkaufsliste, aber in der Zutatenliste sichtbar)
 [/salz/i,'Salz'],[/pfeffer/i,'Pfeffer'],[/kreuzkümmel|cumin/i,'Kreuzkümmel'],[/senfsamen|senfkörner/i,'Senfsamen'],[/kurkuma/i,'Kurkuma'],
 [/chili(flocken|pulver)|cayenne/i,'Chilipulver'],[/paprikapulver/i,'Paprikapulver'],[/garam masala/i,'Garam Masala'],[/currypulver|currygewürz/i,'Currypulver'],
 [/currypaste/i,'Currypaste'],[/zimt/i,'Zimt'],[/kardamom/i,'Kardamom'],[/nelke/i,'Nelken'],[/lorbeer/i,'Lorbeer'],[/muskat/i,'Muskat'],
 [/oregano/i,'Oregano'],[/thymian/i,'Thymian'],[/rosmarin/i,'Rosmarin'],[/(^|[^-])koriander(?!grün)(pulver|samen)?/i,'Koriander (gemahlen)'],
 [/bouillon|brühe/i,'Bouillon'],[/sojasauce/i,'Sojasauce'],[/essig/i,'Essig'],[/\bsenf\b/i,'Senf'],[/honig/i,'Honig'],[/tomatenpüree|tomatenmark/i,'Tomatenpüree'],
 [/fischsauce/i,'Fischsauce'],[/sesamöl/i,'Sesamöl'],[/zucker/i,'Zucker'],[/ghee/i,'Ghee'],
];
function recipeGaps(r){const txt=(r.steps||[]).join(' '),have=new Set(Object.keys(r.items||{})),missing=[],pantry=[];
 for(const[re,label,keys]of RG_FRESH){if(re.test(txt)&&!keys.some(k=>have.has(k))){
  // Öl/Butter, Zitrone & Co. gehören notfalls in den Grundvorrat; echte Frischware (Curryblätter, Kräuter, Tamarinde, Chili, Ingwer, Knoblauch) fehlt
  if(['Öl','Butter'].includes(label))pantry.push(label);else missing.push(label)}}
 for(const[re,label]of RG_PANTRY)if(re.test(txt)&&!pantry.includes(label))pantry.push(label);
 return{missing,pantry}}
function recipeGapsAll(){return R.map(r=>({id:r.id,name:r.name,...recipeGaps(r)})).filter(x=>x.missing.length)}
function gapsHtml(r){const g=recipeGaps(r);if(!g.missing.length&&!g.pantry.length)return'';
 return`<div class="rgaps">${g.pantry.length?`<div><small>Aus dem Grundvorrat laut Anleitung: ${g.pantry.map(esc).join(', ')} <span class="muted">(Menge nach Anleitung)</span></small></div>`:''}${g.missing.length?`<div class="warn"><small>⚠ In der Anleitung, aber nicht in der Zutaten- und Einkaufsliste: <b>${g.missing.map(esc).join(', ')}</b> – Menge fehlt, bitte selbst einkaufen.</small></div>`:''}</div>`}
// Selbsttests (laufen mit den übrigen MenuPilot-Tests)
const RG_BASELINE=39; // Stand 12.12.2026: Rezepte mit Lücken – darf nur sinken, nie steigen
test('Rezeptprüfung: Zutat nur in der Anleitung wird erkannt (MENU-001)',()=>{let r={items:{reis:80,zwiebel:1},steps:['Senfsamen und Curryblätter in Öl anrösten.','Knoblauch und Zwiebel zugeben, mit Salz würzen.']},g=recipeGaps(r);
 ok(g.missing.includes('Curryblätter')&&g.missing.includes('Knoblauch'),'fehlende Frischzutaten');ok(!g.missing.includes('Zwiebel'),'vorhandene Zwiebel nicht melden');
 ok(g.pantry.includes('Senfsamen')&&g.pantry.includes('Salz')&&g.pantry.includes('Öl'),'Grundvorrat sichtbar');
 ok(!recipeGaps({items:{fruehlingszwiebel:1},steps:['Frühlingszwiebeln schneiden.']}).missing.length,'Frühlingszwiebel ist keine Zwiebel-Lücke')});
test('Rezeptprüfung: keine neuen Rezepte mit Lücken (MENU-001)',()=>{let n=recipeGapsAll().length;ok(n<=RG_BASELINE,'Rezepte mit Lücken: '+n+' (Höchstwert '+RG_BASELINE+')')});
