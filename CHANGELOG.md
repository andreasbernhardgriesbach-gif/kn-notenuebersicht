# Änderungen

## 2.0 (21.12.2026, Simulation)

- Neu «Ins Zeugnisbuch» (ersetzt «CSV fürs Zeugnisbuch»): 1. Vergleichen liest Note und Feedback der Zielspalte im Zeugnisbuch und zeigt pro Person «bleibt gleich», «wird geändert», «wird neu eingetragen» oder «nicht im Zeugnisbuch». 2. Nach Eintippen des Klassennamens schreibt das Tool Teilnote und Feedback über den Moodle-Import «Aus Tabellenkalkulation einfügen». 3. Danach liest es nochmals und kontrolliert jede Zeile; jede Person kommt ins Protokoll.
- Sicherungen: nur die gewählte Zielspalte und ihr Feedback, nie «Neuer Bewertungsaspekt», nur Lernende der Klasse, die im Zeugnisbuch eingeschrieben sind, nie eine Note löschen; Abbruch, wenn sich seit dem Vergleich etwas geändert hat; klare Meldung bei gewechselter Rolle oder fehlendem Recht.
- Die CSV gibt es weiterhin als Reserve («Nur CSV herunterladen»). Die Hinweise zum Import von Hand sind entfernt.
- Fehler behoben: Beim Umbenennen eines KN fiel sein Gewicht auf ×1 zurück.
- Neu automatische Tests in `test/unit/` (25 Tests: nachgebautes Moodle für Vergleichen und Schreiben, Struktur der Seite, Ansicht «Meine Noten»).
- Leere Felder «Zielspalte» und «Kurs-ID» zeigen «z. B. …», damit sie nicht ausgefüllt wirken.
- Knopf «Schreiben» wird nach dem Schreiben weiss mit grünem Rand und heisst «✓ Geschrieben»; während des Schreibens «Schreibe …».
- Kurzanleitung: Release Notes einheitlich «Neu in 1.5 / 1.6 / 2.0», Knopf heisst «Prüfen» (nicht «Verbindung prüfen»).
- Überschriften der Dialoge eine Stufe höher (H2, Abschnitte H3), damit keine Stufe übersprungen wird. Die Simulation Moodle 5.3 schreibt jetzt über das Tool ins Zeugnisbuch.
- Neu `zeugnisbuch/Meine-Noten.html`: Ansicht für Lernende im Zeugnisbuch mit HKB-Note, Teilnoten, Gewichtung, Feedback und Stand; Lehrpersonen wählen eine Person zur Kontrolle. Liest nur.
- Vorerst nur in den Simulationskursen 5534 und 5535 (Branch `experiment-schreiben`). Im Unterricht bleibt 1.6.

## 1.6 (16.12.2026)

- Kein Mittelpunkt mehr in Anzeige, Feedback und Code. Trenner im Feedback neu «;», z. B. «KN1 6.0; KN2 fehlt; Stand 16.12.2026 vorläufig».
- KN-Namen im Feedback ohne doppelte Leerzeichen.
- Alte Klassennamen mit Mittelpunkt werden weiterhin erkannt und in «Klasse_HS26» umbenannt.
- Unter Moodle 5.3 geprüft (siehe `docs/Pruefprotokoll_Moodle53_2026-12-16.md`).

## 1.5 (14.12.2026, Fassung 15.12.2026)

- «Punkte für 6» wird auch erkannt, wenn die Testbeschreibung nicht im Kurs angezeigt wird.
- Feedback nennt fehlende KN (z. B. «KN2 fehlt») und den Bonusgrund.
- Fassung 15.12.: Klassennamen mit Unterstrich («TA26e_HS26»), alte Namen werden beim Öffnen umbenannt und protokolliert; Release Notes in der Kurzanleitung.

## 1.4 (13.12.2026)

- Erste Fassung im Kurs 5074, mit Video- und PDF-Anleitung.
