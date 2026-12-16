# KN-Notenübersicht

Freiwilliges Hilfsmittel für Lehrpersonen der BFSU Uster (Berufskunde Automatiker/in EFZ, Futuremem). Autor: Andreas Griesbach (GriA). Entwickelt mit KI-Unterstützung (Claude), fachlich entworfen und getestet von der Lehrperson. Ohne Gewähr.

Die Lehrperson holt die Punkte ihrer Kompetenznachweise (KN) aus dem eigenen Moodle-Übungskurs, ergänzt KN ohne Moodle (Papierprüfung, Vortrag), rechnet Noten und Teilnote und erstellt eine CSV-Datei für den Import ins Zeugnisbuch.

**Aktuelle Version: 1.6 (16.12.2026)**, siehe [CHANGELOG.md](CHANGELOG.md).

## Grundsätze

- Liest Moodle nur (Bewertungsexport, Gruppen, Kursseite). Schreibt nie in Moodle.
- Eine einzige HTML-Datei ohne Fremdbibliotheken, kein Moodle-Plugin. Sie liegt als Datei im Moodle-Kurs und läuft unter derselben Adresse wie Moodle.
- Speichert nichts im Browser ausser dem Kürzel. Die Noten liegen in einer Notendatei (JSON) auf dem OneDrive der Lehrperson (nur Chrome/Edge).
- In diesem Repository liegen **keine Noten und keine echten Namen**, nur das Tool und erfundene Testdaten.

## Inhalt

| Pfad | Was |
| --- | --- |
| `KN-Notenuebersicht.html` | Das Tool, so wie es in Moodle liegt |
| `CHANGELOG.md` | Änderungen pro Version (dieselben Release Notes stehen klein in der Kurzanleitung des Tools) |
| `docs/` | Prüfprotokolle |
| `test/moodle53/` | Simulation des ganzen Notenablaufs in einem Test-Moodle 5.3 mit Sollwerten |
| `.github/workflows/` | Automatische Prüfung bei jeder Änderung und Simulation in Moodle 5.3 |

## Prüfen nach einem Moodle-Update

1. Im Tool den Knopf **«Prüfen»** drücken (Kurs-ID des Übungskurses). Alles grün oder nur Hinweise: in Ordnung.
2. Für eine neue Moodle-Hauptversion zusätzlich die Simulation in `test/moodle53/` laufen lassen und mit den Sollwerten vergleichen.

## Automatische Prüfung (GitHub Actions)

Bei jeder Änderung prüft GitHub:
- gültiges HTML (html-validate, bekannte Stilregeln ausgenommen),
- Skript ohne Syntaxfehler,
- kein Mittelpunkt im Tool,
- Versionsnummer im Tool und im CHANGELOG stimmen überein.

Zusätzlich setzt der Ablauf **«Simulation Moodle 5.3»** ein frisches Moodle 5.3 auf und spielt den ganzen Notenablauf mit fünf erfundenen Lernenden durch (siehe `test/moodle53/`). Er läuft bei jeder Änderung am Tool, jeden Montag früh (so fallen Moodle-Updates innerhalb von 5.3 auf) und von Hand über «Actions › Simulation Moodle 5.3 › Run workflow». Weicht eine Note von den Sollwerten ab, wird der Lauf rot. Bildschirmfotos und CSV liegen beim Lauf zum Herunterladen.

## Noch zu ergänzen

- Grundfassung `KN-Notenuebersicht.html` (ohne BFSU-Design) und Bauschritt `bau_bfsu.py`: Laut Kopfzeile des Tools wird die Moodle-Datei daraus erzeugt. Version 1.6 wurde direkt in der gebauten Datei geändert.
- Die automatischen Tests (Node + jsdom, 20 Tests), damit GitHub sie bei jeder Änderung laufen lässt.
