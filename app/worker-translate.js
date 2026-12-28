/* Bandit Translate - Übersetzer im Hintergrund (Bergamot, dieselbe Technik wie in Firefox).
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
 * Läuft als Worker: Die Oberfläche bleibt flüssig, während übersetzt wird. */
"use strict";

const GEMM = {
  int8_prepare_a: "int8PrepareAFallback",
  int8_prepare_b: "int8PrepareBFallback",
  int8_prepare_b_from_transposed: "int8PrepareBFromTransposedFallback",
  int8_prepare_b_from_quantized_transposed: "int8PrepareBFromQuantizedTransposedFallback",
  int8_prepare_bias: "int8PrepareBiasFallback",
  int8_multiply_and_add_bias: "int8MultiplyAndAddBiasFallback",
  int8_select_columns_of_b: "int8SelectColumnsOfBFallback",
};

let service = null;
const models = new Map();

function init({ glue, wasm }) {
  return new Promise((resolve, reject) => {
    self.Module = {
      onAbort: (why) => reject(new Error(String(why))),
      instantiateWasm(info, accept) {
        const gemm = {};
        for (const [name, fallback] of Object.entries(GEMM)) {
          gemm[name] = (...a) => self.Module.asm[fallback](...a);
        }
        WebAssembly.instantiate(wasm, { ...info, wasm_gemm: gemm })
          .then(({ instance }) => accept(instance)).catch(reject);
        return {};
      },
      onRuntimeInitialized() {
        service = new self.Module.BlockingService({ cacheSize: 0 });
        resolve(true);
      },
    };
    self.importScripts(URL.createObjectURL(new Blob([glue], { type: "text/javascript" })));
  });
}

function aligned(buffer, alignment) {
  const bytes = new Int8Array(buffer);
  const memory = new self.Module.AlignedMemory(bytes.byteLength, alignment);
  memory.getByteArrayView().set(bytes);
  return memory;
}

function load({ key, model, lex, vocabs, precision = "int8shiftAlphaAll" }) {
  if (models.has(key)) return true;
  // Handys haben wenig Speicher: höchstens zwei Sprachrichtungen gleichzeitig halten
  while (models.size >= 2) {
    const [oldest, old] = models.entries().next().value;
    models.delete(oldest);
    old.delete();
  }
  const list = new self.Module.AlignedMemoryList();
  vocabs.forEach((v) => list.push_back(aligned(v, 64)));
  const config = [
    "beam-size: 1", "normalize: 1.0", "word-penalty: 0", "cpu-threads: 0",
    `gemm-precision: ${precision}`, "skip-cost: true", "alignment: soft",
    "quiet: true", "quiet-translation: true", "max-length-break: 128",
    "mini-batch-words: 1024", "workspace: 128", "max-length-factor: 2.0", "",
  ].join("\n");
  // Ohne Wortliste (lex) sucht das Modell im ganzen Wortschatz. Für Kiswahili gibt es keine.
  models.set(key, new self.Module.TranslationModel(config, aligned(model, 256), aligned(lex || new ArrayBuffer(0), 64), list, null));
  return true;
}

function translate({ route, texts }) {
  const use = route.map((k) => models.get(k));
  const input = new self.Module.VectorString();
  const options = new self.Module.VectorResponseOptions();
  texts.forEach((t) => {
    input.push_back(t);
    options.push_back({ alignment: false, html: false, qualityScores: false });
  });
  const res = use.length > 1
    ? service.translateViaPivoting(use[0], use[1], input, options)
    : service.translate(use[0], input, options);
  const out = texts.map((_, i) => res.get(i).getTranslatedText());
  res.delete(); input.delete(); options.delete();
  return out;
}

const has = (key) => models.has(key);
const API = { init, load, translate, has };

self.onmessage = async ({ data: { id, name, arg } }) => {
  try {
    self.postMessage({ id, result: await API[name](arg) });
  } catch (e) {
    self.postMessage({ id, error: String((e && e.message) || e) });
  }
};
