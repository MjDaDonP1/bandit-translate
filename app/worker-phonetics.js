/* Bandit Translate - Lautschrift (IPA) mit eSpeak NG, komplett lokal.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";

let compiled = null;

const API = {
  async init({ glue, wasm }) {
    self.importScripts(URL.createObjectURL(new Blob([glue], { type: "text/javascript" })));
    compiled = await WebAssembly.compile(wasm);
    return true;
  },
  async ipa({ text, voice }) {
    const run = await self.ESpeakNG({
      arguments: ["--phonout", "out.txt", "-q", "-b", "1", "--ipa", "-v", voice, "-f", "in.txt"],
      preRun: [(m) => m.FS.writeFile("in.txt", text)],
      print() {}, printErr() {},
      locateFile: (name) => name, // sonst sucht eSpeak eine Webadresse, die es beim Doppelklick nicht gibt
      instantiateWasm(info, accept) {
        WebAssembly.instantiate(compiled, info).then((i) => accept(i, compiled));
        return {};
      },
    });
    return run.FS.readFile("out.txt", { encoding: "utf8" }).trim(); // eine Zeile je Satz
  },
};

self.onmessage = async ({ data: { id, name, arg } }) => {
  try {
    self.postMessage({ id, result: await API[name](arg) });
  } catch (e) {
    self.postMessage({ id, error: String((e && e.message) || e) });
  }
};
