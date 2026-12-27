# Änderungen

## 2.16.4
- **Schlüssel-ID auf dem Sperrbildschirm ändern:** Haben zwei Geräte dieselbe Schlüssel-ID (z. B. Handy und PC beide «menu-pc»), lässt sich die ID des gesperrten Geräts jetzt direkt auf dem Sperrbildschirm ändern (z. B. «menu-s24»). Danach den öffentlichen Schlüssel in der Verwaltung eintragen, die Datei aufs NAS legen, «Erneut prüfen». Die Sperre bleibt, bis LifePilot das Gerät kennt. Getestet mit echtem LifePilot: Gerät entsperrt, Kosten an «Finanzen», Einkaufsliste an «Einkauf», Kochzeiten an den Privatplaner zugestellt.

## 2.16.3

- **Neues Gerät ohne Sackgasse:** Wurde LifePilot eingeschaltet, bevor das Gerät eingetragen war, sperrte MenuPilot alles – auch den Weg zum öffentlichen Schlüssel, den man zum Eintragen braucht. Jetzt zeigt der Sperrbildschirm die Schlüssel-ID und den öffentlichen Schlüssel zum Kopieren. Die Sperre selbst bleibt, bis das Gerät eingetragen ist und «Erneut prüfen» gelingt.
- **Abgleich nach einem Funkloch:** Was ohne Verbindung geändert wurde, geht jetzt auch dann ans NAS, wenn dort nichts Neues liegt.

## 2.16.2
- **Menüplan ohne Einkauf:** Im Menüplan stehen nur noch die Gerichte. Einkaufs-Kennzahlen (Einkauf im Zeitraum, Verderb-Risiko), die Liste der geteilten Einkäufe, die Markierung «Einkauf» an den Tagen und die Budget-Karte sind dort entfernt – alles bleibt im Bereich «Einkauf».

## 2.16.1
- **Monatsbudget auch für bestehende Pläne:** Pläne, die noch mit einer älteren Version erstellt wurden, werden beim Start (einmal pro Tag) und nach einer Budgetänderung an das Monatslimit angepasst – für den aktuellen und den nächsten Monat. Vorher wirkte das Budget nur beim Neuplanen (im Test: Januar CHF 605 → 554).

## 2.16.0
- **Immer 3 Empfehlungen:** Beim Tauschen eines Gerichts schlägt MenuPilot zuerst drei passende, verschiedene Gerichte vor (andere Küche, anderes Hauptprotein, nichts kürzlich Geplantes). «🔄 3 andere» zeigt drei weitere, «Rezept» zeigt das Gericht mit «Zurück zu den Vorschlägen». Darunter kannst du wie bisher selbst suchen und aussuchen.
- **24 echte Rezepte von Schweizer Plattformen:** 8 von Swissmilk, 6 von Fooby, 8 von Migusto und 2 von Betty Bossi. Zutaten und Mengen stammen aus dem Original (auf 1 Portion umgerechnet), die Anleitung ist in eigenen, klaren Schritten geschrieben. Jedes Rezept zeigt seine Quelle mit Link zum Original. «Ghackets mit Hörnli» ist durch die Migusto-Fassung ersetzt.
- **Übersichtliche Kochanleitung:** Grosse Kennzahlen (Zeit, Portionen, Kosten, kcal), Zutaten links mit «✓ im Vorrat», Schritte als nummerierte Karten zum Abhaken. In jedem Schritt sind Zutaten, Temperaturen und Zeiten hervorgehoben, die Mengen dazu stehen direkt darunter, Timer starten mit einem Tipp. Nährwerte, Kosten, Lagerung usw. sind eingeklappt.
- **Monatsbudget Essen:** Standard CHF 600 für alles rund ums Essen (Einkauf, auswärts, Gelüste), davon 10 % Reserve – geplant wird bis CHF 540. Die Karte «💰 Essen im …» im Menüplan und beim Einkauf zeigt den Stand. Ist der Plan zu teuer, ersetzt MenuPilot teure Gerichte durch gleich gut passende, die Zutaten mit anderen Mahlzeiten der Woche teilen (gemessen an der echten Einkaufsliste mit ganzen Packungen). Protein und Energie bleiben dabei erhalten, tamilische Gerichte, Genussgerichte und Gelüste werden nie weggespart. Einstellbar unter Einstellungen › Alltag.
- **Kosten an «Finanzen» inklusive Reserve:** Über LifePilot gehen neu auch geplante Auswärtsessen (Kategorie «auswärts»), Gelüste mit Kosten und einmal pro Monat die Reserve mit.
- **Kochzeiten → Privatplaner, gespeichert auf dem NAS:** Neuer Knopf im Menüplan. MenuPilot berechnet für die nächsten 14 Tage die Kochfenster (Start = Essenszeit minus Gesamtzeit; Büro-Mittagessen am Vorabend) und legt sie automatisch bei LifePilot auf deinem NAS ab (Vertrag «menu.cooking-plan.v1», braucht LifePilot 0.5.0). Es entstehen keine Dateien auf PC oder Handy; auf dem NAS bleibt nur der neuste Stand. Der Privatplaner holt sie dort ab, sobald er angeschlossen ist.
- **Tamilische Küche pro Woche verbindlich:** Das Wochenziel wird nach dem Planen sicher erreicht (vorher nur bevorzugt).
- Gelüste «klein» und «auswärts» haben ein Kostenfeld.

