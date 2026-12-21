// Automatische Tests der KN-Notenübersicht (Node + jsdom, ohne echtes Moodle).
//
// Das Tool läuft in jsdom. Ein nachgebautes Moodle («FakeMoodle») beantwortet die
// Seiten, die das Tool abruft: Notenexport, Kursseite und den Import «Aus
// Tabellenkalkulation einfügen». Es speichert, was das Tool schreibt, und zeigt
// es beim nächsten Export wieder an. So lässt sich der ganze Ablauf
// Vergleichen → Schreiben → Kontrolle prüfen. Alle Personen sind erfunden.
//
// Start: cd test/unit && npm install && npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const HTML = readFileSync(new URL("../../KN-Notenuebersicht.html", import.meta.url), "utf8");
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

/** Wartet, bis eine Bedingung erfüllt ist (höchstens 3 Sekunden). */
async function bis(fn, was) {
  for (let i = 0; i < 300; i++) {
    if (fn()) return;
    await warte(10);
  }
  throw new Error("Zeitüberschreitung: " + was);
}

/* ---------- Nachgebautes Moodle ---------- */

const ITEMS = { HKB_A_TGL: "11", HKB_A_AUT: "12", HKB_A_WZP: "13" };

/** Zeugnisbuch mit drei Spalten. noten: { email: { HKB_A_AUT: { note, fb } } } */
class FakeMoodle {
  constructor(personen) {
    this.personen = personen; // [{ vor, nach, email }]
    this.noten = {};
    this.posts = []; // alles, was das Tool an Moodle schickt
    this.rolleGewechselt = false;
    this.importErlaubt = true;
    this.zuordnungDoppelt = false;
    this.ignoriereSchreiben = false; // simuliert eine gesperrte Spalte
    this.daten = null;
  }
  wert(email, ziel) {
    return (this.noten[email] || {})[ziel] || { note: null, fb: "" };
  }
  setze(email, ziel, note, fb) {
    (this.noten[email] = this.noten[email] || {})[ziel] = { note, fb: fb || "" };
  }
  seite(titel, inhalt) {
    return `<!DOCTYPE html><html><head><title>${titel}</title></head><body>${inhalt}</body></html>`;
  }
  fehler(recht) {
    return this.seite(
      "Fehler | Moodle",
      `<div role="main">Sie haben aktuell nicht das Recht, dies zu tun (${recht}).</div>`,
    );
  }
  /** Antwortet wie Moodle; liefert einen Text (HTML oder CSV). */
  antwort(url, opts) {
    const u = new URL(url, "https://moodle.test");
    const body = opts && opts.body;
    if (body) this.posts.push({ pfad: u.pathname, daten: Object.fromEntries(body.entries()) });
    const p = u.pathname;
    if (p === "/course/view.php")
      return this.seite(
        "Kurs",
        this.rolleGewechselt ? '<a href="#">Zur normalen Rolle</a>' : "<p>Kursseite</p>",
      );
    if (p === "/grade/export/txt/index.php") {
      if (this.rolleGewechselt) return this.fehler("Bewertungen exportieren");
      return this.seite(
        "Export",
        `<form action="https://moodle.test/grade/export/txt/export.php" method="post">
           <input type="hidden" name="id" value="${u.searchParams.get("id")}">
           <input type="hidden" name="sesskey" value="abc">
           ${Object.values(ITEMS).map((i) => `<input type="checkbox" name="itemids[${i}]" value="1" checked>`).join("")}
         </form>`,
      );
    }
    if (p === "/grade/export/txt/export.php") {
      const kopf = ["Vorname", "Nachname", "E-Mail-Adresse"];
      Object.keys(ITEMS).forEach((z) => kopf.push(`${z} (Punkte)`, `${z} (Rückmeldung)`));
      const q = (t) => '"' + String(t).replace(/"/g, '""') + '"';
      const zeilen = this.personen.map((x) => {
        const r = [x.vor, x.nach, x.email];
        Object.keys(ITEMS).forEach((z) => {
          const w = this.wert(x.email, z);
          r.push(w.note == null ? "-" : w.note.toFixed(2), q(w.fb));
        });
        return r.join(";");
      });
      return [kopf.map(q).join(";")].concat(zeilen).join("\n") + "\n";
    }
    if (p === "/grade/import/direct/index.php") {
      if (this.rolleGewechselt || !this.importErlaubt) return this.fehler("Bewertungen importieren");
      if (!body)
        return this.seite(
          "Aus Tabellenkalkulation einfügen",
          `<form action="https://moodle.test/grade/import/direct/index.php" method="post">
             <input type="hidden" name="id" value="${u.searchParams.get("id")}">
             <input type="hidden" name="sesskey" value="abc">
             <textarea name="userdata"></textarea>
             <input type="hidden" name="forceimport" value="0">
             <input type="checkbox" name="forceimport" value="1">
           </form>`,
        );
      if (body.has("userdata")) {
        // Schritt 1: Daten annehmen, Zuordnungsseite zeigen (noch nichts gespeichert)
        this.daten = body
          .get("userdata")
          .trim()
          .split("\n")
          .map((z) => z.split("\t"));
        const opts = (n) =>
          `<select name="mapping_${n}"><option value="0">Ignorieren</option><option value="new">Neuer Bewertungsaspekt</option>` +
          Object.entries(ITEMS)
            .map(([z, i]) => `<option value="${i}">${z}</option>`)
            .join("") +
          (this.zuordnungDoppelt ? `<option value="99">HKB_A_AUT</option>` : "") +
          Object.entries(ITEMS)
            .map(([z, i]) => `<option value="feedback_${i}">Feedback für ${z}</option>`)
            .join("") +
          `</select>`;
        return this.seite(
          "Aus Tabellenkalkulation einfügen",
          `<form action="https://moodle.test/grade/import/direct/index.php" method="post">
             <input type="hidden" name="iid" value="42"><input type="hidden" name="sesskey" value="abc">
             <select name="mapfrom">${this.daten[0].map((h, i) => `<option value="${i}">${h}</option>`).join("")}</select>
             <select name="mapto"><option value="userid">Nutzer-ID</option><option value="useremail">E-Mail-Adresse</option></select>
             ${this.daten[0].map((_, i) => opts(i)).join("")}
           </form>`,
        );
      }
      // Schritt 2: Zuordnung anwenden und speichern
      const kopf = this.daten[0];
      const iMail = Number(body.get("mapfrom"));
      if (body.get("mapto") !== "useremail") return this.seite("Fehler", '<div class="alert">Zuordnung falsch</div>');
      if (!this.ignoriereSchreiben)
        this.daten.slice(1).forEach((r) => {
          const email = r[iMail];
          kopf.forEach((_, i) => {
            const m = body.get("mapping_" + i);
            const ziel = Object.keys(ITEMS).find((z) => ITEMS[z] === String(m).replace("feedback_", ""));
            if (!ziel) return;
            const alt = this.wert(email, ziel);
            if (String(m).startsWith("feedback_")) this.setze(email, ziel, alt.note, r[i]);
            else this.setze(email, ziel, Number(r[i]), alt.fb);
          });
        });
      return this.seite("Import", '<div class="alert alert-success">Bewertungsimport erfolgreich</div>');
    }
    return this.seite("Nicht gefunden", "<p>404</p>");
  }
}

/* ---------- Tool starten ---------- */

/** Lädt das Tool in jsdom, mit Fake-Moodle als fetch. Liefert { w, kn, moodle, $ }. */
async function starteTool(moodle) {
  const dom = new JSDOM(HTML.replace(/<script>/, "<script>window.fetch=window.__fetch;"), {
    url: "https://moodle.test/pluginfile.php/1/mod_resource/content/1/KN-Notenuebersicht.html",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(w) {
      w.__fetch = async (url, opts) => {
        const t = moodle.antwort(url, opts);
        return { ok: true, status: 200, redirected: false, url: String(url), text: async () => t };
      };
      w.alert = () => {};
      w.confirm = () => true;
      w.prompt = () => null;
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
      };
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false;
      };
    },
  });
  const w = dom.window;
  await bis(() => w.__kn, "Tool geladen");
  return { w, kn: w.__kn, moodle, $: (s) => w.document.querySelector(s) };
}

