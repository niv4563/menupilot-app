# MenuPilot als Android-App – Anleitung

Gleiches Verfahren wie bei deiner Finanzen-App: Die App wird kostenlos in der Cloud von **GitHub** gebaut.
Einmalige Einrichtung: ca. 10 Minuten (am PC am einfachsten).

## Teil A – Einmalig einrichten

### 1. Neues Projekt anlegen
github.com → oben rechts **+** → **New repository** → Name `menupilot-app` → **Public** → **Create repository**.
(Öffentlich ist nötig, damit die App Updates ohne Anmeldung findet. Es liegen nur Programmdateien darin, keine Daten.)

### 2. Dateien hochladen
Im neuen Projekt **uploading an existing file** (bzw. **Add file → Upload files**) → den **Inhalt** des entpackten
Ordners `menupilot-app` hineinziehen (inkl. der Ordner `.github`, `web`, `tools`, `tests`) → **Commit changes**.
> Tipp: Ordner, die mit einem Punkt beginnen (`.github`), zeigt Windows manchmal nicht an. Falls `.github` fehlt:
> «Ausgeblendete Elemente» im Explorer einblenden.

### 3. Signatur-Schlüssel hinterlegen (Secrets)
MenuPilot hat einen **eigenen Schlüssel** (Datei `MenuPilot-GITHUB-SECRETS.txt`, gehört in den Passwort-Manager).
Im Projekt: **Settings → Secrets and variables → Actions → New repository secret** – fünfmal, Name und Wert genau
wie in der Datei: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD`, `ANDROID_KEY_ALIAS`,
`ANDROID_CERT_SHA256`. Ohne diesen Schlüssel können später keine Updates mehr gebaut werden – gut aufbewahren.

### 4. Web-Version einschalten
**Settings → Pages** → bei «Source» **GitHub Actions** wählen.

### 5. Erste Version bauen
**Actions** → falls gefragt «I understand my workflows, go ahead and enable them» → links «Android-App» →
**Run workflow** → Version `2.7.0` → **Run workflow**. Nach ca. 10–15 Minuten liegt unter **Releases**
`MenuPilot-2.7.0.apk`. Die Web-Version erscheint unter `https://niv4563.github.io/menupilot-app/`.

Rotes Kreuz? Auf den Lauf klicken → der rote Schritt zeigt den Grund (meist ein Tippfehler in einem Secret).
Den Text kannst du mir schicken.

## Teil B – Auf dem Handy installieren
1. `github.com/niv4563/menupilot-app/releases` öffnen → `MenuPilot-2.7.0.apk` antippen.
2. «Installation aus dieser Quelle zulassen?» → für Chrome **zulassen** → Play Protect → **Installieren**.
3. Danach die Erlaubnis wieder entziehen (Einstellungen → Apps → Chrome → «Unbekannte Apps installieren» → aus).

**Daten aus dem Browser übernehmen:** Browser-Version → Einstellungen → **Backup exportieren** → Datei aufs Handy
(Mail, Google Drive) → in der App: Einstellungen → **Backup importieren**.
Speichern in der App öffnet das Teilen-Menü (z. B. «In Drive speichern»).

## Teil C – Updates
Steht oben in `CHANGELOG.md` eine neue Versionsnummer (z. B. `## 2.2.1`), baut und veröffentlicht GitHub die neue
Version automatisch. Die App meldet sich innerhalb von 12 Stunden mit **«Neue Version verfügbar»**
(sofort: Einstellungen → App & Updates → Nach Updates suchen). Android installiert das Update **über** die alte
Version – deine Daten bleiben. Updates werden nur angenommen, wenn sie mit deinem Schlüssel signiert sind.

## Windows / PC
`https://niv4563.github.io/menupilot-app/` in Chrome oder Edge öffnen → in der Adressleiste **App installieren**.
MenuPilot läuft dann im eigenen Fenster, auch offline, und aktualisiert sich beim nächsten Öffnen selbst.

## Was (noch) nicht drin ist
- Keine automatische Synchronisation zwischen Handy und PC – Übertragung per Backup. Eine verschlüsselte
  Synchronisation über deinen Google-Drive-Tresor (wie bei LifePilot/FinancePilot geplant) kann später folgen.
- Kein Play-Store-Eintrag (direkte Installation wie bei der Finanzen-App).

## Widget und Erinnerungen (ab 2.14.0)

- **Widget «MenuPilot – Heute»:** Auf dem Startbildschirm lange auf eine freie Stelle tippen → «Widgets» → «MenuPilot» → Widget auf den Startbildschirm ziehen. Es zeigt die Mahlzeiten von heute und das Abendessen von morgen; Antippen öffnet die App. Die Daten aktualisieren sich, sobald du die App öffnest.
- **Erinnerungen:** In MenuPilot unter Einstellungen › Erinnerungen einschalten und die Android-Frage nach Benachrichtigungen mit «Zulassen» beantworten. Erinnert wird an Einkaufstag, Auftauen, Marinieren, Ablaufdaten, Vorbereitung und Küchen-Aufgaben. Alles wird auf dem Handy geplant, es braucht keinen Server.
