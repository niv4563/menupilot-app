# MenuPilot

Menüplanung, Einkauf und Vorrat für einen Schweizer Einpersonenhaushalt – Teil von LifePilot.

- **Android-App:** wird von GitHub Actions gebaut und unter *Releases* veröffentlicht (Anleitung: `ANLEITUNG-ANDROID.md`).
- **Web-Version:** wird auf GitHub Pages veröffentlicht und lässt sich im Browser als App installieren (Windows, Android).
- **Daten:** bleiben auf dem jeweiligen Gerät (Browser- bzw. App-Speicher). Das Projekt enthält **keine** persönlichen Daten.
  Übertragen zwischen Geräten: Einstellungen → Backup exportieren / importieren.

Aufbau: `web/` (App: `index.html`, `js/`, `app.css`), `tools/` (Build, App-Symbole), `tests/` (automatische Prüfungen),
`.github/workflows/` (Android-App, Web-Version).
