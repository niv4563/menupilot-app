# MenuPilot auf dem eigenen NAS

Handy und PC arbeiten auf demselben Stand. Auf dem NAS liegen die Daten nur verschlüsselt, der Schlüssel bleibt auf deinen Geräten. Von aussen ist nichts offen: Der Zugang geht nur über dein privates Tailscale-Netz. MenuPilot läuft in einem eigenen Container, getrennt von Finanzen.

Voraussetzung: Container Manager, Tailscale-Konto (MagicDNS und HTTPS Certificates eingeschaltet) und die Firewall-Regel für die Container sind schon eingerichtet – wie bei Finanzen (dort Schritte 1, 2, 3 und 5).

## Einmal einrichten

1. **Ordner anlegen:** In der File Station `docker/menupilot` anlegen und den Inhalt dieses Pakets hineinkopieren (`compose.yml`, `server.js`, Ordner `serve`). Dazu zwei leere Ordner: `daten` und `tailscale`.
2. **Schlüssel:** In der Tailscale-Verwaltung unter Settings › Keys einen neuen «Auth key» erzeugen (einmalig, 1 Tag). Jeder Container braucht seinen eigenen Schlüssel – nicht den von Finanzen wiederverwenden.
3. **Starten:** Container Manager › Projekt › Erstellen, Name `menupilot`, Pfad `docker/menupilot`, vorhandene `compose.yml` verwenden. In der Zeile `TS_AUTHKEY=${TS_AUTHKEY:-}` alles nach dem ersten `=` durch den kopierten Schlüssel ersetzen, also `- TS_AUTHKEY=tskey-auth-…`. Kein Webportal. Fertig.
4. **Adresse ablesen:** In der Tailscale-Verwaltung erscheint das Gerät `menupilot`. Seine Adresse hat die Form `menupilot.DEIN-NETZ.ts.net`. Dort beim Gerät «Disable key expiry» wählen.
5. **Erstes Gerät (Handy) verbinden:** MenuPilot › Einstellungen › Gemeinsamer Speicher auf dem NAS › «Erstes Gerät verbinden». Adresse eingeben und den Einrichtcode aus dem Protokoll des Containers `menupilot-speicher` (Container Manager › Container › menupilot-speicher › Protokoll).
6. **PC verbinden:** Am Handy «Weiteres Gerät hinzufügen» – es zeigt einen Code, 10 Minuten gültig. Am PC MenuPilot öffnen › Einstellungen › «Mit Code eines anderen Geräts verbinden», Adresse und Code eingeben. Fragt der Browser nach Zugriff auf Geräte im lokalen Netz: erlauben.
7. Der Schlüssel aus Schritt 2 ist danach verbraucht.

Tailscale «Funnel» nie einschalten: Damit wäre der Speicher öffentlich erreichbar.

## Gut zu wissen

- **NAS aus oder unterwegs ohne Tailscale:** MenuPilot läuft normal weiter und gleicht ab, sobald das NAS wieder erreichbar ist.
- **Beide Geräte geändert:** Nichts wird überschrieben. MenuPilot führt beide Stände zusammen; nur wenn dasselbe Feld auf beiden Geräten geändert wurde, gilt die neuere Änderung.
- **Gerät verloren:** Am anderen Gerät «Geräte ansehen» › «Sperren», dazu das Gerät in der Tailscale-Verwaltung entfernen.
- **Alle Geräte verloren:** Die Daten auf dem NAS lassen sich ohne ein verbundenes Gerät nicht öffnen. Darum weiterhin ab und zu eine Sicherungsdatei aufbewahren.
- **Neuer Einrichtcode:** nur nötig, wenn kein Gerät mehr verbunden ist. Erscheint dann beim nächsten Start des Containers von selbst.
- Unter `daten/verlauf` liegen die letzten 20 Stände und je einer pro Tag (30 Tage), ebenfalls verschlüsselt.
- Die Einstellungen «Erinnerungen» und «Samsung Health» gelten pro Gerät und werden nicht abgeglichen.
