/* Baut die Sprachpakete in packs/ aus den Originalen: prüfen, packen, in Teile unter 25 MiB schneiden.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
 * Aufruf:  node tools/make-packs.mjs   Die fertigen Pakete liegen schon in packs/.
 *
 * Originale liegen in packs-raw/. Was fehlt, wird von der Quelle im Katalog geladen (Mozilla).
 * Die Kiswahili-Modelle entstehen vorher mit tools/convert-marian.py. */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { gzip } from "node:zlib";

const root = new URL("../", import.meta.url), file = new URL("app/models/catalog.json", root);
const catalog = JSON.parse(await readFile(file, "utf8")), { source, partSize } = catalog;
const jobs = Object.values(catalog.pairs).filter((p) => !p.local).flatMap((p) => Object.values(p.files));
const all = [...jobs], wanted = new Set();
await mkdir(new URL("packs/", root), { recursive: true });
await mkdir(new URL("packs-raw/", root), { recursive: true });

async function worker() {
  for (let f; (f = jobs.pop());) {
    const raw = new URL(`packs-raw/${f.name}`, root);
    if (!existsSync(raw)) {
      if (/\.npz$/.test(f.loc)) throw new Error(`${f.name} fehlt in packs-raw/, zuerst tools/convert-marian.py ausführen`);
      const r = await fetch(new URL(f.loc, source));
      if (!r.ok) throw new Error(`${f.name}: ${r.status}`);
      await writeFile(raw, Buffer.from(await r.arrayBuffer()));
    }
    const data = await readFile(raw);
    if (data.length !== f.size || createHash("sha256").update(data).digest("hex") !== f.sha256) throw new Error(`${f.name}: Prüfsumme falsch`);
    const packed = await promisify(gzip)(data, { level: 9 });
    f.gz = packed.length;
    const parts = Math.ceil(f.gz / partSize);
    for (let i = 0; i < parts; i++) {
      const name = parts > 1 ? `${f.name}.gz.part${i + 1}` : `${f.name}.gz`;
      wanted.add(name);
      await writeFile(new URL(`packs/${name}`, root), packed.subarray(i * partSize, (i + 1) * partSize));
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
for (const name of await readdir(new URL("packs/", root))) if (!wanted.has(name)) await rm(new URL(`packs/${name}`, root));
await writeFile(file, `${JSON.stringify(catalog, null, 1)}\n`);
const mb = (key) => Math.round(all.reduce((a, f) => a + f[key], 0) / 1e6);
console.log(`${wanted.size} Dateien, ${mb("size")} MB, gepackt ${mb("gz")} MB`);
