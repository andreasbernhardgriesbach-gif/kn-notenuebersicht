// Struktur der Seite: genau eine H1, keine übersprungene Überschriftenstufe
// (Seite und jeder Dialog in Dokumentreihenfolge), kein Mittelpunkt, eindeutige IDs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const HTML = readFileSync(new URL("../../KN-Notenuebersicht.html", import.meta.url), "utf8");
const doc = new JSDOM(HTML).window.document;

test("genau eine H1", () => {
  assert.equal(doc.querySelectorAll("h1").length, 1);
});

test("keine übersprungene Überschriftenstufe (Dialoge beginnen unter der H1)", () => {
  let letzte = 0,
    ort = null;
  for (const e of doc.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    const n = Number(e.tagName[1]),
      hier = e.closest("dialog") ? e.closest("dialog").id : "Seite";
    if (hier !== ort) {
      ort = hier;
      if (hier !== "Seite") letzte = 1;
    }
    assert.ok(n <= letzte + 1, `Sprung H${letzte} → H${n} bei «${e.textContent.trim()}» (${hier})`);
    letzte = n;
  }
});

test("IDs eindeutig", () => {
  const ids = [...doc.querySelectorAll("[id]")].map((e) => e.id);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), []);
});

test("kein Mittelpunkt im Tool", () => {
  assert.ok(!HTML.includes("\u00b7"));
});

test("Kurzanleitung: Release Notes einheitlich «Neu in X.Y» und die aktuelle Version ist dabei", () => {
  const version = /var KN_VERSION = "([\d.]+)"/.exec(HTML)[1];
  const kurz = doc.querySelector("details").textContent;
  assert.ok(!/Neu in v\d/.test(kurz), "ohne «v» vor der Nummer");
  assert.match(kurz, new RegExp("Neu in " + version.replace(".", "\\.") + " "));
  assert.match(doc.querySelector("#ver").textContent, new RegExp("Version " + version.replace(".", "\\.") + ","));
  assert.match(doc.title, new RegExp(version.replace(".", "\\.")));
});

test("Kurzanleitung nennt nur Knöpfe, die es gibt", () => {
  const knoepfe = [...doc.querySelectorAll("button")].map((b) => b.textContent.replace(/\s+/g, " ").trim());
  for (const b of doc.querySelector("details").querySelectorAll("b")) {
    const t = b.textContent.trim();
    if (/^(Prüfen|Ins Zeugnisbuch|Aus Moodle lesen|\+ KN|Excel|Zwischenstände)$/.test(t))
      assert.ok(knoepfe.includes(t), "Knopf fehlt: " + t);
  }
  assert.ok(!/Verbindung prüfen<\/b>/.test(HTML.split("<summary>Kurzanleitung</summary>")[1].split("</details>")[0]));
});