/** Testklasse mit drei Lernenden; L3 ist nicht im Zeugnisbuch eingeschrieben. */
function testKlasse(kn) {
  const S = kn.S();
  S.kuerzel = "TEST";
  S.klassen = {
    TEST_HS26: {
      kursId: "100",
      kn: ["KN1", "KN2"],
      gew: { KN2: 2 },
      punkte: {},
      locks: {},
      log: [],
      lernende: [
        { id: "1", nachname: "Muster", vorname: "Lea", email: "lea@example.ch", noten: { KN1: "5.0", KN2: "6.0" }, pkt: {}, bonus: {} },
        { id: "2", nachname: "Beispiel", vorname: "Tim", email: "tim@example.ch", noten: { KN1: "4.0", KN2: "4.0" }, pkt: {}, bonus: {} },
        { id: "3", nachname: "Fremd", vorname: "Mia", email: "mia@example.ch", noten: { KN1: "3.0" }, pkt: {}, bonus: {} },
      ],
    },
  };
  S.aktiv = "TEST_HS26";
  kn.render();
  return S.klassen.TEST_HS26;
}

/** Person der Testklasse über die E-Mail (das Tool sortiert die Lernenden nach Nachname). */
const per = (k, mail) => k.lernende.find((l) => l.email === mail);

