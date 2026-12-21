# Simulation Notenablauf in einem Test-Moodle

Spielt die ganze Kette durch: Moodle-Test im Übungskurs, KN-Notenübersicht, Vergleichen und Schreiben ins Zeugnisbuch durch das Tool, Sicht der Lernenden. Alle Personen sind erfunden (@example.ch).

## Ablauf

1. Test-Moodle installieren (geprüft mit 5.3.2+, PHP 8.3, PostgreSQL 17) und `KN-Notenuebersicht.html` nach `public/kn/` legen.
2. `MOODLE_DIR=/pfad/zu/moodle php setup_sim.php Fragen_Simulation_KN1_KN2_moodle.xml` legt Lernende, Kurse und Tests an.
3. `MOODLE_DIR=/pfad/zu/moodle php setup_sim2.php` erzeugt die Versuche nach Rollenkarten und die Kategorie HKB A im Zeugnisbuch.
4. `python3 tool_durchlauf.py` (Playwright, Chrome): Tool lesen, KN 3 und KN 4 von Hand, Reserve-CSV, «Ins Zeugnisbuch»: Vergleichen, Klassennamen eintippen, Schreiben, nochmals Vergleichen, Knopf «Prüfen».
5. `python3 sicht_lernende.py`: Bewerterbericht im Zeugnisbuch, Sicht von L4 und L5.

## Sollwerte

| Rolle | KN 1 | KN 2 | KN 3 (×2) | KN 4 | Teilnote |
| --- | --- | --- | --- | --- | --- |
| L1 | 6.0 | 6.0 | 6.0 | 5.6 | 5.92 |
| L2 | 4.8 | 4.8 | 5.0 | 4.8 | 4.88 |
| L3 | 2.3 | 2.3 | 3.3 | 3.5 | 2.94 |
| L4 | 6.0 | fehlt | 4.3 | 5.2 | 4.95 |
| L5 | 3.5 | 6.0 | 5.8 (Bonus +2) | 4.3 | 5.08 |
