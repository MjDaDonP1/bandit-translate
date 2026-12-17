"""Automatischer Funktionstest fuer Bandit Translate.
Copyright (C) 2026 ColdFro Games · SPDX-License-Identifier: GPL-3.0-or-later

Braucht einen Bildschirm (unter Linux notfalls:  Xvfb :99 &  export DISPLAY=:99)
sowie pyperclip, pynput, eng-to-ipa, epitran. Argos Translate wird durch eine
Attrappe ersetzt, die sich wie das echte Paket verhaelt (inkl. seines Fehlers
ohne Internet) - so laeuft der Test in Sekunden und ohne 1 GB Modelle.

Aufruf:  python tests/run_tests.py [pfad/zu/bandit_translate.py] [screenshot.png]
"""
import os
import sys
import json
import time
import types
import tempfile
import importlib.util
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "bandit_translate.py")
SHOT = sys.argv[2] if len(sys.argv) > 2 else None
results = []


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))


# ------------------------------------------------------------ Argos-Attrappe
TMP = tempfile.mkdtemp()
FAKE = {"online": True, "installed": set(), "downloads": 0}
INDEX = os.path.join(TMP, "index.json")
AVAILABLE = {("en", c) for c in "de fr es it pt nl pl tr ru sv ja zh".split()} | \
            {(c, "en") for c in "de fr es it pt nl pl tr ru sv ja zh".split()} | {("de", "es")}

argos = types.ModuleType("argostranslate")
package = types.ModuleType("argostranslate.package")
translate = types.ModuleType("argostranslate.translate")
settings = types.ModuleType("argostranslate.settings")
settings.local_package_index = INDEX


class Pkg:
    def __init__(self, a, b):
        self.from_code, self.to_code = a, b

    def download(self):
        if not FAKE["online"]:
            raise OSError("keine Verbindung")
        FAKE["downloads"] += 1
        return f"{self.from_code}_{self.to_code}.argosmodel"


def update_package_index():
    # wie das Original: Fehler nur ausgeben, nicht weiterreichen
    if not FAKE["online"]:
        print("[argos-attrappe] urlopen error", file=sys.stderr)
        return
    with open(INDEX, "w") as f:
        json.dump(sorted(AVAILABLE), f)


def get_available_packages():
    # wie das Original: fehlt die Datei -> nachladen -> sich selbst aufrufen
    try:
        with open(INDEX) as f:
            return [Pkg(a, b) for a, b in json.load(f)]
    except FileNotFoundError:
        update_package_index()
        return get_available_packages()


def install_from_path(path):
    a, b = path.split(".")[0].split("_")
    FAKE["installed"].add((a, b))


package.get_installed_packages = lambda: [Pkg(a, b) for a, b in FAKE["installed"]]
package.update_package_index = update_package_index
package.get_available_packages = get_available_packages
package.install_from_path = install_from_path


def fake_translate(q, a, b):
    if (a, b) in FAKE["installed"]:
        return f"<{b}>{q}"
    if (a, "en") in FAKE["installed"] and ("en", b) in FAKE["installed"]:
        return f"<{b}><en>{q}"
    raise AttributeError("'NoneType' object has no attribute 'get_translation'")


translate.translate = fake_translate
argos.package, argos.translate, argos.settings = package, translate, settings
sys.modules.update({"argostranslate": argos, "argostranslate.package": package,
                    "argostranslate.translate": translate,
                    "argostranslate.settings": settings})

spec = importlib.util.spec_from_file_location("bandit", TARGET)
bt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bt)

# ------------------------------------------------------------ 1. Textwerkzeuge
pdf = "The quick brown fox jumps over the lazy dog. It was a trans-\nlation test.\n\nSecond  paragraph\nhere."
check("PDF-Text: Trennstrich und Zeilenumbruch entfernt",
      bt.clean_pdf_text(pdf) == "The quick brown fox jumps over the lazy dog. It was a translation test.\n\nSecond paragraph here.",
      repr(bt.clean_pdf_text(pdf)))
long_text = "\n\n".join(" ".join(f"wort{i}_{j}" for j in range(120)) for i in range(30))
chunks = bt.chunk_text(long_text, 1800)
check("Blockteilung: kein Block ueber 1800 Zeichen", all(len(c) <= 1800 for c in chunks), max(map(len, chunks)))
check("Blockteilung: kein Wort geht verloren",
      " ".join(" ".join(chunks).split()) == " ".join(long_text.split()))