## 2.15.0

- **Einkaufsliste in der neuen App «Einkauf»:** Ist LifePilot eingeschaltet, schickt MenuPilot die offene Einkaufsliste (Menüplan und eigene Artikel) an «Einkauf». Was du dort abhakst, landet hier im Vorrat. Ohne LifePilot bleibt alles wie bisher.

## 2.14.1

- **LifePilot-Adresse eingebaut:** Die App kennt jetzt die Adressen von LifePilot auf deinem NAS (Hub und Security Center, nur im privaten Tailscale-Netz). Eingeschaltet wird es erst unter Einstellungen › LifePilot, nachdem das Gerät in der Verwaltungsseite eingetragen ist. Ist LifePilot nicht erreichbar, läuft MenuPilot normal weiter.

## 2.14.0
- Gemeinsamer Speicher auf dem eigenen NAS (wie Finanzen): Handy und PC auf demselben Stand, Daten nur verschlüsselt auf dem NAS (Schlüssel nur auf den Geräten), Zugang nur über Tailscale, eigener Container getrennt von Finanzen (Paket `nas/`). Änderungen beider Geräte werden zusammengeführt, nie überschrieben; ohne NAS läuft alles normal weiter. Geräte per Einmal-Code verbinden und einzeln sperren.
- Fünf Mahlzeiten pro Tag: Frühstück, Znüni, Mittag, Zvieri, Abend. Znüni und Zvieri bleiben standardmässig leer; «🍎 Frucht» fügt eine saisonale Frucht ein (offene Packungen zuerst, abwechselnd). Einstellbar: nichts planen, ab und zu eine Frucht vorschlagen oder Zvieri planen.
- Essen erfassen mit Foto: Portion wählen (½ bis 2), Foto vom Teller, «etwas anderes gegessen» oder auswärts – Kalorien und Vitamine fliessen in Tages- und Monatsbilanz.
- Samsung Health über Health Connect (freiwillig): Gewicht der Waage wird im Hintergrund gelesen und passt die Portionen an; gegessene Kalorien werden eingetragen. Nur diese zwei Berechtigungen, keine anderen Gesundheitsdaten.
- Gewicht wird in MenuPilot nie angezeigt – nur «eingetragen ✓» und die Richtung des Trends.
- Haushalt: weitere Personen mit eigener Portionsgrösse (Normal, Klein, Gross, Kind oder automatisch aus freiwilligen Körperdaten); ihre Allergien und Abneigungen gelten für die Planung; Einkauf rechnet für alle. Nur dein Gewicht wird mit Samsung Health abgeglichen.
- Gelüste einplanen: selber kochen, auswärts/bestellen oder kleines Gelüst (z. B. Schoggi); flexibel am besten Tag der Woche, die Tage rundherum etwas leichter – Genuss ohne schlechtes Gewissen.
- Menüplan als gleichmässiges Raster: eine Zeile pro Mahlzeit über alle Tage, kompakte Kacheln mit grossem Gerichtnamen. Antippen klappt Preis, Begründung, gemeinsame Zutaten und Knöpfe auf.
- Zutaten-Verknüpfung: 🔗 zeigt, welche Gerichte dieselben frischen Einkäufe teilen; Übersicht «So hängen deine Gerichte zusammen» mit Resten pro Zutat.
- Beim Tauschen eines Gerichts zeigt MenuPilot, wie sich Einkauf und Verderb-Risiko ändern.
- Vorbereitung für die Woche: Checkliste aus dem Plan (Gemüse rüsten, Getreide vorkochen, Marinieren, Auftauen, Eier, Salatsauce) mit Hinweisen zur Lebensmittelsicherheit.
- Kochabende pro Woche (7, 6, 5 oder 4); an freien Abenden gibt es den Rest vom Vortag, nie dreimal dasselbe Gericht.
- «⚡ Schnell aus dem Vorrat» beim Gericht wählen: Gerichte bis 20 Minuten, sortiert nach dem, was schon zuhause ist.
- Schnellstart-Vorlagen: Strenge Woche, Günstig & Zutaten teilen, Pflanzenbetont – mit Wiederherstellen.
- «Woche wiederholen» übernimmt eine gelungene Woche in die nächste.
- Gerichte verschieben: am PC mit der Maus auf einen anderen Tag ziehen, auf dem Handy über «↔ Verschieben» – die beiden Mahlzeiten werden getauscht, Einkauf und Reste neu berechnet.
- Zutat ersetzen (⇄ im Rezept), z. B. Poulet statt Rind: es entsteht deine eigene Version; auf Wunsch ersetzt sie das Original auch in der Planung.
- Rezept-Import aus Text, Link (in der Android-App direkt geladen) oder Foto (Texterkennung): Zutaten werden erkannt und zugeordnet, Mengen pro Portion umgerechnet, danach prüfen und speichern.
- Erinnerungen aufs Handy (lokal, ohne Server): Einkaufstag, Auftauen, Marinieren, Ablaufdaten, Vorbereitung, Küchen-Aufgaben; auf «Heute» als «Heute zu erledigen».
- Startbildschirm-Widget «MenuPilot – Heute» (Android) mit den Mahlzeiten von heute und morgen.
- Küchengeräte in den Einstellungen: nur passende Gerichte; mit Heissluftfritteuse werden geeignete Ofengerichte umgerechnet; Tipps für Reiskocher und Dampfgarer.
- Notizen zu Tagen (Tag anpassen) und zu einzelnen Mahlzeiten (📝).
- Eigene Sammlungen (📁) im Rezept anlegen, in der Rezeptliste und beim Gericht-Wählen filtern.
- Eigene Fotos von gekochten Gerichten; sie erscheinen im Menüplan statt des Symbols.
- Küchen-Aufgaben (Vorrat prüfen, Kühlschrank ausmisten, Grundvorrat, Tiefkühler) mit eigenem Rhythmus, erweiterbar.
- Monatsziele: pro Monat Muskelaufbau, Gewicht reduzieren, halten oder fitter werden. Die Planung richtet sich danach (mehr Protein, sättigende Gerichte mit viel Gemüse und Ballaststoffen, weniger Genussgerichte beim Abnehmen).
- Persönliche Portionsgrösse: Aus Grösse, Jahrgang, Gewicht und Trainingstagen wird ein Energie-Richtwert berechnet; Portionen, Mengen und Einkauf passen sich an (0.85–1.3 Portionen, abschaltbar).
- Monatsbilanz und Jahresübersicht: Energie, Protein, Ballaststoffe (Ziel 30 g), Gemüse & Früchte, Vitamine und Saisonanteil pro Monat; Gewichtsverlauf mit Hinweis, wenn es zu schnell geht.
- Saisonal: pro Monat die besten Schweizer Saisonquellen für Vitamin C, A, K, Folat, Magnesium, Kalium und Ballaststoffe; zu wenig Ballaststoffe werden bei der Planung ausgeglichen.
- Planungsstart: Die Menüplanung beginnt am Montag, 4. Januar 2027 (in den Einstellungen änderbar); vorher wird nichts geplant und nichts eingekauft.
- Mehrgang-Menüs: Im Baukasten 3, 4 oder 5 Gänge wählen – Vorspeise, Suppe, Zwischengang, Hauptgang (frei kombinierbar) und Dessert.
- Neue Vorspeisen (z. B. Nüsslisalat mit Ei und Speck, Randensalat mit Feta, Rauchlachs), Suppen (Kürbis, Rüebli-Ingwer, Bündner Gersten, Rasam), Zwischengänge und Desserts (Vermicelles, Apfeltaschen, Bananen-Lassi).
- Die Anleitung enthält einen Zeitplan, was man vorbereitet; Zutaten aller Gänge landen gemeinsam auf der Einkaufsliste, Gäste werden mitgerechnet.
- Suche im Baukasten: nach Land, Gericht, Zutat oder «vegetarisch» suchen; Filter nach Region (Schweiz, Mittelmeer, Orient, Indien & Sri Lanka, Asien, Amerika).
- Bausteine aus über 20 Ländern, z. B. Chicken Tikka, Dal, Lammcurry, Fischcurry, Kohl-Poriyal, Sambar, Payasam, Teriyaki-Lachs, Bulgogi, Gyros, Köfte, Chili con Carne, Fajitas, Gulasch, Miso-Suppe, Tom Kha, Gazpacho, Minestrone, Tzatziki, Salsa, Guacamole.
- Ganze Gerichte aus der Sammlung lassen sich über die Suche direkt einplanen oder im Mehrgang-Menü als Hauptgang wählen.

