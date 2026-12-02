# Baukarussell Admin, technischer Teststand

**Repository:** `Baukarussell/baukarussell-webseite` (öffentlich)  
**Testbranch:** `presentation-recovery-2026-11-10`  
**Testseite:** `https://baukarussell-cms-test.pages.dev/admin-konzept/`

## Bereits verbunden

- GitHub OAuth über `/admin-api/login` mit Leseberechtigung und Bestätigung der Repository Schreibberechtigung.
- Der Status ist auf der Seite Übersicht sichtbar.
- `/admin-api/events` liest reale Eventdateien aus dem Testbranch und zeigt sie getrennt von Demoevents an.
- Die Ansicht **Im Editor öffnen** kopiert eine Eventdatei in einen **isolierten Bearbeitungsentwurf**. GitHub Quelldateien werden dadurch nicht verändert.
- Der Knopf **Entwurf speichern** für reale GitHub Events verwendet `PUT /admin-api/draft?slug=...` und ist durch Session, Benutzerrechte und CSRF abgesichert.

## Cloudflare KV: Einrichtung und Prüfung abgeschlossen

- `baukarussell_admin_drafts_test` wurde im Cloudflare Konto erstellt und für die Testseite als `BK_ADMIN_DRAFTS` gebunden.
- Die Testseite wurde am 13. November 2026 neu bereitgestellt.
- Der Vorstandstest am 13. November zeigte: **Entwurf speichern** meldete Erfolg und die gespeicherten Textdaten wurden in einem privaten Browserfenster wieder geladen.
- Die Live Webseite hat weiterhin keine entsprechende Freigabe erhalten.

Die KV Bindung bleibt **nur im Testprojekt**. Eine spätere Livefreigabe erfolgt separat.

## Sicherheitsgrenzen

- **Nie Entwürfe oder Gästedaten ins öffentliche GitHub Repository schreiben.**
- Die neue Draft API schreibt **ausschliesslich in das gebundene KV**, niemals auf GitHub.
- Der Editor hat keine echte Veröffentlichungsfunktion.
- Die Dateien dürfen keine privaten Anmeldelisten oder personenbezogenen Gästedaten enthalten.
- Neu im Browser hochgeladene Foto Dateien sind **nicht dauerhaft gespeichert**. Es werden nur bestehende, sichere Bildpfade in Textentwürfen akzeptiert.
- Falls die KV Bindung später fehlt oder nicht erreichbar ist, zeigt **Entwurf speichern** eine Fehlermeldung. Ein lokaler Zwischenstand ersetzt keine dauerhafte Speicherung.
- KV ist *eventually consistent* und begrenzt die Schreibfrequenz pro Schlüssel. Aktuell wird deshalb nur manuell gespeichert; automatische Speicherung und Mehrbenutzerkonflikte benötigen später eine zusätzliche Lösung.
- Der GitHub Dateistand wird im Entwurf mittels SHA mitgeführt; spätere Veröffentlichung muss den SHA vor einem Schreibvorgang auf Konflikte prüfen.

**Nie Geheimnisse, Tokens oder KV Namespace IDs in GitHub hinterlegen.**

## Editor: Rückgängig / Wiederholen

Das Admin Konzept bietet für **Events, Mitglieder, Projekte, Startseite und Unterseiten sowie Eventanmeldungen** die Buttons **Rückgängig** und **Wiederholen** direkt in der Editorkopfzeile und neben den Textfeldern. Tastenkürzel: Ctrl + Z und Ctrl + Y (auch Ctrl + Shift + Z). Der Verlauf wird pro Event, Mitglied, Projekt, Seite bzw. Einladung getrennt und nur im laufenden Browserfenster verwaltet.

- Betroffen sind Texte und Formulareingaben. **Nicht** Teil des Undo Verlaufs: Datei und Fotouploads, Bildreihenfolge, das Löschen ganzer Einträge.
- Das Undo Werkzeug aktualisiert via `input` und `change` die vorhandene lokale Vorschau, speichert jedoch selbst **nichts dauerhaft**.
- `Lokal merken` wurde für die Demo Eingabemasken ausgeblendet, da diese bereits automatisch in der Browsersitzung vorgemerkt werden.
- **Entwurf speichern** bleibt ausschliesslich für echte GitHub Eventdaten sichtbar und benötigt die private Cloudflare KV Bindung. Die Funktion **Veröffentlichen** ist weiterhin nur eine Designvorschau.
- Der Undo Verlauf geht beim vollständigen Neuladen des Tabs verloren. Die bestehenden Textentwürfe können dagegen aus Session Storage zurückkommen.

