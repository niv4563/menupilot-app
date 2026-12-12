'use strict';
// ===== MenuPilot v2 – Zutatenstamm =====
// Felder: Name, Packungsgrösse, regulärer Richtpreis CHF/Packung (SCHÄTZUNG), Einheit, Lagerart, Gruppe,
// Nährwerte pro 100 g/ml [kcal, Protein, Kohlenhydrate, Fett, ges. Fettsäuren, Ballaststoffe] (gerundete RICHTWERTE),
// Optionen: w=g pro Stück, s=Schweizer Saison (F=Freiland, L=Lager, G=Gewächshaus, I=Import; Monate von-bis),
// a=Allergene, life=Tage ungeöffnet gekühlt/frisch, open=Tage nach Öffnen, fz=Monate tiefkühlbar, ps=Proteinquelle, alt=Alternativen, loc=Lagerort
const DATA_VERSION='2026-12-11';
const I={};
function X(k,name,pack,price,unit,store,group,n,o={}){I[k]=Object.assign({key:k,name,pack,price,unit,store,group,n,w:unit==='Stk.'?(o.w||100):null},o)}
// Getreide & Brot
X('hafer','Haferflocken',500,1.95,'g','Vorrat','getreide',[370,13,59,7,1.3,10],{a:'Gluten',vk:1});
X('reis','Vollkornreis',1000,3.6,'g','Vorrat','getreide',[350,7.5,74,2.5,0.5,3.5],{vk:1,alt:['basmati','quinoa']});
X('basmati','Basmatireis',1000,3.9,'g','Vorrat','getreide',[350,8,77,0.8,0.2,1.3],{alt:['reis']});
X('risotto','Risottoreis',1000,3.9,'g','Vorrat','getreide',[350,7,78,0.6,0.2,1.4]);
X('pasta','Vollkornpasta',500,2.4,'g','Vorrat','getreide',[350,13,64,2.5,0.4,8],{a:'Gluten',vk:1,alt:['spaghetti']});
X('spaghetti','Spaghetti',500,1.9,'g','Vorrat','getreide',[355,12,71,1.5,0.3,3],{a:'Gluten',alt:['pasta']});
X('lasagne','Lasagneblätter',250,2.3,'g','Vorrat','getreide',[355,12,70,1.5,0.3,3],{a:'Gluten'});
X('bulgur','Bulgur',500,2.9,'g','Vorrat','getreide',[345,12,69,1.5,0.2,8],{a:'Gluten',vk:1,alt:['couscous','quinoa']});
X('couscous','Vollkorn-Couscous',500,2.9,'g','Vorrat','getreide',[350,12,67,2,0.3,7],{a:'Gluten',vk:1,alt:['bulgur']});
X('quinoa','Quinoa',400,4.9,'g','Vorrat','getreide',[365,14,60,6,0.7,7],{vk:1,alt:['bulgur']});
X('polenta','Polenta (Maisgriess)',500,2.6,'g','Vorrat','getreide',[355,8.5,75,1.5,0.2,4]);
X('gerste','Rollgerste',500,2.5,'g','Vorrat','getreide',[340,10,68,2,0.4,9],{a:'Gluten',vk:1});
X('mehl','Weissmehl',1000,1.6,'g','Vorrat','getreide',[340,10,71,1,0.2,4],{a:'Gluten'});
X('nudelnreis','Reisnudeln',250,2.9,'g','Vorrat','getreide',[360,6,80,0.6,0.2,1.5]);
X('reispapier','Reispapier',200,3.5,'g','Vorrat','getreide',[340,6,80,0.5,0.1,1]);
X('soba','Sobanudeln',300,4.5,'g','Vorrat','getreide',[340,13,68,1.5,0.3,4],{a:'Gluten',vk:1});
X('brot','Vollkornbrot',500,3.8,'g','Brot','getreide',[240,9,41,2.5,0.5,7],{a:'Gluten',vk:1,life:4,fz:3});
X('wrap','Vollkornwraps',6,3.6,'Stk.','Brot','getreide',[290,9,46,7,2,6],{w:60,a:'Gluten',vk:1,life:14,open:5,fz:3});
X('pita','Vollkorn-Pita',4,3.4,'Stk.','Brot','getreide',[260,10,48,2,0.4,7],{w:70,a:'Gluten',vk:1,life:7,fz:3});
X('knaecke','Knäckebrot',250,2.6,'g','Vorrat','getreide',[360,10,66,2,0.4,17],{a:'Gluten',vk:1});
X('gnocchi','Kartoffelgnocchi',500,2.9,'g','Kühl','getreide',[150,3.5,32,0.5,0.1,2],{a:'Gluten',life:20,open:2});
X('pizzateig','Pizzateig ausgewallt',1,3.2,'Stk.','Kühl','getreide',[270,8,48,5,1,2],{w:400,a:'Gluten',life:14,open:1,fz:3});
// Hülsenfrüchte & Soja
X('linsen','Rote Linsen',500,3.2,'g','Vorrat','huelsen',[340,25,50,2,0.3,11],{ps:'huelsen',alt:['belugalinsen']});
X('belugalinsen','Schwarze Linsen',500,3.9,'g','Vorrat','huelsen',[330,24,49,1.5,0.2,15],{ps:'huelsen'});
X('kicher','Kichererbsen Dose (abgetropft)',240,1.6,'g','Vorrat','huelsen',[120,7,15,2.5,0.3,6],{ps:'huelsen',open:3,alt:['weissebohnen']});
X('bohnen','Kidneybohnen Dose (abgetropft)',250,1.5,'g','Vorrat','huelsen',[105,8,13,0.5,0.1,7],{ps:'huelsen',open:3,alt:['weissebohnen']});
X('weissebohnen','Weisse Bohnen Dose (abgetropft)',240,1.5,'g','Vorrat','huelsen',[95,7,12,0.5,0.1,6.5],{ps:'huelsen',open:3,alt:['kicher']});
X('tofu','Tofu nature',250,3.5,'g','Kühl','soja',[125,13,1.5,7.5,1.1,1],{a:'Soja',ps:'tofu',life:20,open:3,fz:3,alt:['raeuchertofu']});
X('raeuchertofu','Räuchertofu',200,3.5,'g','Kühl','soja',[160,16,2,10,1.5,1],{a:'Soja',ps:'tofu',life:20,open:4});
X('edamame','Edamame TK (geschält)',400,4.5,'g','TK','soja',[125,11,7,5,0.7,5],{a:'Soja',ps:'tofu',fz:12});
X('erbsen','TK-Erbsen',500,2.9,'g','TK','gemuese',[80,5.5,10,0.5,0.1,5],{fz:12});
X('hummus','Hummus',200,3.2,'g','Kühl','huelsen',[300,7,14,24,3,6],{a:'Sesam',life:14,open:4});
// Milch & Eier
X('ei','Eier (Freiland)',6,4.2,'Stk.','Kühl','ei',[155,13,1,11,3.3,0],{w:55,a:'Ei',ps:'ei',life:21});
X('milch','Milch',1000,1.8,'ml','Kühl','milch',[64,3.3,4.8,3.5,2.2,0],{a:'Milch',life:7,open:3});
X('joghurt','Naturjoghurt',500,2.5,'g','Kühl','milch',[70,4,5,3.5,2.2,0],{a:'Milch',life:14,open:4});
X('skyr','Skyr nature',500,3.5,'g','Kühl','milch',[63,11,4,0.2,0.1,0],{a:'Milch',ps:'milch',life:14,open:4,alt:['quark']});
X('quark','Magerquark',500,2.8,'g','Kühl','milch',[67,12,4,0.2,0.1,0],{a:'Milch',ps:'milch',life:14,open:4,alt:['skyr']});
X('huettenkaese','Hüttenkäse',200,2.2,'g','Kühl','milch',[100,12,2.5,4.5,2.8,0],{a:'Milch',ps:'milch',life:10,open:3});
X('feta','Feta',200,3.9,'g','Kühl','milch',[265,15,1,22,14,0],{a:'Milch',life:30,open:5,alt:['halloumi']});
X('mozz','Mozzarella',125,2.2,'g','Kühl','milch',[240,18,1,18,12,0],{a:'Milch',life:14,open:2});
X('parmesan','Parmesan / Sbrinz',200,5.9,'g','Kühl','milch',[390,33,0,29,18,0],{a:'Milch',life:60,open:21});
X('gruyere','Gruyère',250,6.5,'g','Kühl','milch',[400,27,0,33,20,0],{a:'Milch',life:40,open:14});
X('raclette','Raclettekäse',400,8.9,'g','Kühl','milch',[350,23,0,28,17,0],{a:'Milch',life:30,open:7});
X('halloumi','Halloumi',225,4.5,'g','Kühl','milch',[320,22,2,25,16,0],{a:'Milch',ps:'milch',life:30,open:4});
X('ricotta','Ricotta',250,2.9,'g','Kühl','milch',[140,9,3,10,6.5,0],{a:'Milch',life:14,open:3});
X('rahm','Halbrahm',250,2.6,'ml','Kühl','milch',[250,2.5,3.5,25,16,0],{a:'Milch',life:14,open:4});
X('butter','Butter',200,3.6,'g','Kühl','fett',[740,0.7,0.6,82,52,0],{a:'Milch',life:40,open:30});
// Fleisch & Fisch
X('poulet','Pouletbrust',300,9.5,'g','Kühl','fleisch',[110,23,0,1.5,0.4,0],{ps:'gefluegel',life:2,fz:6,alt:['trute','tofu']});
X('pouletschenkel','Pouletoberschenkel',400,8.9,'g','Kühl','fleisch',[170,18,0,11,3,0],{ps:'gefluegel',life:2,fz:6,alt:['poulet']});
X('trute','Trutengeschnetzeltes',300,9.9,'g','Kühl','fleisch',[105,24,0,1,0.3,0],{ps:'gefluegel',life:2,fz:6,alt:['poulet']});
X('hack','Rindshackfleisch',400,9.5,'g','Kühl','fleisch',[220,19,0,16,6.5,0],{ps:'rind',life:1,fz:3,alt:['linsen']});
X('rind','Rindsgeschnetzeltes',300,13.5,'g','Kühl','fleisch',[125,22,0,4,1.6,0],{ps:'rind',life:2,fz:6,alt:['schwein']});
X('schwein','Schweinsgeschnetzeltes',300,7.9,'g','Kühl','fleisch',[130,21,0,5,1.8,0],{ps:'schwein',life:2,fz:6,alt:['poulet']});
X('lamm','Lammhackfleisch',300,9.9,'g','Kühl','fleisch',[230,18,0,17,8,0],{ps:'lamm',life:1,fz:3,alt:['hack']});
X('bratwurst','Kalbsbratwurst',2,5.6,'Stk.','Kühl','fleisch',[250,12,1,22,8.5,0],{w:130,ps:'wurst',life:5,fz:3});
X('speck','Speckwürfel',150,3.5,'g','Kühl','fleisch',[300,15,1,26,10,0],{ps:'schwein',life:20,open:4,fz:3});
X('schinken','Hinterschinken',120,3.9,'g','Kühl','fleisch',[110,19,1,3.5,1.2,0],{ps:'schwein',life:10,open:3});
X('lachs','Lachsfilet',250,9.9,'g','Kühl','fisch',[200,20,0,13,2.5,0],{a:'Fisch',ps:'fisch',life:2,fz:3,alt:['forelle']});
X('forelle','Forellenfilet (CH)',200,7.9,'g','Kühl','fisch',[140,20,0,6.5,1.5,0],{a:'Fisch',ps:'fisch',life:2,fz:3,alt:['lachs']});
X('fischtk','Weisser Fisch TK (Kabeljau/Seelachs)',400,7.9,'g','TK','fisch',[80,18,0,0.8,0.2,0],{a:'Fisch',ps:'fisch',fz:6});
X('thon','Thon Dose (abgetropft)',130,2.3,'g','Vorrat','fisch',[110,25,0,1,0.3,0],{a:'Fisch',ps:'fisch',open:1});
X('crevetten','Crevetten gekocht TK',250,6.9,'g','TK','fisch',[80,18,0,1,0.2,0],{a:'Krebstiere',ps:'fisch',fz:6});
X('raeucherlachs','Rauchlachs',100,4.9,'g','Kühl','fisch',[180,22,0,10,2,0],{a:'Fisch',ps:'fisch',life:10,open:3});
// Gemüse frisch
X('tomate','Tomaten',500,3.7,'g','Frisch','gemuese',[18,0.9,3,0.2,0,1.2],{s:'F7-9 G4-10',life:5,loc:'Vorrat'});
X('cherry','Cherrytomaten',250,3.2,'g','Frisch','gemuese',[20,1,3,0.2,0,1.3],{s:'F7-9 G4-10',life:6,loc:'Vorrat'});
X('gurke','Gurke',1,1.7,'Stk.','Frisch','gemuese',[13,0.6,2,0.1,0,0.5],{w:400,s:'F6-9 G4-10',life:6,open:2});
X('paprika','Peperoni',1,1.6,'Stk.','Frisch','gemuese',[30,1,5,0.3,0,2],{w:180,s:'F7-9 G5-10',life:7});
X('zucchetti','Zucchetti',500,3.5,'g','Frisch','gemuese',[17,1.2,2.5,0.3,0.1,1],{s:'F6-9 G5-10',life:6});
X('aubergine','Aubergine',1,2.1,'Stk.','Frisch','gemuese',[24,1,3,0.2,0,3],{w:300,s:'F7-9 G6-10',life:5});
X('brokkolif','Broccoli frisch',500,3.9,'g','Frisch','gemuese',[34,3,4,0.4,0.1,3],{s:'F6-10',life:4,alt:['brokkoli']});
X('blumenkohl','Blumenkohl',1,3.5,'Stk.','Frisch','gemuese',[25,2,3,0.3,0.1,2.5],{w:600,s:'F6-10',life:5});
X('karotte','Rüebli',500,1.9,'g','Frisch','gemuese',[36,0.8,7,0.2,0,3],{s:'F6-10 L11-5',life:14});
X('kartoffel','Kartoffeln',1000,3.5,'g','Frisch','gemuese',[75,2,15,0.1,0,2],{s:'F6-10 L11-5',life:21,loc:'Vorrat'});
X('suesskartoffel','Süsskartoffeln',500,3.5,'g','Frisch','gemuese',[86,1.6,20,0.1,0,3],{s:'I',life:14,loc:'Vorrat'});
X('zwiebel','Zwiebel',1,0.4,'Stk.','Frisch','gemuese',[40,1.2,8,0.2,0,1.8],{w:120,s:'F7-9 L10-6',life:30,loc:'Vorrat'});
X('knoblauch','Knoblauch (Knolle)',1,1.2,'Stk.','Frisch','gemuese',[140,6,28,0.5,0.1,2],{w:50,s:'F7-8 L9-5',life:30,loc:'Vorrat'});
X('lauch','Lauch',1,2.2,'Stk.','Frisch','gemuese',[29,2,4,0.3,0,2.5],{w:300,s:'F6-12 F1-4',life:10});
X('kuerbis','Kürbis (Butternut)',1,4.5,'Stk.','Frisch','gemuese',[45,1,9,0.1,0,2],{w:1200,s:'F9-11 L12-2',life:60,loc:'Vorrat',open:4});
X('rotkohl','Rotkabis',1,2.9,'Stk.','Frisch','gemuese',[29,1.5,5,0.2,0,2.5],{w:1000,s:'F7-11 L12-4',life:30,open:7});
X('wirz','Wirz',1,3.2,'Stk.','Frisch','gemuese',[32,3,3,0.4,0.1,3],{w:800,s:'F6-12 L1-3',life:10,open:5});
X('rosenkohl','Rosenkohl',500,4.5,'g','Frisch','gemuese',[43,4.5,3.5,0.3,0.1,4.4],{s:'F10-2',life:7});
X('randen','Randen gekocht',500,2.8,'g','Kühl','gemuese',[43,1.6,8.5,0.1,0,2.5],{s:'F7-10 L11-4',life:14,open:4});
X('sellerie','Knollensellerie',1,2.5,'Stk.','Frisch','gemuese',[20,1.5,2.5,0.3,0.1,4],{w:700,s:'F8-10 L11-5',life:21,open:5});
X('pastinake','Pastinaken',500,3.9,'g','Frisch','gemuese',[75,1.3,12,0.4,0.1,4],{s:'F10-3',life:14});
X('fenchel','Fenchel',1,1.9,'Stk.','Frisch','gemuese',[24,1.2,3,0.3,0,3],{w:300,s:'F6-10',life:7});
X('spinatfrisch','Blattspinat frisch',250,3.5,'g','Frisch','gemuese',[23,2.9,0.6,0.4,0.1,2.5],{s:'F3-5 F9-11',life:3,alt:['spinat']});
X('nuessli','Nüsslisalat',100,2.9,'g','Frisch','gemuese',[20,1.8,0.7,0.4,0.1,1.5],{s:'F10-3',life:3});
X('salat','Kopfsalat',1,1.8,'Stk.','Frisch','gemuese',[14,1.2,1.5,0.2,0,1.4],{w:300,s:'F5-10 G3-11',life:4});
X('rucola','Rucola',100,2.5,'g','Frisch','gemuese',[25,2.6,2,0.7,0.1,1.6],{s:'F5-10',life:3});
X('spargel','Spargel grün',500,7.9,'g','Frisch','gemuese',[20,2,2,0.1,0,1.5],{s:'F4-6',life:3});
X('radiesli','Radiesli (Bund)',1,1.6,'Stk.','Frisch','gemuese',[16,0.7,2,0.1,0,1.6],{w:150,s:'F4-10',life:5});
X('kohlrabi','Kohlrabi',1,1.5,'Stk.','Frisch','gemuese',[27,2,4,0.1,0,1.5],{w:300,s:'F5-10',life:10});
X('gruenebohnen','Grüne Bohnen',500,4.5,'g','Frisch','gemuese',[31,2,5,0.2,0,3],{s:'F6-9',life:4});
X('mais','Mais Dose (abgetropft)',140,1.4,'g','Vorrat','gemuese',[80,3,15,1.2,0.2,3],{open:2});
X('champignons','Champignons (CH)',250,2.9,'g','Frisch','gemuese',[22,3,0.5,0.3,0.1,1.5],{s:'G1-12',life:4});
X('federkohl','Federkohl',300,3.9,'g','Frisch','gemuese',[50,4,4,0.9,0.1,4],{s:'F11-2',life:4});
X('chicoree','Chicorée',500,3.5,'g','Frisch','gemuese',[17,1.3,2.5,0.2,0,1.3],{s:'L10-4',life:7});
X('baerlauch','Bärlauch',100,3.5,'g','Frisch','gemuese',[30,2.5,3,0.5,0.1,2],{s:'F3-4',life:2,fz:6});
X('fruehlingszwiebel','Frühlingszwiebeln (Bund)',1,1.5,'Stk.','Frisch','gemuese',[30,1.8,5,0.2,0,2.5],{w:120,s:'F4-10 G3-11',life:6});
X('ingwer','Ingwer',100,1.5,'g','Frisch','gewuerz',[80,1.8,15,0.8,0.2,2],{s:'I',life:21,loc:'Vorrat',fz:6});
X('zitrone','Zitrone',1,0.6,'Stk.','Frisch','frucht',[35,0.6,3,0.3,0,0],{w:100,s:'I',life:21});
X('limette','Limette',1,0.6,'Stk.','Frisch','frucht',[30,0.7,2,0.2,0,0],{w:60,s:'I',life:14});
X('kraeuter','Frische Kräuter (Bund)',1,2.5,'Stk.','Frisch','gewuerz',[40,3,5,0.6,0.1,4],{w:20,s:'F5-9 G1-12',life:4,fz:6});
X('avocado','Avocado',1,1.8,'Stk.','Frisch','gemuese',[160,2,2,15,2.1,6.5],{w:150,s:'I',life:5,loc:'Vorrat'});
// Tiefkühlgemüse & -früchte
X('brokkoli','TK-Brokkoli',500,3.5,'g','TK','gemuese',[30,3,3,0.4,0.1,3],{fz:12,alt:['brokkolif']});
X('spinat','TK-Spinat',500,3.2,'g','TK','gemuese',[25,3,1,0.4,0.1,2.5],{fz:12,alt:['spinatfrisch']});
X('tkgemuese','TK-Gemüsemischung',750,3.9,'g','TK','gemuese',[45,2.5,6,0.3,0.1,3],{fz:12});
X('beeren','TK-Beeren',500,5.5,'g','TK','frucht',[45,1,7,0.4,0,4],{fz:12,alt:['erdbeeren']});
X('mango','TK-Mango',500,4.5,'g','TK','frucht',[60,0.7,13,0.3,0.1,1.6],{fz:12});
X('gyoza','Gyoza TK',400,6.5,'g','TK','fertig',[210,8,27,7,2,2],{a:'Gluten,Soja',fz:6});
// Früchte
X('apfel','Apfel',1,0.75,'Stk.','Frisch','frucht',[54,0.3,12,0.2,0,2.3],{w:160,s:'F8-10 L11-7',life:21});
X('birne','Birne',1,0.9,'Stk.','Frisch','frucht',[55,0.4,12,0.3,0,3],{w:170,s:'F8-10 L11-3',life:7});
X('banane','Banane',1,0.55,'Stk.','Frisch','frucht',[90,1.1,20,0.3,0.1,2],{w:120,s:'I',life:6,loc:'Vorrat'});
X('orange','Orange',1,0.7,'Stk.','Frisch','frucht',[47,1,9,0.2,0,2.2],{w:180,s:'I',life:14});
X('kiwi','Kiwi',1,0.5,'Stk.','Frisch','frucht',[60,1,12,0.5,0,3],{w:90,s:'I',life:14});
X('erdbeeren','Erdbeeren',500,4.9,'g','Frisch','frucht',[32,0.7,6,0.4,0,2],{s:'F5-7',life:2,fz:12});
X('kirschen','Kirschen',500,6.9,'g','Frisch','frucht',[60,1,13,0.3,0,1.5],{s:'F6-7',life:4});
X('aprikosen','Aprikosen',500,5.5,'g','Frisch','frucht',[45,0.9,9,0.1,0,1.7],{s:'F7-8',life:4});
X('zwetschgen','Zwetschgen',500,3.9,'g','Frisch','frucht',[48,0.7,10,0.2,0,1.6],{s:'F8-9',life:5,fz:12});
X('rhabarber','Rhabarber',500,3.9,'g','Frisch','gemuese',[20,0.6,1.5,0.1,0,3],{s:'F4-6',life:5,fz:12});
// Vorrat, Saucen, Nüsse, Fette
X('passata','Passata',500,2,'g','Vorrat','gemuese',[35,1.5,6,0.2,0,1.5],{open:4,alt:['pelati']});
X('pelati','Pelati Dose',400,1.3,'g','Vorrat','gemuese',[22,1.1,3.5,0.2,0,1],{open:3,alt:['passata']});
X('kokosmilch','Kokosmilch',250,2.2,'ml','Vorrat','fett',[170,1.5,3,17,15,0],{open:3,fz:3});
X('pesto','Pesto genovese',190,3.5,'g','Vorrat','fett',[480,5,5,48,7,2],{a:'Milch,Nüsse',open:7});
X('nuss','Nüsse gemischt',200,4.5,'g','Vorrat','nuss',[620,18,10,55,6,7],{a:'Nüsse',alt:['samen']});
X('samen','Sonnenblumen-/Kürbiskerne',200,2.9,'g','Vorrat','nuss',[580,24,10,48,6,8],{alt:['nuss']});
X('erdnussbutter','Erdnussmus',250,4.5,'g','Vorrat','nuss',[600,25,12,50,9,7],{a:'Erdnüsse'});
X('schoggi','Dunkle Schokolade',100,2.2,'g','Vorrat','genuss',[550,8,35,40,24,10],{a:'Milch'});
X('oel','Rapsöl',500,4.9,'ml','Vorrat','fett',[900,0,0,100,7,0],{});
X('olivenoel','Olivenöl',500,8.9,'ml','Vorrat','fett',[900,0,0,100,14,0],{alt:['oel']});
// Gruppenlabel
const GROUP_NAMES={getreide:'Getreide & Brot',huelsen:'Hülsenfrüchte',soja:'Soja',milch:'Milchprodukte',ei:'Eier',fleisch:'Fleisch',fisch:'Fisch & Meeresfrüchte',gemuese:'Gemüse',frucht:'Früchte',gewuerz:'Kräuter & Gewürze',fett:'Öle, Fette & Saucen',nuss:'Nüsse & Samen',fertig:'Convenience',genuss:'Genuss'};
const PS_NAMES={gefluegel:'Geflügel',rind:'Rind',schwein:'Schwein',lamm:'Lamm',wurst:'Wurst',fisch:'Fisch',ei:'Ei',milch:'Milchprodukte',tofu:'Soja/Tofu',huelsen:'Hülsenfrüchte'};