## 2.13.0
- **Neue, klarere Menüstruktur:** sechs Bereiche – Heute · Menüplan · Einkauf · Küche · Gesundheit · Einstellungen. Jeder Bereich hat oben Unterseiten (z. B. Küche: Rezepte, Baukasten, Vorrat & Verwerten, Saison). «Mehr» zeigt alle Bereiche und Seiten auf einen Blick.
- **Baukasten frei kombinierbar:** Fleisch/Fisch/Protein + Beilage + Gemüse, neu mit Sauce (Rahm-, Pilzrahm-, Braten-, Tomaten-, Currysauce, Kräuterquark) und Dessert/Frucht (z. B. Pfirsich). Jede Kombination geht, z. B. Schweinsschnitzel an Rahmsauce mit Hörnli und Bohnen, dazu Pfirsich. Saisonale Gemüse und Früchte sind mit 🌱 markiert. Eigene Seite unter Küche › Baukasten; bei Baukasten-Gerichten «🧩 Abändern», um z. B. die Beilage zu tauschen.
- **Vitamine & Mineralstoffe:** 17 Nährstoffe (u. a. Vitamin A, C, D, E, B12, Folat, Calcium, Eisen, Zink, Magnesium) pro Tag im Vergleich zu den D-A-CH-Referenzwerten (Männer 25–50). Knappe Nährstoffe werden genannt – mit Lebensmitteln, die sie liefern – und die Planung bevorzugt automatisch passende Gerichte. Daten: USDA-Nährstoffdatenbank (SR28, gemeinfrei).
- **Schrittweise gesünder:** Genuss-Gerichte bleiben erlaubt, werden aber alle 2 Monate um eines pro Woche seltener (mindestens 1 pro Woche). Ein- und ausschaltbar unter Gesundheit.
- **Bald verbrauchen** (Küche › Vorrat & Verwerten): was in den nächsten 3 Tagen abläuft, mit passenden saisonalen Rezepten zum Aufbrauchen.