## Fotoarchiv und R2, Stand November 2026

- Der Vorstand hat ein vorsorgliches Betriebsbudget für die Webseite bewilligt.
- Cloudflare R2 ist **noch nicht aktiviert**; es wird zunächst eine Zahlungsmöglichkeit des Vereins geklärt.
- Bestehende und öffentlich erreichbare Bildpfade können in privaten Evententwürfen gespeichert werden. Neue, über die Upload Felder ausgewählte Fotodateien bleiben **nur in der Browser Vorschau** und sind nicht dauerhaft gespeichert.
- Das Test Admin zeigt nun die Anzahl Galeriefotos und bietet zusätzlich zu Drag & Drop kleine Pfeile zum Ändern der Reihenfolge.
- Diese Änderungen erfolgen nur auf dem Testbranch `presentation-recovery-2026-11-10`. Eine Veröffentlichung auf `main` und die Einrichtung einer R2 Anbindung stehen noch aus.


## Mitgliederdaten an die Website anbinden (Stand 20.11.2026)

- Im Test Admin werden die fertig eingegebenen Mitgliederdaten zuerst mit **Alle Mitglieder als Entwurf speichern** privat gesichert. Das verändert die öffentliche Webseite nicht.
- Neu gibt es ausschliesslich in der Mitgliederliste die Aktion **Mitglieder auf Testwebsite übernehmen**. Nach deutlicher Bestätigung sichert sie den aktuellen Stand in Cloudflare KV und schreibt ausschliesslich die zur Veröffentlichung markierten Mitglieder in die Datei `members-data.json` auf dem **Testbranch**.
- Diese ausdrücklich freigegebene Datei enthält die öffentlichen Mitgliederprofile mit den gewünschten Kontaktinformationen. Es werden keine Login Informationen, Session Tokens, Gästelisten, Projekte oder andere Admin Daten publiziert.
- Die Startseite nutzt `/js/public-members.js`, um die Mitgliedslogos und Links aus dem genehmigten Snapshot auf `/mitglieder/profil.html?member=...` zu erzeugen. Ohne Snapshot bleiben die alten Logo Karten als Rückfalllösung erhalten.
- Die öffentliche Profilvorlage `/mitglieder/profil.html` liest **nur** `/members-data.json` und greift **niemals** auf die private Cloudflare KV API zu.
- Das Ganze wird bewusst erst auf dem Testbranch geprüft. Eine spätere Livefreigabe erfordert die Übernahme des getesteten Branches bzw. der geprüften öffentlichen Inhalte nach `main` und einen erfolgreichen Cloudflare Produktionsdeploy.
- Nach jeder Aktualisierung der Mitglieder erfolgt der gleiche explizite Testübernahme Schritt; `Entwurf speichern` allein veröffentlicht weiterhin nichts.
- **Launch Sperre:** Solange `members-data.json` nicht erstellt und die Mitgliederdetailseiten nicht visuell geprüft wurden, `main` NICHT aktualisieren. Test und Produktion verwenden unterschiedliche Cloudflare KV Konfigurationen.

## Vor Livefreigabe überprüfen

1. Alle Mitglieder korrekt und als öffentliche Profile markiert; Anzahl der sichtbaren Karten stimmt.
2. Foto, Logo, Firmenname, Beschreibung inklusive Formatierungen, Adresse, E-Mail, Telefon, externe Webseite und Social Links pro Profil im Test kontrolliert.
3. Navigation zur Startseite und zu den Mitgliedern; Smartphone und Desktop.
4. Events, bestehende Bildgalerien, Impressum, Datenschutz und Kontaktlinks unabhängig von der Mitgliederumstellung testen.
5. GitHub Branch und Cloudflare Produktionsbereitstellung verifizieren; nach Veröffentlichung erneut kontrollieren.
6. Bei Problemen den vorherigen `main` Commit als Rollback Referenz sichern und den erfolgreichen Zustand wiederherstellen.

