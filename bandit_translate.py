#!/usr/bin/env python3
# -*- coding: utf-8 -*-
#
# Bandit Translate
# Copyright (C) 2026 ColdFro Games - https://coldfrogames.online
#
# This program is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation, either version 3 of the License, or
# (at your option) any later version. See the LICENSE file for details.
#
# SPDX-License-Identifier: GPL-3.0-or-later
"""
BANDIT TRANSLATE - kompaktes Offline-Uebersetzungsfenster im Spielautomaten-Look.

Text im PDF markieren -> Alt + Shift + Q  ->  Fenster mit Uebersetzung.
Alt + Shift + Q erneut -> Fenster verschwindet.

Enter       = uebersetzen        Shift+Enter = Zeilenumbruch
Esc         = ausblenden         Shift+Esc   = beenden
Hebel       = Vokabelrunde, Rechtsklick stellt die Rundenzeit um
"?"         = erklaert die Lautschrift und listet alle Tasten
Das Fenster laesst sich ueberall am Gehaeuse mit der Maus verschieben.

Engine Uebersetzung: Argos Translate (lokal).
Engine Lautschrift : eng-to-ipa (Englisch) + epitran (uebrige Sprachen).
                     Beides optional - fehlt es, bleibt die Lautschriftzeile leer.
                     pip install eng-to-ipa epitran
"""

import os
import re
import sys
import time
import queue
import random
import warnings
import threading
import tkinter as tk
import tkinter.font as tkfont

__version__ = "1.0"
COPYRIGHT = "\u00a9 2026 ColdFro Games"

# eng-to-ipa ist aelter und meldet beim ersten Import harmlose SyntaxWarnings
warnings.filterwarnings("ignore", category=SyntaxWarning)

try:
    import pyperclip
    from pynput import keyboard as pk
except ImportError as e:
    sys.exit(f"Fehlende Bibliothek: {e.name}\n\npip install pyperclip pynput")

try:
    from argostranslate import package as ap, translate as at
except ImportError as e:
    sys.exit(f"Argos Translate oder eine Abhaengigkeit fehlt: {e.name}\n\n"
             "pip install argostranslate")
except Exception:
    import traceback
    traceback.print_exc()
    sys.exit("\nArgos laesst sich nicht laden - Versionskonflikt in der\n"
             "Kette argostranslate -> spaCy -> typer.\n\n"
             "Haeufigste Ursache: typer ist ZU ALT. spaCy ruft\n"
             "typer.Typer(..., rich_markup_mode=...) auf, und diesen\n"
             "Parameter gibt es erst ab typer 0.6.0.\n\n"
             "Behebung der Reihe nach probieren:\n"
             "  1) pip install -U typer spacy argostranslate\n"
             "  2) Versionen ansehen:  pip list\n"
             "     (auf typer, click, spacy und weasel achten)\n"
             "  3) saubere venv anlegen - loest es praktisch immer\n"
             "     (Anleitung in der README)\n")

# Lautschrift ist optional - das Programm laeuft auch ohne.
try:
    import eng_to_ipa as _eng_ipa
except Exception:
    _eng_ipa = None
try:
    import epitran as _epitran
except Exception:
    _epitran = None

# ---------------------------------------------------------------- Einstellungen
W, H = 400, 196                       # Fenstergroesse (vorher 420 x 240)
SRC_DEF, DST_DEF = "ENGLISCH", "DEUTSCH"

ROUND_WORDS = 10                      # Woerter pro Hebelrunde
ROUND_TIMES = (60, 90, 120, 30, 45)   # Rechtsklick auf den Hebel schaltet durch
IPA_WORDS = 6                         # so viele Woerter werden umgeschrieben
IPA_SIDE = 18                         # Zeichen je Sprache in der Lautschriftzeile

LANGS = {
    "ENGLISCH": "en", "DEUTSCH": "de", "FRANZOESISCH": "fr", "SPANISCH": "es",
    "ITALIENISCH": "it", "PORTUGIESISCH": "pt", "NIEDERLAENDISCH": "nl",
    "POLNISCH": "pl", "TUERKISCH": "tr", "RUSSISCH": "ru", "SCHWEDISCH": "sv",
    "JAPANISCH": "ja", "CHINESISCH": "zh",
}

F = {"ui": "TkDefaultFont", "mono": "TkFixedFont", "title": "TkDefaultFont"}


def pick_fonts():
    """Erst nach dem Start von Tk moeglich - fragt die installierten Schriften ab."""
    have = set(tkfont.families())
    for key, names in FONT_CHOICES.items():
        F[key] = next((n for n in names if n in have), F[key])


PAL = dict(cab="#071537", cab_lo="#04102a", panel="#0d2456", bezel="#7f9ad6",
           glass="#061430", txt="#e8f2ff", neon="#35e4ff", gold="#ffcf4d",
           red="#ff3b5c", dim="#1b3a74", chrome="#b9c7e6")

# Schriften: die erste, die auf dem System vorhanden ist, wird genommen
FONT_CHOICES = {
    "ui":    ["Segoe UI", "DejaVu Sans", "Helvetica", "Arial"],
    "mono":  ["Consolas", "DejaVu Sans Mono", "Menlo", "Courier New", "Courier"],
    "title": ["Arial Black", "DejaVu Sans", "Helvetica", "Arial"],
}