## 2.12.1
- **LifePilot (vorbereitet, noch aus):** Ist LifePilot eingeschaltet, aber gerade nicht erreichbar (z. B. NAS aus, kein Internet), funktioniert MenuPilot normal weiter – nur der Austausch mit «Finanzen» pausiert. Gesperrt wird nur bei einer bestätigten Sicherheitssperre oder einem gesperrten Gerät; das gilt dann auch offline.

## 2.12.0
- **Nur abgepackt:** Fleisch, Fisch und Käse werden in Packungen aus dem Regal eingeplant, nicht mehr in Wunschmenge an der Theke (umstellbar in Einstellungen › Einkauf). Gemüse und Obst weiterhin offen.
- **Packung korrigieren:** Stimmt eine Packung nicht mit dem Laden überein, im Artikel (ⓘ) unter «Packung im Laden stimmt nicht?» die richtige Grösse und den Preis eintragen – MenuPilot rechnet ab dann damit.
- Ganze Packungen werden verkocht: Reicht eine Fleisch- oder Fischpackung für mehr, kocht MenuPilot am Abend doppelt und plant den Rest fürs Mittagessen am nächsten Tag.
- **Baukasten-Menüs:** Fleisch/Fisch/Protein + Kohlenhydrate + Gemüse, auch Fertiges aus dem Kühlregal (z. B. Tessiner Braten mit Kartoffelstock und glasierten Rüebli). Standardmässig 1–2× pro Woche im Plan (Einstellungen), dazu «🧩 Selbst zusammenstellen» beim Ändern einer Mahlzeit.
- **Produkt scannen** (Vorrat): Strichcode und Ablaufdatum fotografieren – die Erkennung läuft auf dem Handy. Produktname und Packungsgrösse kommen von Open Food Facts (nur die Strichcode-Nummer wird gesendet); einmal zugeordnete Produkte erkennt MenuPilot danach auch ohne Internet.
- Neue Fertigprodukte: Tessiner Braten, Hacktätschli, Fleischvögel, Poulet-Grillschenkel, Cordon bleu, Fischstäbli, Bratensauce (Preise geschätzt).

