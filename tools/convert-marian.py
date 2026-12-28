"""Verkleinert ein Marian-Modell (.npz, 32 Bit) auf 8 Bit für den Bergamot Translator.
Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later

    pip install numpy
    python tools/convert-marian.py model.npz.best-chrf.npz model.ensw.intgemm8.bin

So sind die Kiswahili-Modelle entstanden. Vorlagen (HPLT-Projekt, CC-BY-4.0):
    https://huggingface.co/HPLT/translate-en-sw-v1.0-hplt   Stand fe56d318bc9143c3697b57bad44e84c1a01cc975
    https://huggingface.co/HPLT/translate-sw-en-v1.0-hplt        Stand 0db0604b436e8bc921789b4aecd53b09682e799d
Das Ergebnis ist bei gleicher Vorlage immer Byte für Byte gleich. Es braucht "precision": "int8shiftAll" im Katalog.
"""
import re
import struct
import sys

import numpy as np

FLOAT32, INT8, INTGEMM8 = 0x0404, 0x0101, 0x4101
ALIGN = 256


def pad(data):
    return data + b"\0" * (-len(data) % ALIGN)


def pack(name, w):
    """Matrizen: 8 Bit, dahinter der Faktor. Alles andere bleibt, wie es ist."""
    if name.startswith("special:"):
        return INT8, w.shape, w.astype("i1").tobytes()
    if name == "Wemb" or re.search(r"_W[a-z0-9]?$", name):
        factor = np.float32(127) / np.abs(w).max()
        # Bergamot erwartet Matrizen gedreht, nur die Worttabelle nicht
        turned = w if name == "Wemb" else w.T
        small = np.clip(np.rint(turned.astype("<f4") * factor), -127, 127).astype("i1")
        return INTGEMM8, w.shape, pad(small.tobytes()) + pad(struct.pack("<f", factor)) if w.size % ALIGN == 0 else None
    return FLOAT32, w.shape, pad(w.astype("<f4").tobytes())


def convert(source, target):
    model = np.load(source)
    items = [(name, *pack(name, model[name])) for name in sorted(model.files)]
    if bad := [name for name, _, _, data in items if data is None]:
        raise SystemExit(f"Unerwartete Größe: {bad}")
    names = [name.encode() + b"\0" for name, *_ in items]
    head = struct.pack("<QQ", 1, len(items))
    head += b"".join(struct.pack("<QQQQ", len(n), kind, len(shape), len(data)) for n, (_, kind, shape, data) in zip(names, items))
    head += b"".join(names) + b"".join(struct.pack(f"<{len(shape)}i", *shape) for _, _, shape, _ in items)
    gap = -(len(head) + 8) % ALIGN
    with open(target, "wb") as f:
        f.write(head + struct.pack("<Q", gap) + b"\0" * gap)
        for *_, data in items:
            f.write(data)


if __name__ == "__main__":
    convert(sys.argv[1], sys.argv[2])