check("Blockteilung: Riesenwort ohne Leerzeichen", all(len(c) <= 50 for c in bt.chunk_text("x" * 130, 50)))
check("Antwort: Artikel egal", bt.answer_matches("Haus", "das Haus"))
check("Antwort: Grossschreibung egal", bt.answer_matches("WASSER", "Wasser"))
check("Antwort: eine von mehreren Varianten", bt.answer_matches("laufen", "rennen, laufen"))
check("Antwort: falsch bleibt falsch", not bt.answer_matches("Baum", "Haus"))
check("Antwort: 'zum' allein zaehlt nicht", not bt.answer_matches("zum", "zum Laufen bringen"))
check("Antwort: leer zaehlt nicht", not bt.answer_matches("", "Haus"))

# ------------------------------------------------------------ 2. Lautschrift
check("Lautschrift Englisch", "ˈwɔtər" in bt.PHON.ipa("water", "en"), bt.PHON.ipa("water", "en"))
check("Lautschrift Deutsch (epitran)", bt.PHON.ipa("Haus", "de") != "", bt.PHON.ipa("Haus", "de"))
check("Lautschrift kuerzt lange Texte", bt.PHON.ipa("one two three four five six seven eight", "en").endswith("..."))
check("Lautschrift Japanisch: leer statt Absturz", bt.PHON.ipa("水", "ja") == "")
line = bt.PHON.line("the water", "en", "das Wasser", "de")
check("Lautschriftzeile hat beide Seiten", line.startswith("EN") and "DE" in line, line)

# ------------------------------------------------------------ 3. Offline-Engine
eng = bt.Offline()
notes = []
check("Engine: gleiche Sprache = unveraendert", eng.translate("Hallo", "de", "de", notes.append) == "Hallo")
out = eng.translate("water", "en", "de", notes.append)
check("Engine: Paket wird beim ersten Mal geladen", out == "<de>water" and ("en", "de") in FAKE["installed"], out)
check("Engine: Meldung 'lade sprachpaket'", any("lade" in n for n in notes), notes)
d0 = FAKE["downloads"]
eng.translate("house", "en", "de", notes.append)
check("Engine: zweites Mal kein Download", FAKE["downloads"] == d0)
out = eng.translate("Haus", "fr", "de", notes.append)
check("Engine: fr->de ueber Englisch", out.startswith("<de>"), out)

FAKE.update(online=False, installed=set())
os.remove(INDEX)
eng2 = bt.Offline()
t0 = time.time()
try:
    eng2.translate("water", "en", "sv", notes.append)
    err = "kein Fehler"
except RecursionError:
    err = "RecursionError"
except Exception as ex:
    err = str(ex)
check("Ohne Internet: klare Meldung statt Endlosschleife",
      "verbindung" in err.lower() or "internet" in err.lower(), err[:80])
FAKE["online"] = True

# ------------------------------------------------------------ 4. Fenster
errors = []
app = bt.Bandit()
app.root.report_callback_exception = lambda *a: errors.append(a[1])


def pump(sec):
    end = time.time() + sec
    while time.time() < end:
        app.root.update()
        time.sleep(0.01)


def wait_for(cond, sec=5):
    end = time.time() + sec
    while time.time() < end:
        app.root.update()
        if cond():
            return True
        time.sleep(0.01)
    return False


def out_text():
    return app.out.get("1.0", "end").strip()


def status_text():
    return app.c.itemcget(app.stat, "text")


app.show()
pump(0.3)
check("Fenster erscheint", app.root.winfo_viewable() == 1)
check("Fenstergroesse 400x196", (app.root.winfo_width(), app.root.winfo_height()) == (400, 196),
      (app.root.winfo_width(), app.root.winfo_height()))
txt = [app.c.itemcget(i, "text") for i in app.c.find_all() if app.c.type(i) == "text"]
check("Copyright im Gehaeuse", any("ColdFro Games" in t for t in txt), txt)

app.set_input("It was a trans-\nlation test.")
app.translate_now()
check("Uebersetzen: liefert Ergebnis", wait_for(lambda: out_text().startswith("<de>")), out_text())
check("Uebersetzen: PDF-Text bereinigt", out_text() == "<de>It was a translation test.", out_text())
check("Uebersetzen: Lautschrift-Zeile gefuellt", app.phon.get("1.0", "end").startswith("EN"),
      app.phon.get("1.0", "end"))
check("Status FERTIG", status_text() == "FERTIG", status_text())

app.inp.delete("1.0", "end")
app.translate_now()
check("Leeres Feld: Hinweis statt Absturz", "KEIN TEXT" in status_text(), status_text())

app.swap()
check("Tauschen: Sprachen getauscht", (app.src.get(), app.dst.get()) == ("DEUTSCH", "ENGLISCH"))
check("Tauschen: Ergebnis wird neue Eingabe", app.inp.get("1.0", "end").strip() == "<de>It was a translation test.")
app.swap()

app.to_clipboard()
check("Kopieren in die Zwischenablage", bt.pyperclip.paste() == "<de>It was a translation test.")