## 2.11.1
- **Einkaufsliste füllt sich automatisch nach Einkaufstagen:** Oben in «Liste» steht der nächste Einkauf und für welche Tage er reicht – bis zum übernächsten Einkaufstag, nach dem Menüplan, in handelsüblichen Packungen. Frisches wird so eingekauft, dass es bis zum nächsten Einkauf aufgebraucht ist.
- Einkaufstage für die nächsten 14 Tage mit einem Tipp ein- oder ausschalten (nur für dieses Datum); feste Tage weiterhin unter Einstellungen › Einkauf.
- Warnung, wenn bis zum nächsten Einkauf Zutaten für geplante Mahlzeiten fehlen.
- Eigene Artikel bleiben auf der Liste; beim Artikel steht, für welche Mahlzeit er gebraucht wird.

## 2.11.0
- **Einkaufsliste wie Bring!** (neuer Bereich «Liste» in der unteren Leiste):
  - Kacheln mit Symbolen: antippen = auf die Liste, auf der Liste antippen = eingekauft; Listen- oder Kachelansicht.
  - Suche mit Vorschlägen und eigenen Artikeln; Angaben direkt mitschreiben («Milch, 2 l laktosefrei»); Diktieren über das Mikrofon der Tastatur.
  - Pro Artikel: Angaben, Abteilung, Symbol, eigenes Foto, auf andere Liste verschieben.
  - Mehrere Listen (z. B. Drogerie, Asia-Laden), sortiert nach Abteilung – Reihenfolge pro Geschäft selbst einstellbar.
  - Katalog mit über 300 Artikeln, auch Haushalt und Drogerie; «Zuletzt verwendet», «Wieder nötig?» und «Jetzt saisonal».
  - Wocheneinkauf aus dem Menüplan und fehlende Zutaten eines Rezepts mit einem Tipp auf die Liste; abgehakte Menüplan-Artikel landen im Vorrat.
  - Bestätigte Aktionen werden auf der Kachel markiert.
  - Kundenkarten (Supercard, Cumulus usw.) als Barcode zum Vorzeigen an der Kasse.
  - Vorlagen, Liste als Text teilen (z. B. WhatsApp) und Text-Listen einfügen.
- Ohne Konto und ohne Server: die Liste liegt nur auf deinem Handy.

## 2.10.2
- **Samsung-Layout wie in der Finanzen-App:** Inhalt, untere Leiste und Fenster halten Abstand zu Statusleiste, Kamera und Navigationsleiste – alle Knöpfe sind wieder erreichbar.
- Der Kopf mit «Schliessen» bleibt in Fenstern beim Scrollen sichtbar.
- **Änderungen werden sofort gespeichert:** Einstellungen und «Tag anpassen» speichern jede Änderung automatisch, ohne Speichern-Knopf.

## 2.10.1
- **Keine App-Sperre mehr:** MenuPilot öffnet sich ohne PIN und Fingerabdruck – die App enthält nur Essensdaten. Ein früher festgelegter PIN wird gelöscht; deine Daten bleiben erhalten.

