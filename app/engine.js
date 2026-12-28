/* Bandit Translate - Engine: Sprachpakete, Übersetzung, Textwerkzeuge.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";

const VERSION = "1.2.1";

const LANGS = {
  de: "DEUTSCH", en: "ENGLISCH", sw: "KISWAHILI", fr: "FRANZÖSISCH", es: "SPANISCH", it: "ITALIENISCH", ru: "RUSSISCH",
};

/* ------------------------------------------------------------ Textwerkzeuge */

/** Harte Zeilenumbrüche und Silbentrennung aus PDF-Text entfernen, Absätze behalten. */
function cleanPdfText(t) {
  return t.replace(/\r/g, "")
    .replace(/([\p{L}\p{N}_])-\n([\p{L}\p{N}_])/gu, "$1$2")
    .replace(/[ \t]*\n[ \t]*\n\s*/g, "\u2029")
    .replace(/[ \t]*\n[ \t]*/g, " ")
    .replace(/\u2029/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Text in handliche Blöcke zerlegen, möglichst an Absatz- und Wortgrenzen. */
function chunkText(t, limit = 1800) {
  const parts = [];
  let cur = "";
  for (let para of t.split("\n\n")) {
    if (cur.length + para.length + 2 <= limit) {
      cur += (cur ? "\n\n" : "") + para;
      continue;
    }
    if (cur) parts.push(cur);
    while (para.length > limit) {
      let cut = para.lastIndexOf(" ", limit);
      if (cut <= 0) cut = limit;
      parts.push(para.slice(0, cut));
      para = para.slice(cut).trimStart();
    }
    cur = para;
  }
  if (cur) parts.push(cur);
  return parts;
}

const STOPWORDS = new Set(("der die das dem den ein eine einen einem the a an to el la los las " +
  "le les l un une il lo gli i de zu").split(" "));

/** Antwort auf das Wesentliche eindampfen: Kleinschreibung, keine Artikel. */
function normalize(s) {
  const words = s.toLowerCase().replace(/ё/g, "е").replace(/ß/g, "ss").replace(/\u0301/g, "").replace(/[^\p{L}\p{M}\p{N}_\s]/gu, " ")
    .split(/\s+/).filter(Boolean), rest = words.filter((w) => !STOPWORDS.has(w));
  return (rest.length ? rest : words).join(" ");           // "an" ist auch das Jahr auf Französisch
}

/** Ein Schrägstrich in der Lösung trennt gleich gute Antworten. */
function answerMatches(user, expected) {
  const u = normalize(user);
  return !!u && expected.split("/").some((e) => normalize(e) === u);
}

/* ------------------------------------------------------------------- Worker */

const blobUrl = (text) => URL.createObjectURL(new Blob([text], { type: "text/javascript" }));

/** In der Einzeldatei BanditTranslate.html stecken alle Dateien gepackt in der Seite selbst
 *  (siehe tools/build-html.mjs). In den anderen Fassungen gibt es diese Blöcke nicht. */
async function embedded(name) {
  const block = document.getElementById(`file:${name}`);
  if (!block) return null;
  const text = atob(block.textContent), bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")));
}

async function grab(url, kind) {
  const r = await embedded(url) || await fetch(url);
  if (!r.ok) throw new Error(`${url} nicht gefunden (${r.status})`);
  return kind === "text" ? r.text() : r.arrayBuffer();
}

/** Startet einen Worker und macht daraus eine Funktion call(name, arg) -> Promise.
 *  Skripte und WASM lädt die Hauptseite; so läuft es im Browser, in der
 *  Desktop-App und in der Android-App auf genau demselben Weg. Die Bibliothek geht als Text
 *  an den Worker, weil er bei einer per Doppelklick geöffneten Seite keine Adressen von ihr laden darf. */
async function startWorker(script, glue, wasm) {
  const [code, glueText, wasmBytes] = await Promise.all(
    [grab(script, "text"), grab(glue, "text"), grab(wasm)]);
  const worker = new Worker(blobUrl(code));
  const open = new Map();
  let n = 0, dead = null;
  const fail = (msg) => {
    dead = new Error(msg);
    open.forEach((p) => p.reject(dead));
    open.clear();
  };
  worker.onerror = (e) => fail(e.message || "Hintergrundprozess abgestürzt");
  worker.onmessage = ({ data }) => {
    const p = open.get(data.id);
    open.delete(data.id);
    if (p) data.error === undefined ? p.resolve(data.result) : p.reject(new Error(data.error));
  };
  const call = (name, arg, transfer = []) => new Promise((resolve, reject) => {
    if (dead) return reject(dead);
    open.set(++n, { resolve, reject });
    worker.postMessage({ id: n, name, arg }, transfer);
  });
  await call("init", { glue: glueText, wasm: wasmBytes }, [wasmBytes]);
  return { call, stop: () => worker.terminate() };
}

/* ----------------------------------------------- Ablage für Sprachpakete */

const Packs = {
  db: null,
  open() {
    this.db ??= new Promise((resolve, reject) => {
      const r = indexedDB.open("bandit-translate", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("packs");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    return this.db;
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const t = db.transaction("packs", mode);
      const req = fn(t.objectStore("packs"));
      t.oncomplete = () => resolve(req.result);
      t.onerror = t.onabort = () => reject(t.error);
    });
  },
  // Ohne Speicherplatz (z. B. privates Fenster) geht es trotzdem, nur ohne Ablage
  async get(key) { try { return await this.tx("readonly", (s) => s.get(key)); } catch { return null; } },
  async put(key, value) { try { await this.tx("readwrite", (s) => s.put(value, key)); } catch { /* egal */ } },
};

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

/* ------------------------------------------------------------- Übersetzung */

const Engine = {
  catalog: null,
  worker: null,
  packs: (document.documentElement.dataset.packs || "packs").split(" "),   // Adressen der Reihe nach
  last: Promise.resolve(),
  stop: null,

  async pairs() {
    this.catalog ??= grab("models/catalog.json", "text").then(JSON.parse)
      .catch((e) => { this.catalog = null; throw e; });
    return this.catalog;
  },

  /** Direkter Weg oder über Englisch. */
  async route(from, to) {
    const { pairs } = await this.pairs();
    if (pairs[`${from}-${to}`]) return [`${from}-${to}`];
    if (pairs[`${from}-en`] && pairs[`en-${to}`]) return [`${from}-en`, `en-${to}`];
    throw new Error(`kein Sprachpaket für ${from} → ${to}`);
  },

  /** Eine Paketdatei holen, notfalls von der nächsten Adresse. */
  async fetchPack(name) {
    let why = "Beim ersten Mal wird Internet gebraucht.";
    for (const base of this.packs) {
      try {
        const r = await fetch(`${base}/${name}`, { signal: this.stop.signal });
        if (r.ok) return r;
        if (r.status !== 503) why = `Der Server meldet ${r.status}.`;       // 503 schickt die Desktop-App ohne Internet
      } catch { /* nächste Adresse */ }
    }
    throw new Error(`Sprachpaket nicht ladbar. ${why}`);
  },

  async file(f, local, progress) {
    const inside = local && await embedded(f.sha256);
    if (inside) { progress(f.gz || f.size); return inside.arrayBuffer(); }
    const saved = await Packs.get(f.sha256);
    if (saved) { progress(f.gz || f.size); return saved; }
    if (!local && !window.DecompressionStream) throw new Error("Dieser Browser ist zu alt für weitere Sprachen. Bitte aktualisieren.");
    // Auf dem Server liegen die Pakete gepackt und große in Teilen: Cloudflare liefert höchstens 25 MiB je Datei aus
    const { partSize } = await this.pairs(), size = local ? f.size : f.gz;
    const names = local ? [f.name] : f.gz <= partSize ? [`${f.name}.gz`]
      : Array.from({ length: Math.ceil(f.gz / partSize) }, (_, i) => `${f.name}.gz.part${i + 1}`);
    const chunks = [];
    let pos = 0;
    for (const name of names) {
      const r = local ? await fetch(`models/${name}`) : await this.fetchPack(name);
      if (!r.ok) throw new Error(`Sprachpaket nicht ladbar (${r.status})`);
      const reader = r.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        pos += value.length;
        if (pos > size) throw new Error("Sprachpaket hat die falsche Größe");
        chunks.push(value);
        progress(value.length);
      }
    }
    const damaged = new Error("Sprachpaket ist beschädigt. Bitte noch einmal versuchen.");
    const blob = new Blob(chunks);
    const out = await new Response(local ? blob : blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
      .catch(() => { throw damaged; });
    if (hex(await crypto.subtle.digest("SHA-256", out)) !== f.sha256) throw damaged;
    // In den Apps liegen die mitgelieferten Pakete schon auf der Platte
    if (!(local && window.BanditShell)) await Packs.put(f.sha256, out);
    return out;
  },

  async ensure(key, note) {
    if (await this.worker.call("has", key)) return;
    const { files, local, precision } = (await this.pairs()).pairs[key];
    const total = Object.values(files).reduce((a, f) => a + (f.gz || f.size), 0);
    let got = 0, shown = -1;
    const progress = (n) => {
      got += n;
      const pct = Math.floor(got / total * 100);
      if (pct !== shown) note(`Sprachpaket ${key} ${shown = pct}%`);
    };
    const buf = {};
    await Promise.all(Object.entries(files).map(async ([type, f]) => {
      buf[type] = await this.file(f, local, progress);
    }));
    const vocabs = buf.vocab ? [buf.vocab] : [buf.srcvocab, buf.trgvocab];
    await this.worker.call("load", { key, model: buf.model, lex: buf.lex, vocabs, precision });
  },

  /** Laufendes Laden abbrechen. Was gerade gerechnet wird, läuft kurz zu Ende, die nächste Übersetzung wartet darauf. */
  cancel() { if (this.stop) this.stop.abort(); },

  translate(texts, from, to, note = () => {}) {
    const stop = this.stop = new AbortController();
    const run = this.last.then(() => {
      if (stop.signal.aborted) throw new Error("abgebrochen");
      return this.run(texts, from, to, note);
    });
    this.last = run.catch(() => {});
    return run;
  },

  async run(texts, from, to, note) {
    if (from === to) return texts;
    const route = await this.route(from, to);
    try {
      if (!this.worker) {
        note("Engine startet ...");
        this.worker = await startWorker("worker-translate.js",
          "vendor/bergamot-translator-worker.js", "vendor/bergamot-translator-worker.wasm");
      }
      for (const key of route) await this.ensure(key, note);
      note("übersetze lokal ...");
      // Das Kiswahili-Modell kennt nur den geraden Apostroph (ng'ombe)
      const input = from === "sw" ? texts.map((t) => t.replace(/[’‘`´]/g, "'")) : texts;
      return (await this.worker.call("translate", { route, texts: input })).map((s) => s.trim());
    } catch (e) {
      // Nach einem Fehler frisch anfangen, statt mit kaputtem Speicher weiterzumachen
      if (this.worker) this.worker.stop();
      this.worker = null;
      throw e;
    }
  },
};