try:
    # Vokabelrunde
    app.round_secs = 30
    app.game_start()
    check("Runde: wird vorbereitet", wait_for(lambda: app.game is not None, 10))
    g = app.game
    first_prompt, first_answer, _ = g["items"][0]
    app.inp.insert("1.0", first_answer)
    app._on_return()
    check("Runde: richtige Antwort = Treffer", app.game["hits"] == 1 and app.game["i"] == 1)
    app.inp.insert("1.0", "voellig falsch")
    app._on_return()
    check("Runde: falsche Antwort zeigt Loesung", out_text().startswith("FALSCH"))
    check("Runde: geht nach 1,1 s weiter", wait_for(lambda: app.game and app.game["i"] == 2, 3))
    app.on_escape()
    check("Runde: Esc bricht ab", app.game is None and out_text().startswith("ABGEBROCHEN"))

    # Veralteter Zeitgeber darf neue Runde nicht verstellen
    app.game_start()
    wait_for(lambda: app.game is not None, 10)
    app.inp.insert("1.0", "falsch")
    app._on_return()                      # plant game_next in 1,1 s
    app.on_escape()
    app.game_start()
    wait_for(lambda: app.game is not None, 10)
    pump(1.4)                             # alter Zeitgeber feuert jetzt
    check("Runde: alter Zeitgeber springt nicht in neue Runde", app.game and app.game["i"] == 0,
          app.game and app.game["i"])
    app.game["end"] = time.time() + 0.3
    check("Runde: endet nach Ablauf der Zeit", wait_for(lambda: out_text().startswith("ERGEBNIS"), 3))

except Exception as ex:
    check("Runde: laeuft ohne Absturz", False, repr(ex))

app.cycle_time()
check("Rechtsklick Hebel: Rundenzeit wechselt", app.round_secs == bt.ROUND_TIMES[(bt.ROUND_TIMES.index(30) + 1) % 5])

app.show_help()
pump(0.3)
check("Hilfe oeffnet", app.help is not None and app.help.winfo_viewable() == 1)
hx = app.help.winfo_x()
check("Hilfe bleibt im Bildschirm", 0 <= hx and hx + 330 <= app.root.winfo_screenwidth(), hx)
app.close_help()

# Tastenkuerzel Alt+Shift+Q mit echter Markierung in einem anderen Fenster
if os.environ.get("DISPLAY") and subprocess.run(["which", "xdotool"], capture_output=True).returncode == 0:
    app.hide()
    app.set_input("")
    app.out.delete("1.0", "end")
    helper = subprocess.Popen([sys.executable, "-I", "-c", (
        "import tkinter as tk\n"
        "r=tk.Tk(); r.title('pdfviewer'); r.geometry('500x200+50+50')\n"
        "t=tk.Text(r); t.pack(); t.insert('1.0','Selected text from a PDF')\n"
        "t.tag_add('sel','1.0','end-1c'); t.focus_force()\n"
        "r.after(9000, r.destroy); r.mainloop()\n")])
    pump(1.5)
    subprocess.run(["xdotool", "search", "--name", "pdfviewer", "windowfocus", "--sync"], capture_output=True)
    pump(0.3)
    subprocess.run(["xdotool", "key", "--clearmodifiers", "alt+shift+q"])
    ok = wait_for(lambda: out_text().startswith("<de>"), 6)
    check("Alt+Shift+Q: markierter Text wird uebersetzt", ok and "Selected text from a PDF" in out_text(), out_text())
    pump(0.3)
    subprocess.run(["xdotool", "key", "--clearmodifiers", "alt+shift+q"])
    check("Alt+Shift+Q erneut: Fenster verschwindet", wait_for(lambda: not app.visible, 3))
    helper.kill()
    app.show()

if SHOT:
    app.set_input("The water is cold.")
    app.translate_now()
    wait_for(lambda: out_text().startswith("<de>"))
    app.out.delete("1.0", "end")
    app.out.insert("1.0", "Das Wasser ist kalt.")
    app.set_phon(bt.PHON.line("The water is cold.", "en", "Das Wasser ist kalt.", "de"))
    app.root.geometry("+40+40")
    pump(0.5)
    subprocess.run(["import", "-window", "root", "-crop", "400x196+40+40", SHOT])

check("Statusmeldungen passen in die Statuszeile (26 Zeichen)",
      len(bt.clipboard_hint()) <= 26, bt.clipboard_hint())
check("Keine Fehler im Fenster", not errors, errors)
app.root.destroy()

ok = sum(1 for r in results if r[1])
for name, passed, detail in results:
    print(("OK   " if passed else "FAIL ") + name + ("" if passed else f"   -> {detail}"))
print(f"\n{ok}/{len(results)} bestanden")
os._exit(0 if ok == len(results) else 1)