## Planung ab 2. Dezember 2026: R2, Fotogalerien und Zukunftsfunktionen

**Vorstandsinformation ist vorbereitet, aber ausdrücklich noch NICHT versendet.**
Die Entscheidung über R2 wird mit dem Vorstand zu einem späteren Zeitpunkt besprochen. Ohne diese Entscheidung sind keine kostenpflichtigen Dienste zu aktivieren, keine Vereinskarte zu hinterlegen und keine Produktionseinstellungen zu verändern.

- Die Vereinswebseite (Mitglieder, Events, Projekte) kann im bestehenden kostenlosen Cloudflare Pages Rahmen betrieben werden. Der GitHub Repository `Baukarussell/baukarussell-webseite` ist öffentlich; für den aktuellen Betrieb wird kein GitHub Bezahlplan benötigt.
- Der Verein rechnet mit ca. vier Events pro Jahr und rund 100 Fotos pro Event. Gäste sollen ihre ausgewählten Fotos in Originalqualität herunterladen können. Darum R2 **langfristig empfohlen, aber keine technische Pflicht für den Livegang**.
- R2 Standard hat aktuell 10 GB freie monatliche Speichermenge sowie separate freie Vorgangskontingente; darüber gelten Nutzungsgebühren. Preise und Zahlungswege vor einer Vereinsentscheidung erneut auf den offiziellen Cloudflare Seiten prüfen: https://developers.cloudflare.com/r2/pricing/ und https://developers.cloudflare.com/billing/ .
- Die ZKB Visa Debit Karte des Vereins kommt als Zahlungsmittel grundsätzlich infrage, sofern für Onlinezahlungen freigeschaltet. Nicht ohne Zustimmung hinterlegen.
- GitHub ist der Code Speicher, R2 wäre langfristig der separate Bildspeicher. Bereits gespeicherte Mitgliedsfotos sind auf dem GitHub Testbranch dauerhaft vorhanden. Neu in der Eventeditor Vorschau gewählte Dateien bleiben aktuell nur im Browser und gehen ohne eine neue Upload Funktion verloren. Die Event Galerie braucht vor dem produktiven Upload neuer Bilder eine echte dauerhafte Speicheranbindung (z. B. GitHub als Übergang oder R2).
- Eine Kontaktfunktion und eine eventuelle eigene Anmeldeplattform mit Einladungen, Teilnehmenden, Zu- und Absagen (Let's Meet ähnliche Lösung) sind eigenständige spätere Funktionen. R2 ersetzt dafür keine Datenbank oder Zugangskontrolle. Keine Gästelisten im öffentlichen Repository speichern.
- Neben der eigentlichen Veröffentlichung muss es ein unabhängiges Backup für Medien und relevante Administrationsdaten geben; R2 allein ist kein Backup.
- Vor dem Livegang: Mitgliederprofile, Links, Mobilansicht, Events, Rechtsseiten, Privatheit der Entwürfe und Cloudflare Produktionsbereitstellung prüfen. Der Livebranch `main` bleibt unverändert, bis ausdrücklich freigegeben.

## Mobilnavigation und Website Kontrolle, 2. Dezember 2026

- Auf der Testbranch Website war bei Bildschirmbreiten unter 900 px die Hauptnavigation vollständig versteckt. Ein barrierearm bedienbarer Menüknopf wurde auf `index.html`, `events.html`, `projekte.html`, `impressum.html` und `datenschutz.html` nachgerüstet. Gemeinsame Dateien: `css/mobile-nav.css`, `js/mobile-nav.js`.
- Der Menüknopf öffnet und schliesst das Menü; das Menü schliesst mit Escape, durch Klick auf einen Menülink, durch Klick ausserhalb und beim Wechsel zum Desktopformat. Tastatur und Zustandsattribute wurden im simulierten DOM geprüft (6/6 bestanden).
- `mitglieder/profil.html` wurde für sehr schmale Telefone nachgebessert: Lange Namen und Kontaktinformationen können umbrechen; Kontakte und Abstände passen sich dem Bildschirm an.
- Alle fünf Seiten binden den neuen Menücode ein; 11 Mitglieder mit Logo, Foto, gültig formatierten E-Mail- und Websitefeldern sind im öffentlichen TEST Snapshot vorhanden (21 statische Integrationskontrollen bestanden).
- **Noch nicht geprüft:** echte Mobilansicht im Browser, Interaktion auf Android/iPhone, externe Linkziele, reale Cloudflare Bereitstellung (hier kein Browserzugriff), alle Eventseiten und rechtliche Inhalte. `main` wurde NICHT verändert.

## Eventeditor: private Entwürfe, originale Fotodateien und Testveröffentlichung, 2. Dezember 2026

- **Livebranch bleibt unverändert.** Funktionen wurden auf `presentation-recovery-2026-11-10` vorbereitet. Keine Vereinszahlung und keine R2 Aktivierung.
- `functions/admin-api/event-photo.js` speichert nach bewusster Bestätigung eines GitHub berechtigten Admins echte JPG, PNG oder WebP Dateien **unverändert** in `/events/uploads/` auf dem öffentlichen GitHub Testbranch. Einzelbild maximal 15 MB, in der Admin Oberfläche maximal 20 Bilder pro Auswahl. Fotos sind nach dem erfolgreichen Upload bereits öffentlich über den Testbranch erreichbar; Foto Einwilligungen prüfen. Danach den privaten Evententwurf sichern.
- **Neue Events:** Name und Datum eingeben, `Entwurf speichern` wählen. Das vergibt einen stabilen slug und speichert privat in Cloudflare KV. Die Dateiuploads können danach erfolgen. Gespeicherte private Entwürfe erscheinen bei den echten Events in der Admin Eventübersicht, nur für den eingeloggten Editor.
- `functions/admin-api/event-drafts.js` listet nur Entwürfe des authentifizierten Bearbeiters. `functions/admin-api/draft.js` bleibt zuständig für das private Speichern.
- **Veröffentlichen (Test):** Der Admin speichert den aktuellen Entwurf und bestätigt ausdrücklich die separate Freigabe. `functions/admin-api/publish-event.js` liest ausschliesslich den gespeicherten KV Entwurf, prüft dessen genaue `savedAt` Revision, erzwingt ein Titelbild und verhindert Überschreiben von GitHub Dateien bei SHA Konflikten oder unbekannten Metadaten. Es schreibt ausschliesslich `events/<slug>.md` im Testbranch und aktualisiert `events-data.json` als öffentliche Eventliste. So muss die Cloudflare Buildkonfiguration nicht zum Erstellen der JSON Datei eingerichtet sein.
- `events-data.json` wurde erstmalig aus dem bestehenden Montblanc Markdown erzeugt und enthält dessen 64 bereits bestehende Galeriefotos. Die bestehende statische Sablier Seite bleibt unberührt.
- Der Markdown Publikationscode und `scripts/build-site.mjs` erhalten genehmigte Eventpartner. `events/detail.html` zeigt Partner mit einer Dankesüberschrift und eine zweispaltige mobile Galerie.
- Testlauf mit simulierten GitHub Antworten: neue Eventdatei + Eventindex erfolgreich; veralteter KV Entwurf blockiert (409) ohne GitHub Änderungen. 11 JavaScript und JSON Syntax sowie Strukturprüfungen erfolgreich.
- **Noch nicht als realen End-to-End Test durchgeführt:** Cloudflare Deployment und OAuth im Browser, echte Dateiuploads aus der Admin Oberfläche, Sichtbarkeit der gespeicherten Testevents auf Mobilgeräten und das konfliktfreie Aktualisieren eines bestehenden Events. Vor einer Livefreigabe im Browser prüfen.
- **Wichtig für die spätere Produktion:** Alle Endpunkte sind ausdrücklich auf den TEST Branch festgelegt. Vor dem dauerhaften Livebetrieb der redaktionellen Verwaltung ist eine separate sichere Produktionsanbindung mit Rollen, CSRF, Veröffentlichung und unabhängigem Backup nötig. Nicht einfach OAuth oder öffentliche KV Entwürfe in Produktion übernehmen.
