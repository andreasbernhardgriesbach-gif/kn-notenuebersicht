# Prüfprotokoll KN-Notenübersicht v1.5 und v1.6 unter Moodle 5.3 (16.12.2026, GriA)

**Ergebnis: Die ganze Kette läuft unter Moodle 5.3 ohne Anpassung. Alle Noten stimmen mit den Sollwerten aus dem Drehbuch überein.**

## Umgebung

- Test-Moodle **5.3.2+ (Build 20261215)**, PHP 8.3, PostgreSQL 17, in der Cloud-Arbeitsumgebung (nicht moodle.bzu.ch), Sprache Englisch
- Tool: `KN-Notenuebersicht_v1.5.html` in beiden Fassungen, je unverändert, unter derselben Adresse wie Moodle: aus dem Übergabe-ZIP vom 14.12.2026 und die aktuelle Fassung aus Kurs 5074 (Stand 15.12.2026, Unterstrich-Klassen, Release Notes). Beide liefern dieselben Werte.
- Kurse nach Drehbuch «Simulation Notenablauf»: Übungskurs (id 2) und Zeugnisbuch (id 3) mit Kategorie HKB A (`HKB_A_TGL` 40, `HKB_A_AUT` 40, `HKB_A_WZP` 20, 1–6)
- 5 erfundene Lernende L1–L5 (@example.ch), Versuche nach Rollenkarten
- KN 2 bewusst **ohne** «Beschreibung im Kurs zeigen» (prüft die Korrektur aus v1.5)

## Ergebnis

| Rolle | KN 1 | KN 2 | KN 3 (×2) | KN 4 | Teilnote Tool | Zeugnisbuch `HKB_A_AUT` | Soll |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L1 Lea Beispiel | 6.0 | 6.0 | 6.0 | 5.6 | 5.92 | 5.92 | 5.92 |
| L2 Tim Muster | 4.8 | 4.8 | 5.0 | 4.8 | 4.88 | 4.88 | 4.88 |
| L3 Mia Probst | 2.3 | 2.3 | 3.3 | 3.5 | 2.94 | 2.94 | 2.94 |
| L4 Jan Versuch | 6.0 | fehlt | 4.3 | 5.2 | 4.95 | 4.95 | 4.95 |
| L5 Noah Fiktiv | 3.5 | 6.0 | 5.8 (Bonus +2) | 4.3 | 5.08 | 5.08 | 5.08 |

## Geprüft

1. Fragendatei `Fragen_Simulation_KN1_KN2_moodle.xml`: Import in die neue Fragensammlung von Moodle 5 ohne Fehler (9 Fragen, zwei Kategorien).
2. «Aus Moodle lesen»: beide Tests gefunden, «Note 6 ab 4» bei KN 2 aus der Beschreibung erkannt, obwohl sie nicht im Kurs angezeigt wird. Ohne Gruppen bietet das Tool «alle Teilnehmenden» an.
3. KN 3 und KN 4 von Hand: Knick 6 ab 20, 4 ab 12, Gewicht ×2, Bonus +2 mit Grund. Rechnung = Drehbuch (der Knick im Tool ist genau so gerechnet wie dort angenommen).
4. CSV: 5 Zeilen, Rückfrage wegen fehlendem KN bei Jan, Feedback mit «KN2 fehlt» und Bonusgrund.
5. CSV-Import ins Zeugnisbuch (Anleitung v11): `email` → E-Mail, `HKB_A_AUT` → `HKB_A_AUT`, `Feedback` → «Feedback for HKB_A_AUT». «Grade import success».
6. Sicht der Lernenden (L4, L5): Note und Feedback sichtbar.
7. Knopf «Prüfen» (Fassung 15.12.): Anmeldung, Notenexport (5 Personen, 3 Spalten), Punkte und Prozent, Kursseite, Gruppen, Browser, ein Tab: alles in Ordnung. Drei Hinweise, alle wegen der Testumgebung: Zielspalte nicht aus dem Kursnamen ableitbar (Testkurs heisst nicht «HKB A … | AUT»), Moodle-Sprache Englisch, keine Notendatei offen.
8. **v1.6** (16.12.2026): ganze Kette wiederholt, alle Noten und Teilnoten gleich wie oben. Feedback mit «;» als Trenner und ohne doppelte Leerzeichen, Import erfolgreich. Alte Klassennamen mit Mittelpunkt werden weiterhin in «TA26e_HS26» umbenannt. html-validate: 70 Meldungen wie in v1.5, keine neuen; im Tool kein Mittelpunkt mehr.

## Befunde

- **Kosmetisch:** Ein Mittelpunkt im Namen eines KN wurde im Feedback zu drei Leerzeichen («KN 3   Papierprüfung Ventile»); in v1.6 behoben. Moodle zeigt es mit einem Leerzeichen an. Seit v1.6 entfernt das Tool solche Zeichen und doppelte Leerzeichen.
- Benutzerbericht im Test mit Moodle-Grundeinstellung (Prozent, Gewichtung, Beitrag sichtbar). In 5525 ist das anders eingestellt; für den Test nicht relevant.

## Nicht geprüft

- Moodle 5.3 mit deutschem Sprachpaket (moodle.bzu.ch ist deutsch; v1.4 las deutsche Spaltenköpfe bereits korrekt)
- Gruppen im Übungskurs, Rolle «Lehrperson (o. Bewertungssetup)» im Zeugnisbuch
- Schreiben direkt ins Zeugnisbuch (gibt es erst als Konzept)
