# Freischaltwerkzeug

Installierbare Web-App (PWA) unter https://freischaltung.fuchs-boule.de/

**Enthält keinen geheimen Schlüssel.** Der Eigentümer wählt seine private Datei einmal auf dem eigenen Gerät aus;
sie wird dort mit seinem Passwort verschlüsselt gespeichert und nie gesendet.

- `kern.js`: Codeformat der Boule Arena, nicht ändern.
- `apps.js`: weitere Apps mit eigenem Schlüssel, Kürzel und eigener Kennung (Format der App-Datei steht oben in der Datei).
- Bei jeder Änderung `VERSION` in `sw.js` und `app.js` gleich erhöhen und oben in `neuigkeiten.js` eintragen, sonst kommt sie auf installierten Geräten nicht an.
- `fuchsfenster.js`/`.css`: Update-Fenster und „Weiterleiten“, dieselbe Datei wie in den anderen Fuchs-Apps. Impressum und Datenschutz stehen in `index.html`; das Impressum ist in allen Apps gleich.
- `CNAME` und `.nojekyll` nie löschen. Niemals private Dateien, Schlüssel oder Passwörter hochladen.
