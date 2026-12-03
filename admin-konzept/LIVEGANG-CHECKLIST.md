# Baukarussell – Freigabe und Livegang

Stand: 03.12.2026. Diese Datei dokumentiert den geprüften Stand im TESTBRANCH `presentation-recovery-2026-11-10`.
**Kein Livegang freigegeben. Die Produktivseite und der GitHub Branch `main` dürfen ohne ausdrückliche Zustimmung nicht verändert werden.**

## Bereits im Test vorbereitet

- 11 veröffentlichungsfähige Mitgliederprofile in `members-data.json`, mit Logos, Fotos, Beschreibungen und Kontaktdaten. Ihre Darstellung wurde von der Redaktion im Test visuell geprüft.
- Sablier, Montblanc und der separat angelegte Testevent sind auf der Testseite zugänglich. Eventnavigation «Vorheriges Event», «Alle Events», «Nächstes Event» wurde von der Redaktion auf dem Smartphone geprüft.
- Im Eventeditor können echte Evententwürfe privat in Cloudflare KV gespeichert werden; genehmigte Bilder können auf dem öffentlichen GitHub Testbranch gespeichert werden.
- Eine gemeinsame Funktion «Nach oben» ist auf den öffentlich sichtbaren Seiten ergänzt. Bei Sablier und der Startseite bestehen ältere eigene Steuerelemente.
- Der Datenschutzkontakt in der Testseite ist auf `info@baukarussell.ch` vereinheitlicht. Die formelle Angemessenheit der Datenschutzerklärung wurde noch nicht juristisch geprüft.
- Bei Sablier wurden drei Platzhalter «Kontakt folgt» entfernt; die noch fehlenden Fotos können später ergänzt werden.

## Für den Livegang zwingend offen

1. **Produktionszweig und Versionssicherung:** den aktuellen `main` Commit und eine exportierte Kopie aller benötigten Dateien als Wiederherstellungspunkt dokumentieren. Niemals ohne explizite Freigabe den gesamten Testbranch in `main` übernehmen.
2. **Test Event ausschliessen:** `baukarussell-test-event-2027-01-15` und seine Testbilder dürfen nicht unbeabsichtigt als echter Anlass veröffentlicht werden. Testevent in `events-data.json`, `events/*.md` und öffentlichen Eventlinks bei der Liveübernahme gesondert behandeln. Verbleib im TEST ist erwünscht.
3. **Eventnavigation für Produktion:** die Links in `events/sablier.html`, `events/montblanc.html` und `events/detail.html` zeigen im TEST teilweise auf das Testevent. Vor dem Livegang müssen sie auf echte öffentliche Events umgestellt werden.
4. **Produktive Adminfunktion separat einrichten:** In `src/admin/bk-admin-auth.js` ist `BK_BRANCH = 'presentation-recovery-2026-11-10'` fest codiert. Eventveröffentlichung, Eventfotoupload und Mitgliederveröffentlichung verwenden diesen Wert. Ohne abgesicherte Produktionseinrichtung würden Adminänderungen weiterhin den TESTBRANCH betreffen. Vor Livefreigabe braucht es eine sichere Produktionskonfiguration mit streng geprüften Schreibrechten und ausdrücklicher Veröffentlichungsfreigabe.
5. **Cloudflare Umgebung separat konfigurieren:** Produktion und Test benötigen getrennte gebundene KV Ressourcen und OAuth Secrets. Die derzeitige `BK_ADMIN_DRAFTS` Testbindung darf nicht versehentlich als Produktionsdatenspeicher benutzt werden. GitHub OAuth Callback URLs und Berechtigungen müssen zum jeweiligen Host passen.
6. **Alte Website und Domain:** den aktuellen Produktionshost, die Domain und DNS Verbindung sowie den Zustand der zuvor kompromittierten Website prüfen. Alte Zugänge und Credentials vor Umstellung absichern; der Domainwechsel benötigt ausdrückliche Freigabe.
7. **Datenschutz und Impressum:** die tatsächliche Vereinsbezeichnung, Adresse, verantwortliche Kontaktperson, Handelsregister/MWST Angaben sowie eingesetzte Dienste (Cloudflare, GitHub, Google Fonts und allfällige Analytics) bestätigen und die Texte entsprechend prüfen. Kein ungeprüfter Rechtstext automatisch abändern.
8. **Inhaltsprüfung:** Montblanc Datum im statischen Event ist 22.10.2026; bei früherer Terminplanung wurde auch der 23.10.2026 genannt. Redaktionsseitig festlegen, welches Ereignisdatum korrekt ist.
9. **Bildrechte und Backups:** Einwilligungen für öffentlich sichtbare Event und Mitgliederfotos prüfen. Unabhängige Kopie von Medien, `members-data.json` und erforderlichen Veröffentlichungsdaten anlegen; private KV Entwürfe nicht ins öffentliche Repository sichern.
10. **Smoke Test vor und nach dem Umschalten:** Desktop und iPhone prüfen: Start, 11 Mitgliederdetails, Events inklusive Vor/Zurück, Galerien und Download, Projekte, Impressum, Datenschutz, Kontaktlinks, Mobilmenü, Nach oben, 404 und Fehlerverhalten. Danach einen neuen *privaten* Evententwurf speichern und bei gesicherter Produktionsberechtigung einen echten publizierbaren Inhalt kontrolliert freigeben.

## Bereits bekannte Grenzen

- Testseite kann vom aktuellen Chat aus nicht direkt als Browser Nutzer bedient oder auf Cloudflare Deploymentstatus geprüft werden. GitHub Commit ≠ bestätigter Cloudflare Deployment.
- Derzeit besteht **keine** dauerhafte, nachgewiesene eigenständige Sicherung für Bilddateien und den privaten KV Bestand.
- Für eine neue Galerie mit ca. 100 Bildern je Event ist GitHub nur eine Übergangslösung. R2 ist optional für später und ohne Vereinsfreigabe nicht aktivieren.
- Fehlende Fotos des Sablier Events können nach dem Launch ergänzt werden; dies ist kein technischer Blocker.

## Freigabeprozess

- **Phase A:** Redaktionsabnahme und technische Prüfung des TEST (ohne `main` zu ändern).
- **Phase B:** sicherer, von Test getrennter Produktionsaufbau und private Tests der Adminfunktionen.
- **Phase C:** explizite Entscheidung über den Livegang, Sicherung des bisherigen Standes, kontrolliertes Deployment, Domainprüfung und unmittelbar anschliessende Nachkontrolle.