WORD_POOL = [
    "water", "house", "tree", "friend", "book", "city", "light", "night", "day",
    "hand", "bread", "milk", "dog", "cat", "bird", "fish", "door", "window",
    "table", "chair", "street", "river", "mountain", "sea", "sun", "moon",
    "star", "cloud", "rain", "snow", "wind", "fire", "earth", "stone", "flower",
    "grass", "forest", "field", "road", "bridge", "church", "school", "market",
    "shop", "money", "work", "time", "year", "month", "week", "hour", "minute",
    "child", "woman", "man", "family", "mother", "father", "brother", "sister",
    "head", "heart", "eye", "ear", "mouth", "foot", "arm", "body", "voice",
    "word", "name", "language", "question", "answer", "story", "song", "music",
    "picture", "color", "white", "black", "red", "green", "blue", "yellow",
    "big", "small", "long", "short", "new", "old", "young", "good", "bad",
    "warm", "cold", "fast", "slow", "strong", "weak", "happy", "easy", "hard",
    "to go", "to come", "to see", "to hear", "to speak", "to read", "to write",
    "to eat", "to drink", "to sleep", "to work", "to play", "to run", "to walk",
    "to buy", "to sell", "to open", "to close", "to love", "to help",
]

STOPWORDS = r"\b(der|die|das|dem|den|des|ein|eine|einen|einem|einer|zum|zur|" \
            r"the|a|an|to|el|la|los|las|le|les|un|une|il|lo|de|zu)\b"

if sys.platform.startswith("win"):
    Q_VK = {0x51}
elif sys.platform == "darwin":
    Q_VK = {12}
else:
    Q_VK = {0x51, 0x71}

MARKER = "​​BANDIT​"


# ---------------------------------------------------------------- Textwerkzeuge
def clean_pdf_text(t: str) -> str:
    """Harte Zeilenumbrueche und Silbentrennung aus PDF-Text entfernen."""
    t = t.replace("\r", "")
    t = re.sub(r"(\w)-\n(\w)", r"\1\2", t)
    t = re.sub(r"\n{2,}", " ", t)
    t = re.sub(r"[ \t]*\n[ \t]*", " ", t)
    t = t.replace(" ", "\n\n")
    return re.sub(r"[ \t]{2,}", " ", t).strip()


def chunk_text(t: str, limit: int = 1800):
    """Text in handliche Bloecke zerlegen, moeglichst an Absatz- und Wortgrenzen."""
    parts, cur = [], ""
    for para in t.split("\n\n"):
        if len(cur) + len(para) + 2 <= limit:
            cur += ("\n\n" if cur else "") + para
        else:
            if cur:
                parts.append(cur)
            while len(para) > limit:
                cut = para.rfind(" ", 0, limit)
                if cut <= 0:
                    cut = limit
                parts.append(para[:cut])
                para = para[cut:].lstrip()
            cur = para
    if cur:
        parts.append(cur)
    return parts


def normalize(s: str) -> str:
    """Antwort auf das Wesentliche eindampfen: Kleinschreibung, keine Artikel."""
    s = s.lower().strip()
    s = re.sub(r"[^\w\s]", " ", s, flags=re.UNICODE)
    s = re.sub(STOPWORDS, " ", s)
    return re.sub(r"\s+", " ", s).strip()


def answer_matches(user: str, expected: str) -> bool:
    """Grosszuegig vergleichen - die Engine liefert oft mehrere Varianten."""
    u, e = normalize(user), normalize(expected)
    if not u or not e:
        return False
    if u == e:
        return True
    parts = {p for p in re.split(r"[\s/,;]+", e) if len(p) > 2}
    return u in parts


# ---------------------------------------------------------------- Lautschrift
class Phonetics:
    """IPA-Umschrift, rein lokal. Englisch per Woerterbuch, Rest per Regelwerk."""

    EPI = {"de": "deu-Latn", "fr": "fra-Latn", "es": "spa-Latn",
           "it": "ita-Latn", "pt": "por-Latn", "nl": "nld-Latn",
           "pl": "pol-Latn", "tr": "tur-Latn", "ru": "rus-Cyrl",
           "sv": "swe-Latn"}

    def __init__(self):
        self.lock = threading.Lock()
        self.cache = {}

    def supports(self, code):
        if code == "en":
            return _eng_ipa is not None
        return _epitran is not None and code in self.EPI

    def engines(self):
        out = []
        out.append("Englisch: " + ("eng-to-ipa aktiv" if _eng_ipa else "FEHLT"))
        out.append("Uebrige : " + ("epitran aktiv" if _epitran else "FEHLT"))
        return out

    def ipa(self, text, code, words=IPA_WORDS):
        """Nur die ersten Woerter - eine ganze Seite in Lautschrift hilft keinem."""
        toks = text.split()
        if not toks:
            return ""
        cut = len(toks) > words
        snippet = " ".join(toks[:words])
        try:
            if code == "en":
                if _eng_ipa is None:
                    return ""
                res = _eng_ipa.convert(snippet)
            else:
                name = self.EPI.get(code)
                if name is None or _epitran is None:
                    return ""
                with self.lock:
                    eng = self.cache.get(name)
                    if eng is None:
                        eng = _epitran.Epitran(name)   # erster Aufruf ~2 s
                        self.cache[name] = eng
                res = eng.transliterate(snippet)
        except Exception:
            return ""
        res = res.strip()
        return (res + " ...") if (res and cut) else res

    @staticmethod
    def _fit(s, width=IPA_SIDE):
        """Es ist nur eine Zeile - was nicht passt, wird gekappt."""
        s = s.strip()
        return s if len(s) <= width else s[:width - 1].rstrip() + "…"

    def line(self, src_text, src, dst_text, dst):
        bits = []
        a = self._fit(self.ipa(src_text, src))
        b = self._fit(self.ipa(dst_text, dst))
        if a:
            bits.append(f"{src.upper()}  {a}")
        if b:
            bits.append(f"{dst.upper()}  {b}")
        return "  ·  ".join(bits)


