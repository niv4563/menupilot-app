# Änderungen

## 2.8.1
- Finanzexport enthält zusätzlich den Abschnitt «lifepilot» (Format `menu.food-costs.v1`): pro Einkauf (Datum und Geschäft) geplante und bezahlte Kosten in Rappen, je mit einer festen, eindeutigen Einkaufsreferenz. Damit kann die Finanzen-App später denselben Einkauf erkennen und nicht doppelt buchen. Keine Gesundheitsdaten.
- **LifePilot (Vorbereitung, standardmässig aus).** Unter Einstellungen › LifePilot kann MenuPilot später mit dem eigenen LifePilot-Server verbunden werden: Einkaufskosten gehen an «Finanzen», das freigegebene Lebensmittelbudget erscheint beim Einkauf. Keine Gesundheitsdaten. Bei einem Sicherheits-Lockdown sperrt sich die App. Diese Version enthält noch keine Serveradresse – es ändert sich nichts, bis ein Server eingerichtet ist.
- **Rezeptprüfung:** Jedes Rezept zeigt jetzt auch die Grundvorrats-Zutaten und Gewürze, die nur in der Anleitung vorkommen (z. B. Senfsamen, Kreuzkümmel, Öl). Fehlt eine frische Zutat auf der Einkaufsliste – etwa Curryblätter, Tamarinde, Knoblauch oder Zitrone –, steht ein deutlicher Hinweis im Rezept. Betroffen sind derzeit 39 von 234 Rezepten; ein Selbsttest verhindert, dass neue Rezepte mit solchen Lücken dazukommen.
- Der Build erzeugt fehlende App-Symbole selbst; `npm run www` funktioniert wieder.
- 36 Selbsttests, alle bestanden.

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
