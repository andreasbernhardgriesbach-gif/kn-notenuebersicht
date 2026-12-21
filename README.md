# KN-Notenübersicht

Freiwilliges Hilfsmittel für Lehrpersonen der BFSU Uster (Berufskunde Automatiker/in EFZ, Futuremem). Autor: Andreas Griesbach (GriA). Entwickelt mit KI-Unterstützung (Claude), fachlich entworfen und getestet von der Lehrperson. Ohne Gewähr.

Die Lehrperson holt die Punkte ihrer Kompetenznachweise (KN) aus dem eigenen Moodle-Übungskurs, ergänzt KN ohne Moodle (Papierprüfung, Vortrag), rechnet Noten und Teilnote und schreibt die Teilnote mit Feedback ins Zeugnisbuch (Reserve: CSV-Datei).

**Im Unterricht: Version 1.6 (16.12.2026).** In Arbeit: **2.0** (Branch `experiment-schreiben`, nur Simulationskurse 5534 und 5535). Siehe [CHANGELOG.md](CHANGELOG.md).

## Grundsätze

- Liest Moodle (Bewertungsexport, Gruppen, Kursseite).
- Ab 2.0 schreibt es auf Knopfdruck ins Zeugnisbuch, und nur dorthin: nur die gewählte Zielspalte mit ihrem Feedback und nur Lernende der gewählten Klasse. Der Ablauf ist Vergleichen (liest nur), Klassennamen eintippen, Schreiben über den Moodle-Import «Aus Tabellenkalkulation einfügen», Gegenkontrolle, Protokoll. Das Tool löscht nie eine Note und legt nie eine Spalte an. Es arbeitet mit der Anmeldung der Lehrperson, kann also nur, was sie auch von Hand darf.
- Eine einzige HTML-Datei ohne Fremdbibliotheken, kein Moodle-Plugin. Sie liegt als Datei im Moodle-Kurs und läuft unter derselben Adresse wie Moodle.
- Speichert nichts im Browser ausser dem Kürzel. Die Noten liegen in einer Notendatei (JSON) auf dem OneDrive der Lehrperson (nur Chrome/Edge).
- In diesem Repository liegen **keine Noten und keine echten Namen**, nur das Tool und erfundene Testdaten.

## Inhalt

| Pfad | Was |
| --- | --- |
| `KN-Notenuebersicht.html` | Das Tool, so wie es in Moodle liegt |
| `zeugnisbuch/Meine-Noten.html` | Ansicht «Meine Noten» für Lernende im Zeugnisbuch (liest nur den eigenen Nutzerbericht), im Look des Entwurfs vom 12.12.2026 |
| `CHANGELOG.md` | Änderungen pro Version (dieselben Release Notes stehen klein in der Kurzanleitung des Tools) |
| `docs/` | Prüfprotokolle |
| `test/unit/` | Automatische Tests mit nachgebautem Moodle (Node, jsdom), u. a. alle Sicherungen beim Schreiben |
| `test/moodle53/` | Simulation des ganzen Notenablaufs in einem Test-Moodle 5.3 mit Sollwerten |
| `.github/workflows/` | Automatische Prüfung bei jeder Änderung und Simulation in Moodle 5.3 |

## Prüfen nach einem Moodle-Update

1. Im Tool den Knopf **«Prüfen»** drücken (Kurs-ID des Übungskurses). Alles grün oder nur Hinweise: in Ordnung.
2. Für eine neue Moodle-Hauptversion zusätzlich die Simulation in `test/moodle53/` laufen lassen und mit den Sollwerten vergleichen.

## Automatische Prüfung (GitHub Actions)

Bei jeder Änderung prüft GitHub:
- gültiges HTML (html-validate, bekannte Stilregeln ausgenommen),
- Skript ohne Syntaxfehler,
- automatische Tests in `test/unit/` (Rechnen, Feedback, Umbenennen, Vergleichen, Schreiben mit allen Sicherungen),
- kein Mittelpunkt im Tool,
- Versionsnummer im Tool und im CHANGELOG stimmen überein.

Zusätzlich setzt der Ablauf **«Simulation Moodle 5.3»** ein frisches Moodle 5.3 auf und spielt den ganzen Notenablauf mit fünf erfundenen Lernenden durch (siehe `test/moodle53/`). Er läuft bei jeder Änderung am Tool, jeden Montag früh (so fallen Moodle-Updates innerhalb von 5.3 auf) und von Hand über «Actions › Simulation Moodle 5.3 › Run workflow». Weicht eine Note von den Sollwerten ab, wird der Lauf rot. Bildschirmfotos und CSV liegen beim Lauf zum Herunterladen.

## Noch zu ergänzen

- Grundfassung `KN-Notenuebersicht.html` (ohne BFSU-Design) und Bauschritt `bau_bfsu.py`: Laut Kopfzeile des Tools wird die Moodle-Datei daraus erzeugt. Version 1.6 wurde direkt in der gebauten Datei geändert.