PHON = Phonetics()


def clipboard_ok():
    """Unter Linux braucht pyperclip xclip oder xsel - ohne geht nichts."""
    try:
        pyperclip.paste()
        return True
    except Exception:
        return False


def clipboard_hint():
    # Statuszeile fasst 26 Zeichen
    if sys.platform.startswith("linux"):
        return "xclip fehlt - siehe readme"
    return "zwischenablage gesperrt"

HELP_TEXT = """LAUTSCHRIFT (IPA)

Das Internationale Phonetische Alphabet notiert, wie
ein Wort klingt - nicht, wie es geschrieben wird. Jedes
Zeichen steht fuer genau einen Laut. Darum wird aus
"house" haʊs und aus "Wasser" ˈvasɐ.

SO LIEST DU DIE ZEILE
  EN  ˈwɔtər      ·      DE  ˈvasɐ
  Links die Quellsprache, rechts das Ergebnis.
  Drei Punkte am Ende heissen: der Text war laenger,
  umgeschrieben wurden nur die ersten Woerter.

DIE WICHTIGSTEN ZEICHEN
  ˈ   Hauptbetonung, steht VOR der betonten Silbe
      ˈvasɐ  =  WAS-ser
  ˌ   Nebenbetonung, schwaecher als ˈ
  ː   der Laut davor wird lang gesprochen
      hʉːs  =  huus
  ə   unbetontes, dumpfes e wie in "bitte"
  ɐ   dunkles a, deutsches -er am Ende ("Wasser")
  ŋ   ng wie in "Ding"
  ʃ   sch wie in "Schule"
  ʒ   weiches sch wie in "Journal"
  ç   ich-Laut wie in "ich"
  x   ach-Laut wie in "Bach"
  θ ð englisches th: "think" und "this"
  æ   offenes a wie in engl. "cat"
  ɔ   offenes o wie in engl. "water"
  ɪ ʊ kurze, lockere Varianten von i und u
  ʌ   kurzes u-a wie in engl. "cup"
  ̃   Tilde ueber dem Zeichen = Nasal,
      franz. "maison"  =  mɛzɔ̃
  ̯   kleiner Bogen = Teil eines Doppellauts,
      dt. "Haus"  =  haʊ̯s

WOHER DIE UMSCHRIFT KOMMT
  Englisch wird in einem Aussprachewoerterbuch
  nachgeschlagen. Die uebrigen Sprachen rechnet ein
  Regelwerk aus der Schreibweise aus. Regeln sind gut,
  aber nicht unfehlbar - bei Fremdwoertern und
  Eigennamen liegen sie manchmal daneben. Betonungs-
  zeichen gibt es dort nicht, die Zeile ist eine
  Naeherung zum Mitlesen.

  Ein * hinter einem englischen Wort heisst: steht
  nicht im Woerterbuch, die Umschrift ist geraten.

  Japanisch und Chinesisch werden nicht unterstuetzt.

TASTEN
  Alt + Shift + Q   Fenster ein- und ausblenden,
                    markierten Text uebernehmen
  Enter             uebersetzen / Antwort abschicken
  Shift + Enter     Zeilenumbruch im Eingabefeld
  Strg + Enter      uebersetzen
  Esc               ausblenden, bricht eine Runde ab
  Shift + Esc       beenden

  Hebel linke Maustaste    Vokabelrunde starten
  Hebel rechte Maustaste   Rundenzeit umstellen
  Gehaeuse ziehen          Fenster verschieben

\u00a9 2026 ColdFro Games  \u00b7  coldfrogames.online
Freie Software unter der GNU GPL v3.
"""