const PERSONEN = [
  { vor: "Lea", nach: "Muster", email: "lea@example.ch" },
  { vor: "Tim", nach: "Beispiel", email: "tim@example.ch" },
  { vor: "Andere", nach: "Klasse", email: "andere@example.ch" },
];

/** Öffnet den Dialog und füllt Zielspalte und Kurs-ID aus. */
function dialog(t, ziel = "HKB_A_AUT", kurs = "200") {
  t.$("#bZB").click();
  t.$("#zbZiel").value = ziel;
  t.$("#zbKurs").value = kurs;
}
async function vergleiche(t) {
  t.$("#zbTr").click();
  await bis(() => !/Lese/.test(t.$("#zbTrOut").textContent) && t.$("#zbTrOut").textContent, "Vergleich");
}
async function schreibe(t, name = "TEST_HS26") {
  const b = t.$("#zbBest");
  b.value = name;
  b.dispatchEvent(new t.w.Event("input"));
  assert.equal(t.$("#zbSchreib").disabled, false, "Schreiben muss nach Eintippen frei sein");
  t.$("#zbSchreib").click();
  await bis(() => /geschrieben|nichts geschrieben|stimmt das Zeugnisbuch nicht|Fehler|nicht/.test(t.$("#zbSchrOut").textContent) && !/…/.test(t.$("#zbSchrOut").textContent), "Schreiben");
}

/* ---------- Tests: Rechnen und Hilfsfunktionen ---------- */

test("Teilnote: gewichtetes Mittel, 2 Stellen, ungerundet", async () => {
  const t = await starteTool(new FakeMoodle(PERSONEN));
  const k = testKlasse(t.kn);
  assert.equal(t.kn.calc(per(k, "lea@example.ch"), k.kn, k.gew).schnitt.toFixed(2), "5.67");
  assert.equal(t.kn.calc(per(k, "tim@example.ch"), k.kn, k.gew).schnitt.toFixed(2), "4.00");
  assert.equal(t.kn.calc(per(k, "mia@example.ch"), k.kn, k.gew).schnitt.toFixed(2), "3.00");
});