## 2.10.0
- **Kochmodus:** Im Rezept «▶ Kochmodus starten» – ein Schritt pro Bildschirm in grosser Schrift, zuerst alles bereitstellen (zum Abhaken), bei jedem Schritt die benötigten Zutaten mit Menge, Timer direkt aus der Anleitung (mit Ton und Vibration). Der Bildschirm bleibt an.
- **Gemüse entdecken:** 11 neue Gemüse (u. a. Mangold, Pak Choi, Romanesco, Spitzkohl, Schwarzwurzeln, Topinambur, Rettich, Kefen, Okra, Bittergurke, Moringa-Schoten) und 12 neue bewährte Gerichte dazu, z. B. Capuns, Vendakkai Poriyal, Murungakkai Sambar, Pak Choi mit Knoblauch.
- **Schritt für Schritt Neues:** Pro Woche höchstens eine neue Küche und ein neues Gemüse; was du kennst, bleibt die Basis (Standard: 1 pro Woche).
- **Symbol «≈ angepasst»:** Gerichte, die nicht dem Originalrezept entsprechen (z. B. Wiener Schnitzel aus Schweinefleisch, Kozhi Kuzhambu mit Currypulver), sind gekennzeichnet – mit Begründung im Rezept.
- **Nur kaufbare Mengen:** Sellerie, Kabis, Wirz, Blumenkohl und Kürbis werden ganz eingekauft, nicht mehr halbiert oder geviertelt.
- **Gäste und Haushalt:** Unter «Tag anpassen» Gäste zum Zmittag oder Znacht eintragen; Portionen und Einkauf passen sich an. In den Einstellungen: Personen im Haushalt.
- **Ganzer Sporttag** (z. B. Langlauf in den Bergen) unter «Tag anpassen»: energiereiches Zmorge, Zmittag zum Mitnehmen, kohlenhydratreiches Znacht.
- Wenn du mittags blähende Gerichte meidest, plant MenuPilot Hülsenfrüchte und Kohl bewusst am Abend ein.
- 43 Selbsttests, alle bestanden.

## 2.9.0
- **Vollständige Zutatenlisten.** Jede Zutat, die in der Anleitung vorkommt, steht jetzt auch in der Zutaten- und Einkaufsliste: u. a. Curryblätter, Knoblauch, Ingwer, Zitrone, Limette, Kräuter und Zwiebel in 54 Rezepten ergänzt (z. B. Kozhi Kuzhambu). Umgekehrt wird jede Zutat der Liste in der Anleitung auch verwendet – «Gemüse schneiden» heisst jetzt z. B. «Gurke und Tomaten schneiden». Zwei Selbsttests verhindern, dass wieder Lücken entstehen.
- Gewürze und Grundvorrat (Senfsamen, Kreuzkümmel, Öl usw.) stehen im Rezept als eigene Liste zum Abhaken.
- Neue Zutat: Curryblätter (getrocknet, Asia-Laden; Preis ist eine Schätzung).
- **Jahresplan:** MenuPilot plant automatisch 12 Monate voraus und ergänzt laufend (Einstellungen → «Ganzes Jahr vorausplanen»). Der Einkauf wird weiterhin nur für die nächsten Tage berechnet.
- **Weltküche:** 65 neue bewährte Klassiker aus über 30 Küchen – u. a. Spareribs, Pulled-Pork-Burger, Wiener Schnitzel, Käsespätzle, Gyros, Lasagne, Tacos, Katsu-Curry, Nasi Goreng, Laksa, Pad Kra Pao, Bánh Mì, Kimchi-Jjigae, Palak Paneer, Chana Masala, Falafel, Harira, Jollof-Reis, Lomo Saltado, Feijoada, Riz Casimir, Ghackets mit Hörnli.
- Mehr Abwechslung übers Jahr: Gerichte rotieren stärker, häufig gegessene treten in den Hintergrund; beim Neuplanen einer Woche werden auch die Gerichte der Folgewoche berücksichtigt.
- Finanzexport enthält zusätzlich den Abschnitt «lifepilot» (Format `menu.food-costs.v1`): pro Einkauf geplante und bezahlte Kosten in Rappen mit fester Einkaufsreferenz, damit «Finanzen» später nichts doppelt bucht. Keine Gesundheitsdaten.
- LifePilot-Anbindung vorbereitet, **standardmässig aus**: Diese Version enthält keine Serveradresse – es wird nichts gesendet.
- Der Build erzeugt fehlende App-Symbole selbst; `npm run www` funktioniert wieder.
- 39 Selbsttests, alle bestanden.

## 2.7.0
- App-Sperre wie in der Finanzen-App: MenuPilot öffnet sich nur mit deinem Fingerabdruck, PIN (4–8 Ziffern) als Ausweich. Der PIN ist im Sicherheitschip des Handys verschlüsselt; neue Fingerabdrücke im Handy machen eine erneute Einrichtung nötig.
- Sperre sofort beim Verlassen der App (kurze Ausnahme beim Speichern/Teilen und Datei-Import).
- Nach 5 falschen PINs zunehmende Wartezeit.
- Android 10 oder neuer erforderlich.

