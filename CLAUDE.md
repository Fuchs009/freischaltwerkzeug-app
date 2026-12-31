# Freischaltwerkzeug – Arbeitsanweisung
Eigentümer hat keine Programmierkenntnisse: Deutsch, einfache Worte, ein Schritt nach dem anderen. Technik: `README.md`.

- Stand: Fassung 4 (31.12.2026), live unter https://freischaltung.fuchs-boule.de/ (GitHub Pages, Zweig `main`). Neu: Update-Fenster mit Fuchs, Impressum, Datenschutz, „Weiterleiten“.
- Zweck: Nur der Eigentümer erstellt damit Freischaltcodes für die Boule Arena. Spieler schickt Anforderungscode (`BA1-…`), Eigentümer schickt Freischaltcode (`BF1.…`) zurück.
- Dieses Repository ist ÖFFENTLICH. Niemals Schlüssel, Startdateien, Passwörter oder echte Codes einchecken.
- Der Eigentümer wählt beim Einrichten seine private Boule-Arena-Startdatei aus: Das Format von `"n"` und `"d"` darin nicht ändern. Passwort mindestens 4 Zeichen (sein ausdrücklicher Wunsch).
- `kern.js` nie ändern. Speicher `freischalten.tresor.v1` nie ohne Migration ändern, sonst muss er neu einrichten.
- Offen: Rückmeldung, ob der erste echte Spielercode aus dieser App funktioniert. Bis dahin behält er das alte Werkzeug (HTML-Datei) als Reserve.
- `fuchsfenster.js`, `fuchsfenster.css` und `fuchs.webp` sind in Rechne wie ein Fuchs, Mein Gehalt, hier und in der Boule Arena (`src/`) dieselben Dateien, das Impressum ist in allen fünf Fuchs-Apps wortgleich: Änderungen überall übernehmen.

## Ändern (nur nach Auftrag und Go des Eigentümers)
1. Ändern, `VERSION` in `sw.js` und `app.js` gleich erhöhen, oben in `neuigkeiten.js` eintragen (nach dem Gleichheitszeichen reines JSON, Aufbau nie ändern).
2. `NODE_PATH=$(npm root -g) node tests/update.browser.js <Ordner für Bilder> origin/main`, dazu im Repository `Boule-Arena` die Prüfung `tests/werkzeug-app.test.js` (Aufruf steht oben in der Datei).
3. Auf `main` pushen und die Dateien unter der Adresse mit dem Repository vergleichen. `CNAME` und `.nojekyll` nie löschen.
4. Stand hier und in `Boule-Arena/CLAUDE.md` anpassen.
5. Danach auch die Übersicht `Fuchs_Apps_Uebersicht.txt` (alle fünf Apps, ohne Schlüssel und PIN) erneuern und mitschicken: Versionen, Offenes, was zu tun ist. Alle Textdateien müssen auch nach einem Jahr ohne Vorwissen reichen (Wunsch des Eigentümers, 31.12.2026).