test("Feedback ohne Mittelpunkt, mit «Stand» und fehlenden KN", async () => {
  const t = await starteTool(new FakeMoodle(PERSONEN));
  const k = testKlasse(t.kn);
  const fb = t.kn.fbText(per(k, "mia@example.ch"), k, { fb: true, kn: true, def: false });
  assert.ok(!fb.includes("·"));
  assert.match(fb, /KN2 fehlt/);
  assert.match(fb, /Stand \d{2}\.\d{2}\.\d{4} vorläufig$/);
  assert.equal(t.kn.zbFbKern("KN1 5.0; Stand 01.01.2027 vorläufig"), "KN1 5.0");
});

test("Zuordnung: nur genau die Zielspalte, nie «Neuer Bewertungsaspekt»", async () => {
  const t = await starteTool(new FakeMoodle(PERSONEN));
  const opt = [
    { value: "0", text: "Ignorieren" },
    { value: "new", text: "HKB_A_AUT" },
    { value: "12", text: "HKB_A_AUT" },
    { value: "feedback_12", text: "Feedback für HKB_A_AUT" },
  ];
  assert.deepEqual({ ...t.kn.zbZuordnung(opt, "HKB_A_AUT") }, { note: "12", fb: "feedback_12" });
  assert.throws(() => t.kn.zbZuordnung(opt, "HKB_A_XYZ"), /fehlt/);
  assert.throws(() => t.kn.zbZuordnung(opt.concat({ value: "13", text: "HKB_A_AUT" }), "HKB_A_AUT"), /mehrfach/);
});

test("Einfügetext: Tabulator getrennt, Tabs und Zeilenumbrüche im Feedback entfernt", async () => {
  const t = await starteTool(new FakeMoodle(PERSONEN));
  const txt = t.kn.zbEinfuegeText([{ email: "a@example.ch", neu: "4.50", neuFb: "KN1\t4.5\nzwei" }], "HKB_A_AUT", true);
  assert.equal(txt, "email\tHKB_A_AUT\tFeedback\na@example.ch\t4.50\tKN1 4.5 zwei\n");
});

test("Umbenennen eines KN behält sein Gewicht (Fehler aus v1.6)", async () => {
  const t = await starteTool(new FakeMoodle(PERSONEN));
  const k = testKlasse(t.kn);
  const vor = t.kn.calc(per(k, "lea@example.ch"), k.kn, k.gew).schnitt;
  t.w.prompt = () => "KN2 Vortrag";
  const th = t.$('th.kn[data-kn="1"]');
  th.dispatchEvent(new t.w.MouseEvent("dblclick", { bubbles: true }));
  const k2 = t.kn.S().klassen.TEST_HS26;
  assert.equal(k2.kn[1], "KN2 Vortrag");
  assert.equal(k2.gew["KN2 Vortrag"], 2);
  assert.equal(k2.gew.KN2, undefined);
  assert.equal(t.kn.calc(per(k2, "lea@example.ch"), k2.kn, k2.gew).schnitt, vor);
});

/* ---------- Tests: Vergleichen ---------- */

test("Vergleichen liest nur und zeigt neu, gleich, fehlt und andere Klassen", async () => {
  const m = new FakeMoodle(PERSONEN);
  const t = await starteTool(m);
  const k = testKlasse(t.kn);
  m.setze("tim@example.ch", "HKB_A_AUT", 4, t.kn.fbText(per(k, "tim@example.ch"), k, {}));
  dialog(t);
  await vergleiche(t);
  const txt = t.$("#zbTrOut").textContent;
  assert.match(txt, /0 ändern, 1 neu, 1 gleich, 1 nicht im Zeugnisbuch/);
  assert.match(txt, /1 weitere Personen im Zeugnisbuch gehören nicht zu dieser Klasse/);
  assert.match(txt, /Es wurde nichts geschrieben/);
  assert.equal(m.posts.filter((p) => p.pfad.includes("import")).length, 0, "Vergleichen darf nichts importieren");
  assert.equal(t.$("#zbSchrTeil").hidden, false);
  assert.match(t.$("#zbSchreib").textContent, /1 schreiben/);
  assert.match(t.$("#zbSchrInfo").textContent, /^1 Teilnote mit Feedback/);
});

