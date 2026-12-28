/* Baut aus app/ eine einzige Datei: BanditTranslate.html. Sie läuft per Doppelklick, ganz ohne Server.
 * Deutsch und Englisch stecken darin, weitere Sprachen lädt sie von GitHub, als Ersatz von der Webseite.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
 * Aufruf:  node tools/build-html.mjs [Zieldatei]   (Standard: dist/BanditTranslate.html) */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { gzip } from "node:zlib";

const root = fileURLToPath(new URL("../", import.meta.url));
const target = path.resolve(process.argv[2] || path.join(root, "dist", "BanditTranslate.html"));
const PACKS = ["https://raw.githubusercontent.com/MjDaDonP1/bandit-translate/main/packs", "https://coldfrogames.online/tools/bandit-translate/packs"];
const read = (name, kind) => readFile(path.join(root, "app", name), kind);
const text = async (name) => (await read(name, "utf8")).replace(/\r\n/g, "\n");
const pack = async (bytes) => (await promisify(gzip)(bytes, { level: 9 })).toString("base64");
const hash = (s) => `'sha256-${createHash("sha256").update(s).digest("base64")}'`;
const dataUri = async (name, type) => `data:${type};base64,${(await read(name)).toString("base64")}`;

const { pairs } = JSON.parse(await text("models/catalog.json"));
// Beide Richtungen nutzen dasselbe Wörterbuch: Modelle stehen unter ihrer Prüfsumme, also nur einmal
const models = new Map(Object.values(pairs).filter((p) => p.local).flatMap((p) => Object.values(p.files)).map((f) => [f.sha256, f.name]));
const files = ["worker-translate.js", "worker-phonetics.js", "models/catalog.json", "lizenzen.txt",
  "vendor/bergamot-translator-worker.js", "vendor/bergamot-translator-worker.wasm", "vendor/espeak-ng.js", "vendor/espeak-ng.wasm"]
  .map((name) => [name, name]).concat([...models].map(([sha, name]) => [sha, `models/${name}`]));
const blocks = await Promise.all(files.map(async ([id, name]) =>
  `<script type="text/plain" id="file:${id}">${await pack(await read(name))}</script>`));

const style = await text("style.css");
const scripts = ["engine.js", "phonetics.js", "sounds.js", "keyboard.js", "words.js", "app.js"];
const script = (await Promise.all(scripts.map(text))).join("\n");
if (/<\/(script|style)/i.test(script + style)) throw new Error("Code enthält ein schließendes Tag");
const csp = `default-src 'none'; script-src ${hash(script)} blob: 'wasm-unsafe-eval'; worker-src blob:; connect-src ${PACKS.map((p) => new URL(p).origin).join(" ")}; `
  + `img-src data:; style-src ${hash(style)}; object-src 'none'; base-uri 'none'`;

let page = await text("index.html");
const swap = (from, to) => {
  if (page.split(from).length !== 2) throw new Error(`index.html: Stelle nicht eindeutig: ${from}`);
  page = page.replace(from, () => to);
};
swap('<html lang="de">', `<html lang="de" data-packs="${PACKS.join(" ")}">`);
swap(/(?<=Content-Security-Policy" content=")[^"]+/, csp);
swap('href="icons/icon.svg"', `href="${await dataUri("icons/icon.svg", "image/svg+xml")}"`);
swap('  <link rel="apple-touch-icon" href="icons/icon-192.png">\n', "");
swap('  <link rel="manifest" href="manifest.webmanifest">\n', "");
swap('<link rel="stylesheet" href="style.css">', `<style>${style}</style>`);
page = page.replaceAll("icons/normen.png", await dataUri("icons/normen.png", "image/png"));
swap(scripts.map((s) => `  <script src="${s}"></script>\n`).join(""), `${blocks.join("\n")}\n<script>${script}</script>\n`);
if (/(src|href)="(?!data:|https:|mailto:)/.test(page)) throw new Error("Es sind noch Verweise auf andere Dateien übrig");

await mkdir(path.dirname(target), { recursive: true });
await writeFile(target, page);
console.log(`${target}: ${(Buffer.byteLength(page) / 1e6).toFixed(1)} MB`);
