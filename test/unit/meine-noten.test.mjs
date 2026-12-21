// Tests für zeugnisbuch/Meine-Noten.html (Ansicht der Lernenden). Liest einen nachgebauten
// Moodle-Nutzerbericht (Aufbau wie Moodle 4.5) und prüft Kennzahlen, Tabelle und Struktur.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const HTML = readFileSync(new URL("../../zeugnisbuch/Meine-Noten.html", import.meta.url), "utf8");

/** Nutzerbericht wie in Moodle 4.5; noten: { AUT: [note, feedback], … } */
function bericht(noten, gesamt) {
  const zeile = (k) => {
    const [n, fb] = noten[k] || [null, ""];
    return `<tr><th class="level3 item column-itemname">Manueller AspektHKB_A_${k}</th>
      <td class="column-weight">0 %</td><td class="column-grade">${n == null ? "-" : n.toFixed(2)}</td>
      <td class="column-feedback">${fb}</td></tr>`;
  };
  return `<html><body><h2 class="sr-only">Blöcke</h2><div class="page-header-headings">Zeugnisbuch Test</div>
    <h2>Muster Lea</h2><table class="user-grade"><thead><tr><th class="column-itemname">Bewertungsaspekt</th>
    <th class="column-feedback">Feedback</th></tr></thead><tbody>
    <tr><th class="level2 category column-itemname">HKB A</th></tr>
    ${["TGL", "AUT", "WZP"].map(zeile).join("")}
    <tr><th class="level2 column-itemname">GesamtergebnisHKB A gesamt</th><td class="column-weight">100 %</td>
    <td class="column-grade">${gesamt == null ? "-" : gesamt.toFixed(2)}</td></tr></tbody></table></body></html>`;
}

function seite() {
  const dom = new JSDOM(HTML.replace("<script>", "<script>window.__meineNotenTest=true;"), { runScripts: "dangerously" });
  return dom.window;
}
const lies = (w, html) => w.__meineNoten.berichtLesen(new w.DOMParser().parseFromString(html, "text/html"));

test("liest Name, Teilnoten, Feedback und HKB-Note", () => {
  const w = seite();
  const b = lies(w, bericht({ AUT: [4.95, "KN1 6.0; KN2 fehlt; Stand 21.12.2026 vorläufig"] }, 4.95));
  assert.equal(b.name, "Muster Lea");
  assert.equal(b.aspekte.length, 3);
  assert.equal(b.aspekte[1].note, 4.95);
  assert.equal(b.aspekte[0].note, null);
  assert.equal(b.gesamt.note, 4.95);
  assert.equal(b.fbSpalte, true);
});

test("Stand: jüngstes Datum, definitiv nur wenn alle vorhandenen definitiv", () => {
  const w = seite();
  const st = w.__meineNoten.stand([
    { note: 5, fb: "KN1 5.0; Stand 01.12.2026 definitiv" },
    { note: 4, fb: "KN1 4.0; Stand 15.12.2026 vorläufig" },
    { note: null, fb: "" },
  ]);
  assert.equal(st.datum, "15.12.2026");
  assert.equal(st.definitiv, false);
  assert.equal(w.__meineNoten.stand([{ note: 5, fb: "Stand 01.12.2026 definitiv" }]).definitiv, true);
});

test("Anzeige: «knapp» unter 4.25, offene Teilnoten grau, Gewichte", () => {
  const w = seite();
  w.__meineNoten.zeigen(lies(w, bericht({ AUT: [4.1, "Stand 21.12.2026 vorläufig"], TGL: [4.3, "Stand 21.12.2026 vorläufig"] }, 4.2)));
  const d = w.document;
  assert.match(d.querySelector("#zahlen").textContent, /4\.20HKB A, knapp/);
  assert.match(d.querySelector("#zahlen").textContent, /2 \/ 3/);
  assert.match(d.querySelector("tfoot").textContent, /aus 80 %/);
  assert.equal(d.querySelectorAll("tr.offen").length, 1);
  assert.match(d.querySelector("#titel").textContent, /Meine Noten: Muster Lea/);
});

test("Text aus Moodle wird nicht als HTML ausgeführt", () => {
  const w = seite();
  w.__meineNoten.zeigen(lies(w, bericht({ AUT: [5, "&lt;img src=x onerror=alert(1)&gt;"] }, 5)));
  assert.equal(w.document.querySelectorAll("#tabelle img").length, 0);
});

test("Struktur: eine H1, kein Mittelpunkt", () => {
  const d = new JSDOM(HTML).window.document;
  assert.equal(d.querySelectorAll("h1").length, 1);
  assert.ok(!HTML.includes("\u00b7"));
});