test("Vergleichen meldet gewechselte Rolle, falsche Spalte und Übungskurs statt Zeugnisbuch", async () => {
  const m = new FakeMoodle(PERSONEN);
  const t = await starteTool(m);
  testKlasse(t.kn);
  dialog(t, "HKB_A_XYZ");
  await vergleiche(t);
  assert.match(t.$("#zbTrOut").textContent, /HKB_A_XYZ gibt es im Zeugnisbuch 200 nicht/);
  dialog(t, "HKB_A_AUT", "100");
  await vergleiche(t);
  assert.match(t.$("#zbTrOut").textContent, /Kurs, aus dem die Noten kommen/);
  m.rolleGewechselt = true;
  dialog(t);
  await vergleiche(t);
  assert.match(t.$("#zbTrOut").textContent, /Zur normalen Rolle/);
  assert.equal(t.$("#zbSchrTeil").hidden, true);
});

/* ---------- Tests: Schreiben ---------- */

test("Schreiben: nur eigene Klasse, nur Zielspalte mit Feedback, danach kontrolliert und protokolliert", async () => {
  const m = new FakeMoodle(PERSONEN);
  m.setze("andere@example.ch", "HKB_A_AUT", 3.5, "nicht anfassen");
  m.setze("lea@example.ch", "HKB_A_TGL", 5, "TGL bleibt");
  m.setze("tim@example.ch", "HKB_A_AUT", 3.0, "alt");
  const t = await starteTool(m);
  testKlasse(t.kn);
  dialog(t);
  await vergleiche(t);
  await schreibe(t);
  assert.match(t.$("#zbSchrOut").textContent, /2 Teilnoten geschrieben und kontrolliert/);
  // Knopf zeigt, dass geschrieben wurde
  assert.equal(t.$("#zbSchreib").textContent, "✓ Geschrieben");
  assert.ok(t.$("#zbSchreib").classList.contains("erledigt"));
  assert.ok(!t.$("#zbSchreib").classList.contains("pri"));
  assert.equal(t.$("#zbSchreib").disabled, true);
  // gesendete Daten
  const s1 = m.posts.find((p) => p.daten.userdata);
  const zeilen = s1.daten.userdata.trim().split("\n");
  assert.equal(zeilen[0], "email\tHKB_A_AUT\tFeedback");
  assert.equal(zeilen.length, 3, "nur Lea und Tim, nicht Mia (fehlt) und nicht die andere Klasse");
  assert.ok(!s1.daten.userdata.includes("andere@example.ch"));
  const s2 = m.posts.find((p) => p.daten.mapping_1);
  assert.equal(s2.daten.mapto, "useremail");
  assert.equal(s2.daten.mapping_0, "0");
  assert.equal(s2.daten.mapping_1, "12");
  assert.equal(s2.daten.mapping_2, "feedback_12");
  assert.ok(!Object.values(s2.daten).includes("new"));
  // Zeugnisbuch danach
  assert.equal(m.wert("lea@example.ch", "HKB_A_AUT").note, 5.67);
  assert.equal(m.wert("tim@example.ch", "HKB_A_AUT").note, 4);
  assert.equal(m.wert("andere@example.ch", "HKB_A_AUT").fb, "nicht anfassen");
  assert.equal(m.wert("lea@example.ch", "HKB_A_TGL").fb, "TGL bleibt");
  // Protokoll
  const log = t.kn.S().klassen.TEST_HS26.log.filter((e) => /Ins Zeugnisbuch geschrieben/.test(e.art));
  assert.equal(log.length, 2);
  assert.ok(log.some((e) => e.alt === "3.00" && e.neu === "4.00"));
});