# ------------------------------------------------------------- lokale Engine
class Offline:
    """Argos Translate mit automatischer Paketinstallation (einmalig online)."""

    def __init__(self):
        self.lock = threading.Lock()
        self.index = False

    @staticmethod
    def _have():
        return {(p.from_code, p.to_code) for p in ap.get_installed_packages()}

    def _load_index(self):
        """Paketliste einmal pro Sitzung holen.

        Argos meldet einen Netzfehler hier nur auf der Konsole und laeuft danach
        beim Lesen der fehlenden Liste in eine Endlosschleife. Deshalb pruefen
        wir selbst, ob die Liste wirklich angekommen ist.
        """
        if self.index:
            return
        ap.update_package_index()
        try:
            from argostranslate import settings as aset
            have_index = os.path.exists(aset.local_package_index)
        except Exception:
            have_index = True
        if not have_index:
            raise RuntimeError("keine Verbindung. Ein neues Sprachpaket muss einmal "
                               "mit Internet geladen werden, danach geht es offline.")
        self.index = True

    def _install(self, a, b):
        if (a, b) in self._have():
            return True
        self._load_index()
        try:
            pkg = next((p for p in ap.get_available_packages()
                        if p.from_code == a and p.to_code == b), None)
            if pkg is None:
                return False
            ap.install_from_path(pkg.download())
        except RecursionError:
            raise RuntimeError("Paketliste fehlt. Einmal mit Internet uebersetzen, "
                               "danach geht es offline.")
        except Exception as ex:
            raise RuntimeError(f"download {a}->{b} fehlgeschlagen: {ex}")
        return True

    @staticmethod
    def _run(text, a, b):
        if hasattr(at, "translate"):
            return at.translate(text, a, b)
        langs = at.get_installed_languages()
        s = next(l for l in langs if l.code == a)
        d = next(l for l in langs if l.code == b)
        return s.get_translation(d).translate(text)

    def ensure(self, src, dst, note):
        with self.lock:
            if (src, dst) in self._have():
                return
            note("lade sprachpaket ...")
            if self._install(src, dst):
                return
            if self._install(src, "en") and self._install("en", dst):
                return
            raise RuntimeError(f"kein paket fuer {src} -> {dst}")

    def translate(self, text, src, dst, note):
        if src == dst:
            return text
        self.ensure(src, dst, note)
        try:
            return self._run(text, src, dst)
        except Exception:
            if "en" in (src, dst):
                raise
            return self._run(self._run(text, src, "en"), "en", dst)


# --------------------------------------------------------------- Tastenwaechter
class Hotkey:
    """Alt + Shift + Q, layoutunabhaengig ueber Virtual-Key-Code."""

    ALT = {pk.Key.alt, pk.Key.alt_l, pk.Key.alt_r, pk.Key.alt_gr}
    SHIFT = {pk.Key.shift, pk.Key.shift_l, pk.Key.shift_r}

    def __init__(self, callback):
        self.cb = callback
        self.alt = self.shift = False
        self.armed = True
        pk.Listener(on_press=self._press, on_release=self._release,
                    daemon=True).start()

    @staticmethod
    def _is_q(key):
        ch = getattr(key, "char", None)
        if ch and ch.lower() == "q":
            return True
        return getattr(key, "vk", None) in Q_VK

    def _press(self, key):
        if key in self.ALT:
            self.alt = True
        elif key in self.SHIFT:
            self.shift = True
        elif self.alt and self.shift and self._is_q(key) and self.armed:
            self.armed = False
            self.cb()

    def _release(self, key):
        if key in self.ALT:
            self.alt = False
        elif key in self.SHIFT:
            self.shift = False
        elif self._is_q(key):
            self.armed = True

    def idle(self):
        return not (self.alt or self.shift)


