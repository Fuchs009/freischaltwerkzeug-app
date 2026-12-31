# Freischaltwerkzeug

Installierbare Web-App (PWA) unter https://freischaltung.fuchs-boule.de/

**Enthält keinen geheimen Schlüssel.** Der Eigentümer wählt seine private Datei einmal auf dem eigenen Gerät aus;
sie wird dort mit seinem Passwort verschlüsselt gespeichert und nie gesendet.

- `kern.js`: Codeformat der Boule Arena, nicht ändern.
- `apps.js`: weitere Apps mit eigenem Schlüssel, Kürzel und eigener Kennung (Format der App-Datei steht oben in der Datei).
- `sw.js`: bei jeder Änderung `VERSION` erhöhen, sonst kommt sie auf installierten Geräten nicht an.
- `CNAME` und `.nojekyll` nie löschen. Niemals private Dateien, Schlüssel oder Passwörter hochladen.