test("Schreiben braucht den richtigen Klassennamen", async () => {
  const t = await starteTool(new FakeMoodle(PERSONEN));
  testKlasse(t.kn);
  dialog(t);
  await vergleiche(t);
  const b = t.$("#zbBest");
  b.value = "TEST";
  b.dispatchEvent(new t.w.Event("input"));
  assert.equal(t.$("#zbSchreib").disabled, true);
  t.$("#zbKurs").dispatchEvent(new t.w.Event("input"));
  assert.equal(t.$("#zbSchrTeil").hidden, true, "Jede Änderung im Dialog verlangt einen neuen Vergleich");
});

test("Schreiben bricht ab, wenn sich das Zeugnisbuch seit dem Vergleich geändert hat", async () => {
  const m = new FakeMoodle(PERSONEN);
  const t = await starteTool(m);
  testKlasse(t.kn);
  dialog(t);
  await vergleiche(t);
  m.setze("lea@example.ch", "HKB_A_AUT", 2.5, "von Hand");
  await schreibe(t);
  assert.match(t.$("#zbSchrOut").textContent, /hat sich etwas geändert/);
  assert.ok(!t.$("#zbSchreib").classList.contains("erledigt"), "bei Fehler nicht als geschrieben markiert");
  assert.equal(m.posts.filter((p) => p.daten.userdata).length, 0, "nichts gesendet");
  assert.equal(m.wert("lea@example.ch", "HKB_A_AUT").note, 2.5);
});

test("Schreiben bricht ab, wenn die Zielspalte in der Zuordnung doppelt ist", async () => {
  const m = new FakeMoodle(PERSONEN);
  m.zuordnungDoppelt = true;
  const t = await starteTool(m);
  testKlasse(t.kn);
  dialog(t);
  await vergleiche(t);
  await schreibe(t);
  assert.match(t.$("#zbSchrOut").textContent, /mehrfach/);
  assert.equal(m.posts.filter((p) => p.daten.mapping_1).length, 0, "Schritt 2 nicht gesendet");
  assert.equal(m.wert("lea@example.ch", "HKB_A_AUT").note, null);
});

test("Gegenkontrolle meldet, wenn Moodle nicht gespeichert hat (z. B. gesperrte Spalte)", async () => {
  const m = new FakeMoodle(PERSONEN);
  m.ignoriereSchreiben = true;
  const t = await starteTool(m);
  testKlasse(t.kn);
  dialog(t);
  await vergleiche(t);
  await schreibe(t);
  assert.match(t.$("#zbSchrOut").textContent, /bei 2 Personen stimmt das Zeugnisbuch nicht/);
  const log = t.kn.S().klassen.TEST_HS26.log.filter((e) => /Kontrolle fehlgeschlagen/.test(e.art));
  assert.equal(log.length, 2);
});

test("Ohne Import-Recht: klare Meldung, nichts geschrieben", async () => {
  const m = new FakeMoodle(PERSONEN);
  m.importErlaubt = false;
  const t = await starteTool(m);
  testKlasse(t.kn);
  dialog(t);
  await vergleiche(t);
  await schreibe(t);
  assert.match(t.$("#zbSchrOut").textContent, /Import nicht erlaubt/);
});

test("Zweiter Vergleich nach dem Schreiben: nichts mehr zu schreiben", async () => {
  const m = new FakeMoodle(PERSONEN);
  const t = await starteTool(m);
  testKlasse(t.kn);
  dialog(t);
  await vergleiche(t);
  await schreibe(t);
  dialog(t);
  await vergleiche(t);
  assert.match(t.$("#zbTrOut").textContent, /Nichts zu schreiben/);
  assert.equal(t.$("#zbSchrTeil").hidden, true);
  assert.ok(!t.$("#zbSchreib").classList.contains("erledigt"), "neuer Vergleich setzt den Knopf zurück");
});