# ---------------------------------------------------------------- Oberflaeche
class Bandit:
    def __init__(self):
        self.q = queue.Queue()
        self.engine = Offline()
        self.visible = False
        self.busy = False
        self.placed = False

        self.lamps = []
        self.lever = []
        self.lamp_job = None
        self.game = None
        self.help = None
        self.round_secs = ROUND_TIMES[0]
        self.round_no = 0
        self._drag = None

        self.root = tk.Tk()
        pick_fonts()
        self.root.title("Bandit Translate")
        self.root.overrideredirect(True)
        self.root.attributes("-topmost", True)
        self.root.configure(bg=PAL["cab_lo"])
        self.root.geometry(f"{W}x{H}")
        self.root.withdraw()

        self.c = tk.Canvas(self.root, width=W, height=H, bg=PAL["cab_lo"],
                           highlightthickness=0)
        self.c.pack(fill="both", expand=True)
        self._build()

        self.root.bind("<Escape>", lambda e: self.on_escape())
        self.root.bind("<Shift-Escape>", lambda e: self.quit())
        self.root.after(80, self._poll)
        self.keys = Hotkey(lambda: self.q.put(("toggle", None)))

    # ------------------------------------------------------------ Zeichenhilfen
    def rrect(self, x1, y1, x2, y2, r=8, canvas=None, **kw):
        c = canvas or self.c
        pts = [x1+r, y1, x2-r, y1, x2, y1, x2, y1+r, x2, y2-r, x2, y2,
               x2-r, y2, x1+r, y2, x1, y2, x1, y2-r, x1, y1+r, x1, y1]
        return c.create_polygon(pts, smooth=True, **kw)

    def chip(self, x, y, w, label, cmd, h=16, tag=None):
        tag = tag or f"c{x}"
        self.rrect(x, y, x+w, y+h, 5, fill=PAL["dim"],
                   outline=PAL["bezel"], width=1, tags=(tag, "nodrag"))
        size = 7 if F["ui"] == "Segoe UI" else 6   # andere Schriften laufen breiter
        self.c.create_text(x+w/2, y+h/2, text=label, fill=PAL["txt"],
                           font=(F["ui"], size, "bold"), tags=(tag, "nodrag"))
        self.c.tag_bind(tag, "<Button-1>", lambda e: self._tap(cmd))

    @staticmethod
    def _tap(cmd):
        cmd()
        return "break"

    def dropdown(self, x, y, w, var):
        om = tk.OptionMenu(self.root, var, *LANGS.keys())
        om.configure(bg=PAL["dim"], fg=PAL["gold"], activebackground=PAL["panel"],
                     activeforeground=PAL["gold"], bd=0, highlightthickness=0,
                     font=(F["ui"], 8, "bold"), relief="flat", anchor="center",
                     indicatoron=0, cursor="hand2")
        om["menu"].configure(bg=PAL["panel"], fg=PAL["txt"], bd=0,
                             activebackground=PAL["neon"],
                             activeforeground=PAL["cab"], font=(F["ui"], 8))
        self.c.create_window(x, y, window=om, width=w, height=18, anchor="nw")

    def textbox(self, x, y, w, h, color, size=9, pady=3):
        t = tk.Text(self.root, bg=PAL["glass"], fg=color, bd=0,
                    highlightthickness=0, wrap="word", padx=5, pady=pady,
                    insertbackground=PAL["neon"], selectbackground=PAL["dim"],
                    font=(F["mono"], size), spacing3=1)
        self.c.create_window(x, y, window=t, width=w, height=h, anchor="nw")
        return t

    # ------------------------------------------------------------------ Aufbau
    def _build(self):
        c = self.c
        self.rrect(5, 5, 352, 191, 10, fill=PAL["cab"], outline=PAL["bezel"], width=2)
        self.rrect(8, 8, 349, 188, 8, fill=PAL["cab"], outline=PAL["dim"], width=1)

        # Lampenleiste
        for i in range(8):
            x = 24 + i * 42
            self.lamps.append(
                c.create_oval(x-3, 5, x+3, 11,
                              fill=PAL["neon"] if i % 2 else PAL["gold"], outline=""))

        # Marquee
        self.rrect(12, 13, 345, 31, 7, fill=PAL["panel"], outline=PAL["gold"], width=2)
        c.create_text(178, 22, text="B A N D I T   T R A N S L A T E",
                      fill=PAL["gold"], font=(F["title"], 8))

        # Sprachkoepfe
        self.src = tk.StringVar(value=SRC_DEF)
        self.dst = tk.StringVar(value=DST_DEF)
        self.dropdown(12, 35, 155, self.src)
        self.dropdown(190, 35, 155, self.dst)
        c.create_text(178, 44, text="⇄", fill=PAL["neon"],
                      font=(F["ui"], 10, "bold"), tags=("swap", "nodrag"))
        c.tag_bind("swap", "<Button-1>", lambda e: self._tap(self.swap))

        # Walzenfenster
        for x1, x2 in ((12, 174), (182, 345)):
            self.rrect(x1, 55, x2, 129, 7, fill=PAL["bezel"], outline="")
            self.rrect(x1+3, 58, x2-3, 126, 5, fill=PAL["glass"], outline=PAL["neon"])
        self.inp = self.textbox(18, 60, 150, 64, PAL["txt"])
        self.out = self.textbox(188, 60, 150, 64, PAL["gold"])

        self.inp.bind("<Return>", self._on_return)
        self.inp.bind("<KP_Enter>", self._on_return)
        self.inp.bind("<Shift-Return>", lambda e: None)
        self.inp.bind("<Control-Return>", self._on_return)

        # Lautschriftzeile
        self.rrect(12, 130, 324, 150, 6, fill=PAL["glass"], outline=PAL["neon"])
        self.phon = self.textbox(15, 132, 306, 16, PAL["neon"], size=8, pady=0)
        self.phon.configure(cursor="arrow")
        self.chip(328, 130, 18, "?", self.show_help, h=20, tag="helpbtn")

        # Bedienleiste
        self.led = c.create_oval(14, 158, 22, 166, fill=PAL["neon"], outline="")
        self.stat = c.create_text(26, 162, anchor="w", text="BEREIT",
                                  fill=PAL["txt"], font=(F["mono"], 7))
        self.chip(150, 154, 76, "UEBERSETZEN", self.translate_now)
        self.chip(230, 154, 56, "KOPIEREN", self.to_clipboard)
        self.chip(290, 154, 24, "ESC", self.hide)
        self.chip(318, 154, 18, "X", self.quit)

        # Copyright-Plakette
        c.create_text(178, 180, text=f"{COPYRIGHT}  \u00b7  v{__version__}",
                      fill=PAL["chrome"], font=(F["ui"], 6))

        # Hebel
        self.rrect(356, 138, 384, 166, 7, fill=PAL["panel"], outline=PAL["bezel"])
        self.lever.append(
            c.create_line(370, 94, 370, 148, width=5, fill=PAL["chrome"],
                          capstyle="round", tags=("lever", "nodrag")))
        self.lever.append(
            c.create_oval(359, 82, 381, 104, fill=PAL["red"],
                          outline=PAL["gold"], width=2, tags=("lever", "nodrag")))
        self.lever.append(
            c.create_oval(363, 86, 369, 92, fill="#ff93a6", outline="",
                          tags=("lever", "nodrag")))
        c.tag_bind("lever", "<Button-1>", lambda e: self._tap(self.game_start))
        c.tag_bind("lever", "<Button-3>", lambda e: self._tap(self.cycle_time))

        c.bind("<Button-1>", self._dstart)
        c.bind("<B1-Motion>", self._dmove)

        self.set_phon("")
        if not clipboard_ok():
            self.status(clipboard_hint(), PAL["red"])

    # ------------------------------------------------------------- Fensterzug
    def _dstart(self, e):
        cur = self.c.find_withtag("current")
        if cur and "nodrag" in self.c.gettags(cur[0]):
            self._drag = None
            return
        self._drag = (e.x_root, e.y_root, self.root.winfo_x(), self.root.winfo_y())

    def _dmove(self, e):
        if not self._drag:
            return
        x0, y0, wx, wy = self._drag
        self.root.geometry(f"+{wx + e.x_root - x0}+{wy + e.y_root - y0}")

    # ------------------------------------------------------------- Hilfefenster
    def show_help(self):
        if self.help is not None and self.help.winfo_exists():
            self.help.deiconify()
            self.help.lift()
            return
        hw, hh = 330, 330
        t = tk.Toplevel(self.root)
        self.help = t
        t.overrideredirect(True)
        t.attributes("-topmost", True)
        t.configure(bg=PAL["cab_lo"])
        sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
        x = self.root.winfo_x() + W + 8
        if x + hw > sw:                       # rechts kein Platz -> links daneben
            x = max(0, self.root.winfo_x() - hw - 8)
        y = min(max(10, self.root.winfo_y() - (hh - H) // 2), max(0, sh - hh - 10))
        t.geometry(f"{hw}x{hh}+{x}+{y}")

        hc = tk.Canvas(t, width=hw, height=hh, bg=PAL["cab_lo"], highlightthickness=0)
        hc.pack(fill="both", expand=True)
        self.rrect(4, 4, hw-4, hh-4, 10, canvas=hc,
                   fill=PAL["cab"], outline=PAL["bezel"], width=2)
        self.rrect(10, 10, hw-10, 30, 6, canvas=hc,
                   fill=PAL["panel"], outline=PAL["gold"], width=1)
        hc.create_text(hw/2 - 10, 20, text="L A U T S C H R I F T",
                       fill=PAL["gold"], font=(F["title"], 8))

        box = tk.Text(t, bg=PAL["glass"], fg=PAL["txt"], bd=0, highlightthickness=0,
                      wrap="word", padx=8, pady=6, font=(F["mono"], 8),
                      spacing3=1, selectbackground=PAL["dim"])
        hc.create_window(10, 36, window=box, width=hw-20, height=hh-72, anchor="nw")
        box.insert("1.0", HELP_TEXT + "\nENGINES\n  " + "\n  ".join(PHON.engines()))
        box.configure(state="disabled")

        self.rrect(10, hh-30, 80, hh-10, 5, canvas=hc, fill=PAL["dim"],
                   outline=PAL["bezel"], tags="hclose")
        hc.create_text(45, hh-20, text="SCHLIESSEN", fill=PAL["txt"],
                       font=(F["ui"], 7, "bold"), tags="hclose")
        hc.tag_bind("hclose", "<Button-1>", lambda e: self.close_help())
        hc.create_text(hw-12, hh-20, anchor="e", text=f"{COPYRIGHT}  \u00b7  ESC",
                       fill=PAL["dim"], font=(F["ui"], 7))

        drag = {}

        def start(e):
            drag["d"] = (e.x_root, e.y_root, t.winfo_x(), t.winfo_y())

        def move(e):
            if "d" not in drag:
                return
            x0, y0, wx, wy = drag["d"]
            t.geometry(f"+{wx + e.x_root - x0}+{wy + e.y_root - y0}")

        hc.bind("<Button-1>", start)
        hc.bind("<B1-Motion>", move)
        t.bind("<Escape>", lambda e: self.close_help())
        t.focus_force()

    def close_help(self):
        if self.help is not None and self.help.winfo_exists():
            self.help.destroy()
        self.help = None

    # ---------------------------------------------------------------- Lampen
    def _lamps_idle(self):
        for i, lamp in enumerate(self.lamps):
            self.c.itemconfig(lamp, fill=PAL["neon"] if i % 2 else PAL["gold"])

    def _lamps_chase(self, frames, a, b, step=0):
        """Blau-gelbes Lauflicht ueber die Lampenleiste."""
        if self.lamp_job:
            self.root.after_cancel(self.lamp_job)
            self.lamp_job = None
        if step >= frames:
            self._lamps_idle()
            return
        for i, lamp in enumerate(self.lamps):
            self.c.itemconfig(lamp, fill=a if (i + step) % 2 else b)
        self.lamp_job = self.root.after(
            90, lambda: self._lamps_chase(frames, a, b, step + 1))

    def lamps_win(self):
        self._lamps_chase(10, PAL["neon"], PAL["gold"])

    def lamps_miss(self, step=0):
        if self.lamp_job:
            self.root.after_cancel(self.lamp_job)
            self.lamp_job = None
        if step >= 4:
            self._lamps_idle()
            return
        col = PAL["red"] if step % 2 == 0 else PAL["dim"]
        for lamp in self.lamps:
            self.c.itemconfig(lamp, fill=col)
        self.lamp_job = self.root.after(110, lambda: self.lamps_miss(step + 1))

    def lever_pull(self):
        for item in self.lever:
            self.c.move(item, 0, 12)
        self.root.after(160, lambda: [self.c.move(i, 0, -12) for i in self.lever])

    # ---------------------------------------------------------------- Aktionen
    def status(self, text, color=None):
        self.c.itemconfig(self.stat, text=text.upper()[:26])
        self.c.itemconfig(self.led, fill=color or PAL["neon"])

    def set_phon(self, line):
        self.phon.delete("1.0", "end")
        if line:
            self.phon.insert("1.0", line)
            self.phon.configure(fg=PAL["neon"])
        else:
            self.phon.insert("1.0", "lautschrift - \"?\" erklaert die zeichen")
            self.phon.configure(fg=PAL["dim"])

    def swap(self):
        a, b = self.src.get(), self.dst.get()
        self.src.set(b)
        self.dst.set(a)
        txt = self.out.get("1.0", "end").strip()
        if txt and not self.game:
            self.inp.delete("1.0", "end")
            self.inp.insert("1.0", txt)

    def to_clipboard(self):
        try:
            pyperclip.copy(self.out.get("1.0", "end").strip())
        except Exception:
            self.status(clipboard_hint(), PAL["red"])
            return
        self.status("kopiert", PAL["gold"])

    def set_input(self, text):
        self.inp.delete("1.0", "end")
        self.inp.insert("1.0", clean_pdf_text(text))

    def _on_return(self, _event=None):
        """Enter beendet den Satz und uebersetzt, Shift+Enter bleibt Umbruch."""
        if self.game:
            self.game_submit()
        else:
            self.translate_now()
        return "break"

    def on_escape(self):
        if self.game:
            self.game_end(aborted=True)
        else:
            self.hide()

    def translate_now(self):
        if self.game:
            self.status("runde laeuft - esc bricht ab", PAL["gold"])
            return
        if self.busy:
            return
        text = self.inp.get("1.0", "end").strip()
        if not text:
            self.status("kein text markiert", PAL["red"])
            return
        self.busy = True
        self.out.delete("1.0", "end")
        self.status("uebersetze lokal ...", PAL["gold"])
        threading.Thread(target=self._work,
                         args=(text, LANGS[self.src.get()], LANGS[self.dst.get()]),
                         daemon=True).start()

    def _work(self, text, src, dst):
        note = lambda m: self.q.put(("note", m))
        try:
            parts = chunk_text(text)
            done = []
            for i, p in enumerate(parts, 1):
                if len(parts) > 1:
                    note(f"block {i}/{len(parts)} ...")
                done.append(self.engine.translate(p, src, dst, note))
            full = "\n\n".join(done)
            self.q.put(("ok", (full, PHON.line(text, src, full, dst))))
        except Exception as ex:
            self.q.put(("err", f"Fehler: {ex}"))

    # ------------------------------------------------------------ Vokabelrunde
    def cycle_time(self):
        if self.game:
            return
        i = (ROUND_TIMES.index(self.round_secs) + 1) % len(ROUND_TIMES)
        self.round_secs = ROUND_TIMES[i]
        self.status(f"runde {ROUND_WORDS} woerter / {self.round_secs}s", PAL["gold"])

    def game_start(self):
        if self.game or self.busy:
            return
        self.lever_pull()
        self.show()
        self.busy = True
        self.out.delete("1.0", "end")
        self.out.insert("1.0", "RUNDE WIRD\nVORBEREITET ...")
        self.status("runde wird geladen ...", PAL["gold"])
        # Tk-Variablen nur im Hauptthread lesen
        src, dst = LANGS[self.src.get()], LANGS[self.dst.get()]
        threading.Thread(target=self._game_prepare, args=(src, dst),
                         daemon=True).start()

    def _game_prepare(self, src, dst):
        note = lambda m: self.q.put(("note", m))
        try:
            if src == dst:
                raise RuntimeError("quelle und ziel sind gleich")
            items = []
            for n, w in enumerate(random.sample(WORD_POOL, ROUND_WORDS), 1):
                note(f"wort {n}/{ROUND_WORDS} ...")
                prompt = w if src == "en" else self.engine.translate(w, "en", src, note)
                answer = w if dst == "en" else self.engine.translate(w, "en", dst, note)
                prompt = prompt.strip()
                items.append((prompt, answer.strip(), PHON.ipa(prompt, src)))
            self.q.put(("game", (items, src)))
        except Exception as ex:
            self.q.put(("err", f"Runde nicht moeglich: {ex}"))

    def game_begin(self, items, src):
        self.round_no += 1
        self.game = dict(items=items, i=0, hits=0, wait=False, src=src,
                         no=self.round_no, end=time.time() + self.round_secs)
        self.inp.delete("1.0", "end")
        self.inp.focus_set()
        self.game_show()
        self.game_tick()

    def game_show(self):
        g = self.game
        if not g:
            return
        prompt, _, pipa = g["items"][g["i"]]
        self.out.delete("1.0", "end")
        self.out.insert("1.0", f"WORT {g['i'] + 1}/{len(g['items'])}"
                               f"   TREFFER {g['hits']}\n{'-' * 20}\n\n  {prompt}")
        self.set_phon(f"{g['src'].upper()}  {pipa}" if pipa else "")

    def game_tick(self, no=None):
        g = self.game
        if not g or (no is not None and g["no"] != no):
            return
        left = int(g["end"] - time.time())
        if left <= 0:
            self.game_end()
            return
        self.status(f"zeit {left:>3}s  treffer {g['hits']}/{ROUND_WORDS}",
                    PAL["gold"] if left > 10 else PAL["red"])
        self.root.after(200, lambda n=g["no"]: self.game_tick(n))

    def game_submit(self):
        g = self.game
        if not g or g["wait"]:
            return
        user = self.inp.get("1.0", "end").strip()
        self.inp.delete("1.0", "end")
        if not user:
            return
        _, answer, _ = g["items"][g["i"]]
        if answer_matches(user, answer):
            g["hits"] += 1
            self.lamps_win()
            self.game_next()
        else:
            g["wait"] = True
            self.lamps_miss()
            self.out.delete("1.0", "end")
            self.out.insert("1.0", f"FALSCH\n{'-' * 20}\nrichtig:\n  {answer}")
            self.root.after(1100, lambda n=g["no"]: self.game_next(n))

    def game_next(self, no=None):
        g = self.game
        if not g or (no is not None and g["no"] != no):
            return
        g["wait"] = False
        g["i"] += 1
        if g["i"] >= len(g["items"]) or time.time() >= g["end"]:
            self.game_end()
            return
        self.game_show()

    def game_end(self, aborted=False):
        g = self.game
        self.game = None
        if not g:
            return
        hits = g["hits"]
        self.out.delete("1.0", "end")
        self.set_phon("")
        if aborted:
            self.out.insert("1.0", f"ABGEBROCHEN\n{'-' * 20}\n  {hits} / {ROUND_WORDS}")
            self.status("runde abgebrochen", PAL["red"])
            self._lamps_idle()
            return
        self.out.insert("1.0", f"ERGEBNIS\n{'-' * 20}\n  {hits} / {ROUND_WORDS}\n\n"
                               f"HEBEL = NEUE RUNDE")
        self.status(f"ergebnis {hits}/{ROUND_WORDS}",
                    PAL["gold"] if hits * 2 >= ROUND_WORDS else PAL["red"])
        if hits:
            self._lamps_chase(4 + hits * 2, PAL["neon"], PAL["gold"])
        else:
            self._lamps_idle()

    # ------------------------------------------------------- Auswahl einsammeln
    def _capture(self):
        if not clipboard_ok():
            self.q.put(("noclip", None))
            return
        for _ in range(40):
            if self.keys.idle():
                break
            time.sleep(0.025)
        time.sleep(0.06)
        try:
            old = pyperclip.paste()
        except Exception:
            old = ""
        try:
            pyperclip.copy(MARKER)
        except Exception:
            pass
        ctl = pk.Controller()
        with ctl.pressed(pk.Key.ctrl):
            ctl.press("c")
            ctl.release("c")
        got = ""
        for _ in range(40):
            time.sleep(0.03)
            try:
                cur = pyperclip.paste()
            except Exception:
                cur = ""
            if cur and cur != MARKER:
                got = cur
                break
        if not got:
            try:
                pyperclip.copy(old)
            except Exception:
                pass
        self.q.put(("text", got))

    def _poll(self):
        try:
            while True:
                kind, data = self.q.get_nowait()
                if kind == "toggle":
                    if self.visible:
                        self.hide()
                    else:
                        threading.Thread(target=self._capture, daemon=True).start()
                elif kind == "text":
                    self.show()
                    if self.game:
                        continue
                    if data.strip():
                        self.set_input(data)
                        self.translate_now()
                    else:
                        self.status("nichts markiert", PAL["red"])
                elif kind == "noclip":
                    self.show()
                    self.status(clipboard_hint(), PAL["red"])
                elif kind == "note":
                    if not self.game:
                        self.status(data, PAL["gold"])
                elif kind == "game":
                    self.busy = False
                    self.game_begin(*data)
                elif kind == "ok":
                    self.busy = False
                    if self.game:
                        continue
                    full, phon = data
                    self.out.delete("1.0", "end")
                    self.out.insert("1.0", full)
                    self.set_phon(phon)
                    self.status("fertig", PAL["gold"])
                elif kind == "err":
                    self.busy = False
                    if self.game:
                        continue
                    self.out.delete("1.0", "end")
                    self.out.insert("1.0", data)
                    self.set_phon("")
                    self.status("fehlfunktion", PAL["red"])
        except queue.Empty:
            pass
        self.root.after(80, self._poll)

    # ----------------------------------------------------------------- Fenster
    def show(self):
        if not self.placed:
            sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
            self.root.geometry(f"{W}x{H}+{(sw-W)//2}+{sh-H-80}")
            self.placed = True
        self.root.deiconify()
        self.root.lift()
        self.root.attributes("-topmost", True)
        self.root.focus_force()
        self.inp.focus_set()
        self.visible = True

    def hide(self):
        self.close_help()
        self.root.withdraw()
        self.visible = False

    def quit(self):
        try:
            self.root.destroy()
        except Exception:
            pass
        os._exit(0)

    def run(self):
        self.root.mainloop()


if __name__ == "__main__":
    Bandit().run()
