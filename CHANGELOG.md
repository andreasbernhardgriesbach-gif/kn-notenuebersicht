# Änderungen

## 1.7 (21.12.2026, Experiment)

- Trockenlauf im Dialog «CSV fürs Zeugnisbuch»: liest im Zeugnisbuch Note und Feedback der Zielspalte und zeigt pro Person «bleibt gleich», «wird geändert», «wird neu eingetragen» oder «nicht im Zeugnisbuch». Schreibt nichts.
- Fehler behoben: Beim Umbenennen eines KN fiel sein Gewicht auf ×1 zurück.
- Nur für die Simulationskurse 5534 und 5535 gedacht. v1.6 bleibt die Fassung für den Unterricht.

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