## 2.6.0
- Nährwert-Ring auf jedem Teller: Anteil von Eiweiss, Kohlenhydraten und Fett an den Kalorien; Rezeptkarten mit kcal-Ring und Grammangaben; im Rezept Balken im Vergleich zu den Referenzmengen (2000 kcal).
- Nur bewährte Rezepte: Standardmässig werden nur etablierte Klassiker und von dir mit 4–5 Sternen bewertete Gerichte vorgeschlagen; 24 Eigenkreationen sind ausgeblendet. Gerichte mit 1–2 Sternen werden nicht mehr vorgeschlagen.

## 2.5.0
- Auswärts essen: 1–2 Mal pro Monat (einstellbar) reserviert MenuPilot einen Abend, bevorzugt Freitag oder Samstag, mit Budget pro Besuch. Für diese Abende wird nichts eingekauft; verschieben oder «doch zu Hause» jederzeit möglich.
- Spontan auswärts: Knopf an jeder Mahlzeit und «Heute spontan auswärts essen». Schon gekaufte Zutaten werden nicht verschwendet – das Gericht wird verschoben (Fleisch/Fisch max. 1 Tag), sonst passt sich der Einkauf an; leere Mahlzeiten werden neu geplant.
- Spontane Besuche zählen zum Monatsziel; Kosten gehen in den Finanzexport (auswärtige Verpflegung).

## 2.4.0
- Bürotage: Mittagessen sind immer bürotauglich – transportierbar, ohne Fisch- oder Eiergeruch beim Aufwärmen, nicht zu schwer – und leicht verdaulich (wenig Hülsenfrüchte, Kohl, Zwiebeln).
- Hülsenfrüchte und Kohl bleiben im Plan, aber abends zu Hause.
- Abendessen vor Arbeitstagen werden so gewählt, dass der Rest als Büro-Mittag taugt (meist 7–9 von 10 Büro-Mittagessen ohne Extra-Kochen).
- Rezepte zeigen Bürotauglichkeit und Blähpotenzial; Filter «Bürotauglich» und «Leicht verdaulich».
- Einstellung: blähende Lebensmittel mittags, immer oder nie vermeiden.

## 2.3.0
- Null-Food-Waste: Reste aus Packungen werden automatisch in andere Gerichte eingeplant oder Gerichte getauscht; Verderb-Risiko wird in CHF angezeigt (Ziel 0).
- Einkauf mit genauen Mengen: Offenverkauf (Gemüse, Kabis-Stücke) und Theke (Fleisch, Fisch, Käse) sowie kleinere Packungen (z. B. 5 dl Milch, 180 g Joghurt, 250 g Brot).
- Bald ablaufende Lebensmittel im Vorrat werden zwingend als Nächstes verwendet.
- Resteküche im Vorrat: Gerichte aus dem, was schon da ist.
- Grosse Aktionspackungen werden nicht gekauft, wenn dabei Lebensmittel verderben würden.
- Gewichtung: Resteverwertung 15 %.
- Einkäufe werden nie mehr in der Vergangenheit geplant.

## 2.2.0
- Erste App-Version von MenuPilot (Android-App und Web-Version).
- Genuss gehört dazu: Genussgerichte pro Woche (Cordon bleu, Burger, Carbonara, Pizza, Butter Chicken …).
- Tamilische Küche: 22 Gerichte (Sambar, Kozhi Kuzhambu, Kothu Roti, Dosa, Idli, Puttu, Biryani …), Thai Pongal und Deepavali als Anlässe.
- Quartals-Check: alle drei Monate Fleisch, Fisch, Genuss, tamilische Gerichte und Kochzeit pro Woche neu festlegen.
- «Neu ausprobieren diese Woche» mit Fortschritt, Filter «Noch nie gekocht».
- Kochvideos: YouTube (öffnet die YouTube-App), Schweizer Rezeptseiten, eigene Koch-App per Suchadresse.
- Anlässe (Weihnachten, Samichlaus, Silvester, Ostern, 1. August, Advent, Wildsaison) und Planung ohne Tiefkühler.
