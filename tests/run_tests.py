"""Automatischer Funktionstest für Bandit Translate (headless Chrome).
Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later

    pip install playwright && playwright install chromium
    python tests/run_tests.py                   alles ohne Internet
    python tests/run_tests.py --html DATEI      zusätzlich die Einzeldatei (node tools/build-html.mjs)
    python tests/run_tests.py --packs packs     zusätzlich die weiteren Sprachen
Mit --shots ORDNER werden Bildschirmfotos abgelegt. Die Gruppen sind unabhängig und laufen gleichzeitig.
"""
import argparse
import functools
import gzip
import hashlib
import http.server
import json
import re
import threading
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
FERTIG = "['fertig','Fehlfunktion'].includes(document.querySelector('#stat').textContent)"
args = None
results = []


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".wasm": "application/wasm",
                      ".webmanifest": "application/manifest+json"}

    def translate_path(self, path):
        if path.startswith("/packs/") and args.packs:  # liegt im Projekt neben app/, auf der Webseite darin
            return str(args.packs / Path(path).name)
        return super().translate_path(path)

    def log_message(self, *a):
        pass


def serve():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(APP)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/"


def check(name, ok, detail=""):
    results.append((name, bool(ok), repr(detail)))


def shot(page, name):
    if args.shots:
        args.shots.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(args.shots / f"{name}.png"))


def new_page(browser, url, **context):
    ctx = browser.new_context(**{"viewport": {"width": 1000, "height": 640}, **context})
    page = ctx.new_page()
    page.errors, page.foreign = [], []
    page.on("pageerror", lambda e: page.errors.append(str(e)))
    page.on("console", lambda m: page.errors.append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: page.foreign.append(r.url) if not r.url.startswith((url, "blob:", "data:")) else None)
    page.goto(url)
    return page


def wait(page, js, timeout=60_000):
    """Eigene Warteschleife: page.wait_for_function braucht eval, das die Seite verbietet."""
    end = time.monotonic() + timeout / 1000
    while not page.evaluate(js):
        if time.monotonic() > end:
            raise TimeoutError(f"{js} | Status: {page.inner_text('#stat')} | {page.inner_text('#out')}")
        page.wait_for_timeout(50)


def out(page):
    return page.inner_text("#out").strip()


def translate(page, text, src, dst, timeout=90_000):
    page.select_option("#src", src)
    page.select_option("#dst", dst)
    page.fill("#inp", text)
    page.press("#inp", "Enter")
    wait(page, FERTIG, timeout)
    return out(page)


# ---------------------------------------------------------------- Gruppen

def uebersetzen(browser, url):
    page = new_page(browser, url)
    ev = page.evaluate
    shot(page, "01_start")
    check("PDF-Text: Trennung und Umbrüche weg, Absatz bleibt",
          ev("cleanPdfText('Über-\\nsetzung ist\\nschön.\\n\\nNeuer  Absatz')") == "Übersetzung ist schön.\n\nNeuer Absatz")
    check("Blöcke: höchstens 1800 Zeichen, nichts geht verloren",
          ev("(()=>{const t='wort '.repeat(1000).trim();const p=chunkText(t);return p.length>1&&p.every(x=>x.length<=1800)&&p.join(' ')===t})()"))
    check("Antwort: Artikel und Großschreibung egal", ev("answerMatches('haus','Das Haus')"))
    check("Antwort: Umlaute zählen", ev("answerMatches('Tür','die Tür') && !answerMatches('Tor','die Tür')"))
    check("Antwort: leer ist falsch", not ev("answerMatches('das','das Haus')"))
    r = translate(page, "The house is big and the garden is small.", "en", "de")
    check("Englisch → Deutsch", "Haus" in r and "Garten" in r, r)
    wait(page, "document.querySelector('#phon').textContent.includes('DE')")
    phon = page.inner_text("#phon")
    check("Lautschrift für beide Sprachen", "EN" in phon and "haʊs" in phon and phon.count("\n") == 1, phon)
    shot(page, "02_uebersetzt")
    r = translate(page, "Das Wetter ist schön.", "de", "en")
    check("Deutsch → Englisch mit Umlaut", "weather" in r.lower(), r)
    page.click("#swap")
    check("Tauschen: Sprachen und Text", page.input_value("#src") == "en" and page.input_value("#inp") == r)
    r = translate(page, "First paragraph.\n\nSecond paragraph.", "en", "de")
    check("Absätze bleiben erhalten", r.count("\n\n") == 1, r)
    r = translate(page, " ".join(f"This is sentence number {i}." for i in range(1, 121)), "en", "de")
    check("Langer Text komplett übersetzt", "120" in r and "Satz" in r, r[-80:])
    for text, src, dst, soll in (("hour", "en", "de", "Stunde"), ("das Haus", "de", "sw", "nyumba"), ("Молоко", "ru", "fr", "lait"), ("mwezi", "sw", "de", "Mond / Monat")):
        r = translate(page, text, src, dst)
        check(f"Einzelnes Wort {src} → {dst}: {text}", r == soll, r)
    page.fill("#inp", "")
    page.press("#inp", "Enter")
    check("Leere Eingabe wird gemeldet", "kein text" in page.inner_text("#stat").lower())
    page.fill("#inp", "a")
    page.press("#inp", "Shift+Enter")
    check("Shift + Enter ist ein Zeilenumbruch", page.input_value("#inp") == "a\n")
    check("Deutsch/Englisch: keine Verbindung nach außen", not page.foreign, page.foreign)
    check("Übersetzen: keine Fehler in der Konsole", not page.errors, page.errors)


def vokabelrunde(browser, url):
    page = new_page(browser, url)
    ev = page.evaluate
    page.click("#time")
    check("Rundenzeit umstellen", page.inner_text("#time") == "90 S")
    page.click("#lever")
    wait(page, "ui.game !== null")
    shot(page, "03_vokabelrunde")
    check("Runde hat 10 Wörter mit Antwort", ev("ui.game.items.length===10 && ui.game.items.every(x=>x.prompt&&x.answer)"))
    for i in range(10):
        wait(page, f"ui.game && ui.game.i === {i} && !ui.game.wait")
        page.fill("#inp", "völlig falsch" if i == 3 else ev("ui.game.items[ui.game.i].answer.split(' / ').pop()"))
        page.press("#inp", "Enter")
        if i == 3:
            check("Falsche Antwort zeigt die richtige", "richtig" in out(page), out(page))
    wait(page, "ui.game === null")
    check("Ergebnis 9 von 10", "9 / 10" in out(page), out(page))
    page.click("#lever")
    wait(page, "ui.game !== null")
    page.keyboard.press("Escape")
    check("Esc bricht die Runde ab", "ABGEBROCHEN" in out(page), out(page))
    check("Wortliste: 7 Sprachen, nichts leer, nichts doppelt", ev("""WORDS.length >= 100 && WORDS.every(r => r.length === 7 && r.every(z => z.split('/').every(w => w && w === w.trim()))) &&
        new Set(WORDS.map(r => r[0])).size === WORDS.length && WORD_LANGS.every(l => l in LANGS)"""), ev("WORDS.filter(r => r.length !== 7)"))
    check("Wortliste: jede Antwort zählt, in jeder Sprache", ev("""WORD_LANGS.every((l, i) => WORDS.every(r => r[i].split('/').every(w => answerMatches(w.toUpperCase(), r[i]))))"""))
    check("Gleiches Wort mit zwei Bedeutungen: beide Antworten gelten",
          ev("(() => { for (let i = 0; i < 400; i++) for (const w of drawWords(10, 'sw', 'de')) if (w.prompt === 'mwezi') return answerMatches('Mond', w.answer) && answerMatches('Monat', w.answer); })()"))
    for src, dst in (("de", "sw"), ("ru", "it")):
        page.select_option("#src", src); page.select_option("#dst", dst); page.click("#lever")
        check(f"Runde {src} → {dst} startet sofort ohne Internet", ev("ui.game !== null") and not page.foreign, page.foreign)
        page.keyboard.press("Escape")
    check("Vokabelrunde: keine Fehler in der Konsole", not page.errors, page.errors)


def zuruecksetzen(browser, url):
    """RESET führt aus jeder Lage zurück auf Anfang."""
    page = new_page(browser, url)
    ev, stat = page.evaluate, lambda: page.inner_text("#stat").lower()
    anfang = """() => !ui.game && !ui.busy && inp.value === '' && out.textContent === '' && time.textContent === '60 S' && !Keyboard.open && !src.disabled &&
        !ui.phon.length && inp.placeholder.startsWith('Text') && !machine.classList.contains('playing')"""
    sprachen = lambda: [page.input_value("#src"), page.input_value("#dst")]
    page.select_option("#src", "de"); page.select_option("#dst", "ru"); page.click("#time"); page.click("#kbdbtn"); page.click("#lever")
    wait(page, "ui.game !== null")
    page.fill("#inp", "halbe Antw")
    page.click("#lever")
    check("Hebel in der Runde: Hinweis auf RESET, Runde läuft weiter", ev("ui.game !== null && inp.value === 'halbe Antw'"))
    page.click("#reset")
    check("RESET beendet die Vokabelrunde, alles auf Anfang", ev(anfang), ev("[ui.busy, inp.value, out.textContent, time.textContent, Keyboard.open]"))
    check("RESET lässt die gewählten Sprachen stehen", sprachen() == ["de", "ru"] and "bereit" in stat() and "nochmal" in stat(), stat())
    page.wait_for_timeout(1400)
    check("Nach RESET läuft keine Uhr weiter", ev(anfang) and "bereit" in stat(), stat())
    page.click("#reset")
    check("Zweites RESET: wieder Englisch → Deutsch", sprachen() == ["en", "de"] and stat() == "bereit" and ev("localStorage.getItem('langs')") == "en-de", stat())
    page.click("#lever")
    check("Nach RESET startet der Hebel eine neue Runde", ev("ui.game !== null && ui.game.i === 0 && ui.game.hits === 0"))
    page.fill("#inp", "völlig falsch"); page.press("#inp", "Enter"); page.click("#reset"); page.wait_for_timeout(1300)
    check("RESET direkt nach einer falschen Antwort", ev(anfang), out(page))

    page.click("#lever"); page.keyboard.press("Escape"); page.click("#swap")
    check("Tauschen übernimmt keine Meldung wie ABGEBROCHEN", page.input_value("#inp") == "", page.input_value("#inp"))
    page.click("#reset"); page.click("#reset")

    r = translate(page, "The house is big.", "en", "de")
    page.click("#reset")
    check("RESET leert Text, Übersetzung und Lautschrift", "Haus" in r and ev(anfang))
    page.fill("#inp", " ".join(f"This is sentence number {i}, and it is a rather long one." for i in range(1, 200)))
    page.press("#inp", "Enter")
    wait(page, "out.textContent.length > 0")
    page.click("#reset")
    check("RESET bricht eine lange Übersetzung ab", ev(anfang))
    r = translate(page, "Good morning, my friend.", "en", "de")
    check("Danach geht die nächste Übersetzung", "Morgen" in r and "Satz" not in r, r)
    page.wait_for_timeout(500)
    check("Von der alten Übersetzung kommt nichts nach", out(page) == r, out(page))

    offen = []                                               # ein Server, der nie fertig wird
    page.context.route("**/packs/**", lambda route: offen.append(route))
    page.select_option("#src", "fr"); page.fill("#inp", "Bonjour tout le monde"); page.press("#inp", "Enter")
    for _ in range(100):
        if offen: break
        page.wait_for_timeout(50)
    page.click("#reset")
    r = translate(page, "The garden is small.", "en", "de", 20_000)
    check("RESET bricht das Laden eines Sprachpakets ab", offen and "Garten" in r, (len(offen), r))
    check("Zurücksetzen: keine Fehler in der Konsole", not page.errors, page.errors)

    for w, h in ((320, 568), (360, 640), (412, 915), (740, 360)):
        m = new_page(browser, url, viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        m.select_option("#src", "de"); m.select_option("#dst", "ru")
        sichtbar = """(ids) => ids.every(id => { const e = document.getElementById(id), r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 20);
            return e.offsetParent && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && document.elementFromPoint(x, y) === e; })"""
        wort = """() => { const g = document.createRange(), t = out.firstChild, o = out.getBoundingClientRect(); g.setStart(t, 0); g.setEnd(t, t.data.indexOf('\\n'));
            const r = g.getBoundingClientRect(); return t.data.startsWith(ui.game.items[ui.game.i].prompt) && r.height > 10 && r.top >= o.top && r.bottom <= o.bottom && r.right <= o.right; }"""
        m.click("#lever"); m.wait_for_timeout(250)
        check(f"{w}x{h}: Runde zeigt Wort, Zeit und RESET", m.evaluate(wort) and m.evaluate(sichtbar, ["stat", "reset", "inp"]))
        m.click("#kbdbtn")
        check(f"{w}x{h}: auch mit offener Tastatur", m.evaluate(wort) and m.evaluate(sichtbar, ["stat", "reset", "inp"]))
        shot(m, f"12_runde_tastatur_{w}")
        m.evaluate("gameEnd()")
        check(f"{w}x{h}: Ergebnis ist zu sehen", m.is_visible("#out") and "ERGEBNIS" in out(m) and not m.is_visible("#kbd"))
        m.click("#kbdbtn"); m.locator('#keys button').first.tap(); m.click("#reset")
        check(f"{w}x{h}: RESET geht auch aus der Tastatur heraus", m.evaluate(anfang) and not m.errors, m.errors)


def hilfe_und_info(browser, url):
    page = new_page(browser, url)
    page.click("#helpbtn")
    check("Hilfe geht auf", page.is_visible("#helptext"))
    shot(page, "04_hilfe")
    page.keyboard.press("Escape")
    check("Hilfe geht mit Esc zu", not page.is_visible("#helptext"))

    page.click("#foot")
    check("Info: geht über die Fußzeile auf", page.is_visible("#infotext"))
    page.keyboard.press("Escape")
    check("Info: geht mit Esc zu", not page.is_visible("#infotext"))
    page.click("#infobtn")
    t = page.inner_text("#infotext")
    for wort in ("ColdFro Games", "Marvin Jaenich", "hello@coldfrogames.online", "Impressum", "Datenschutz", "GPL",
                 "Gewährleistung", "Normen", "Bergamot", "eSpeak NG", "MPL-2.0"):
        check(f"Info: nennt {wort}", wort in t)
    check("Info: Normen wird geladen", page.evaluate("[...document.querySelectorAll('.normen')].every(i=>i.naturalWidth===32)"))
    links = page.evaluate("[...document.querySelectorAll('#infotext a')].map(a=>[a.getAttribute('href'),a.target])")
    check("Info: Links öffnen außerhalb des Programms",
          links and all(z == "_blank" and h.startswith(("https://coldfrogames.online/", "https://github.com/MjDaDonP1/bandit-translate", "mailto:")) for h, z in links), links)
    check("Info: Electron-Hinweis nur am PC", not page.is_visible("#electron"))
    shot(page, "06_info")
    page.click("#licenses summary")
    wait(page, "document.querySelector('#licenses pre').textContent.length > 60000")
    t = page.inner_text("#licenses pre")
    check("Info: Lizenztexte vollständig", all(w in t for w in ("GNU GENERAL PUBLIC LICENSE", "Mozilla Public License Version 2.0",
          "Apache License", "Marcin Junczys-Dowmunt", "Unicode, Inc.", "Emscripten authors", "Niels Martign")))
    page.click("#infoclose")

    page.select_option("#src", "fr")
    page.reload()
    check("Sprachwahl bleibt gespeichert", page.input_value("#src") == "fr")
    check("Hilfe und Info: keine Fehler in der Konsole", not page.errors, page.errors)

    versionen = {f: re.findall(muster, (ROOT / f).read_text("utf-8")) for f, muster in {
        "app/engine.js": r'VERSION = "([\d.]+)"', "app/sw.js": r'"bandit-([\d.]+)"', "desktop/package.json": r'"version": "([\d.]+)"',
        "android/AndroidManifest.xml": r'versionName="([\d.]+)"', "CHANGELOG.md": r"(?s)^.*?## ([\d.]+)"}.items()}
    versionen["Anzeige"] = page.evaluate("[...document.querySelectorAll('.version')].map(e=>e.textContent)")
    check("Version ist überall gleich", len({v for vs in versionen.values() for v in vs}) == 1 and all(versionen.values()), versionen)


def offline(browser, url):
    page = new_page(browser, url)
    translate(page, "The sun is shining.", "en", "de")
    wait(page, "navigator.serviceWorker.controller !== null")
    page.context.set_offline(True)
    page.reload()
    r = translate(page, "Good morning, my friend.", "en", "de")
    check("Offline: Seite lädt und übersetzt", "Morgen" in r, r)
    page.click("#infobtn")
    page.click("#licenses summary")
    wait(page, "document.querySelector('#licenses pre').textContent.length > 60000")
    check("Offline: Lizenztexte sind da", True)
    check("Offline: keine Fehler in der Konsole", not page.errors, page.errors)


def handy(browser, url):
    for w, h in ((320, 568), (360, 640), (412, 915)):
        m = new_page(browser, url, viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        shot(m, f"05_handy_{w}")
        check(f"{w}x{h}: nichts ragt aus dem Bild", m.evaluate(
            "document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('#machine button,#machine select,.reel')]"
            ".filter(e=>e.offsetParent).every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>0})"))
        hoehen = m.evaluate("[...document.querySelectorAll('.reel')].map(e=>e.getBoundingClientRect().height)")
        check(f"{w}x{h}: Textfelder sind hoch genug", all(x >= (80 if h < 600 else 110) for x in hoehen), hoehen)
        m.click("#infobtn")
        check(f"{w}x{h}: Info passt in die Breite", m.evaluate("infotext.scrollWidth<=infotext.clientWidth && infoclose.getBoundingClientRect().bottom<=innerHeight"))
        shot(m, f"07_info_{w}")
        check(f"{w}x{h}: keine Fehler in der Konsole", not m.errors, m.errors)


def lautschrift(browser, url):
    """Aussprache gegen Wörterbuch-Sollwerte, und die Hilfe erklärt jedes Zeichen, das vorkommen kann."""
    page = new_page(browser, url)
    soll = json.loads((ROOT / "tests/aussprache.json").read_text("utf-8"))
    ipa = "async ([l, ws]) => { Phonetics.WORDS = 999; const o = []; for (const w of ws) o.push(await Phonetics.ipa(w, l)); return o; }"
    check("Lautschrift: alle Sprachen haben Sollwerte", set(soll) == set(page.evaluate("Object.keys(LANGS)")))
    for lang, s in soll.items():
        ist = page.evaluate(ipa, [lang, list(s["woerter"])])
        falsch = [f"{w}: {i} statt {e}" for (w, e), i in zip(s["woerter"].items(), ist) if i != e]
        check(f"Aussprache {lang}: {len(ist)} Wörter stimmen", not falsch, falsch)
        zeilen = page.evaluate("l => soundRows(l)", lang)
        ist = page.evaluate(ipa, [lang, [z[1] for z in zeilen]])
        falsch = [z for z, i in zip(zeilen, ist) if z[2] != i or len(z) != 4 or not z[3]]
        check(f"Hilfe {lang}: Beispiele zeigen genau, was das Programm ausgibt", not falsch, falsch)
        offen = page.evaluate("""async ([l, t]) => {
            const plain = new Set("abdfɡhklmnpt"), ipa = await Phonetics.ipa(t, l), offen = [];
            for (const u of new Set(ipa.normalize("NFD").replace(/c\u0327/g, "ç").match(SOUND_UNIT))) {
              const bare = u.replace(/[ʲː]/g, "");
              if (![...bare].every((c) => plain.has(c)) && !explainSounds(u, l).length) offen.push(u);
            }
            return offen; }""", [lang, s["text"]])
        check(f"Hilfe {lang}: jedes Zeichen eines langen Textes ist erklärt", not offen, offen)
    page.select_option("#src", "ru")
    page.fill("#inp", "Привет, мой друг!")
    wait(page, "ui.phon.length === 1")
    check("Lautschrift erscheint schon beim Tippen", "prʲɪˈvʲet moj druk" in page.inner_text("#phon"), page.inner_text("#phon"))
    page.click("#phon")
    t = page.inner_text("#linesounds")
    check("Hilfe erklärt die Zeichen der eigenen Zeile", all(z in t for z in ("ɪ", "v", "ʲ", "ˈ")) and "ʂ" not in t, t)
    check("Hilfe zeigt zuerst die Fremdsprache", page.input_value("#soundlang") == "ru" and "щука" in page.inner_text("#sounds"))
    t = page.inner_text("#helptext")
    check("Hilfe: Leseanleitung ist da", all(w in t for w in ("SO LIEST DU LAUTSCHRIFT", "WAS-ser", "ZUSATZZEICHEN", "Beispiel")))
    page.select_option("#soundlang", "sw")
    check("Hilfe: Sprache umschalten", "ng'ombe" in page.inner_text("#sounds"))
    shot(page, "09_hilfe_zeichen")
    check("Lautschrift: keine Fehler in der Konsole", not page.errors, page.errors)


def tastatur(browser, url):
    page = new_page(browser, url)
    key = lambda k: page.locator(f'#keys button[data-key="{k}"]').click()
    page.click("#kbdbtn")
    woerter = {"de": "größe", "en": "don't", "sw": "ng'ombe", "fr": "garçon", "es": "niño", "it": "perché", "ru": "объявление"}
    for lang, wort in woerter.items():
        page.select_option("#src", lang)
        page.fill("#inp", "")
        for k in (["ng'", "o", "m", "b", "e"] if lang == "sw" else wort):
            key(k)
        check(f"Tastatur {lang}: „{wort}“ tippen", page.input_value("#inp") == wort, page.input_value("#inp"))
        stumm = page.evaluate("""l => { const s = layoutSounds(l), k = new Set([...LAYOUTS[l].rows.join(""), ...(LAYOUTS[l].extra || [])]);
            return [...s].filter(([t, v]) => !k.has(t) || !v.ipa || !v.text).map(([t]) => t); }""", lang)
        check(f"Tastatur {lang}: jede Erklärung gehört zu einer Taste", not stumm, stumm)
        shot(page, f"10_tastatur_{lang}")
    alle = set("абвгдеёжзийклмнопрстуфхцчшщъыьэюя")
    check("Tastatur ru: alle 33 Buchstaben, jeder mit Lesehilfe und Aussprache",
          page.evaluate("[...layoutSounds('ru')].filter(([, v]) => v.label && v.ipa && v.text).map(([k]) => k)") and
          set(page.evaluate("[...layoutSounds('ru')].filter(([, v]) => v.label && v.ipa && v.text).map(([k]) => k)")) == alle ==
          set(page.evaluate("LAYOUTS.ru.rows.join('')")))
    page.fill("#inp", "")
    key("⇧"); key("д"); key("а"); key(" "); key("123"); key("5"); key("ABC"); key("⌫")
    check("Tastatur: Großbuchstabe nur einmal, Zahlen, Löschen", page.input_value("#inp") == "Да ", page.input_value("#inp"))
    check("Tastatur: Zeile darüber erklärt die Taste", page.inner_text("#keyinfo") != "")
    page.keyboard.press("Escape")
    check("Esc schließt zuerst die Tastatur", not page.is_visible("#kbd"))
    page.select_option("#src", "en"); page.select_option("#dst", "de"); page.fill("#inp", "The house is bi")
    page.click("#kbdbtn"); key("g"); key("⏎")
    wait(page, FERTIG)
    check("Tastatur: Enter-Taste übersetzt", "Haus" in out(page), out(page))
    check("Tastatur bleibt am großen Bildschirm offen", page.is_visible("#kbd"))
    page.click("#lever")
    wait(page, "ui.game !== null")
    check("Vokabelrunde: Tastatur der Antwortsprache", page.locator('#keys button[data-key="ß"]').count() == 1)
    check("Tastatur: keine Fehler in der Konsole", not page.errors, page.errors)
    for w, h in ((320, 568), (360, 640), (412, 915), (740, 360)):
        m = new_page(browser, url, viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
        m.click("#kbdbtn")
        schlecht = []
        for lang in woerter:
            m.select_option("#src", lang)
            if not m.evaluate("""() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#keys button, #inp, #phon')].every(e => {
                const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && r.width >= 18 && r.height >= (e.id === 'inp' ? 34 : 28); })"""):
                schlecht.append(lang)
        check(f"{w}x{h}: Tastatur passt in allen Sprachen aufs Bild", not schlecht, schlecht)
        check(f"{w}x{h}: Handy-Tastatur bleibt zu", m.evaluate("inp.inputMode") == "none")
        m.select_option("#src", "ru"); m.locator('#keys button[data-key="д"]').tap(); m.locator('#keys button[data-key="а"]').tap()
        check(f"{w}x{h}: Tippen mit dem Finger schreibt genau einmal", m.input_value("#inp") == "да", m.input_value("#inp"))
        shot(m, f"11_tastatur_{w}")
        check(f"{w}x{h}: Tastatur ohne Fehler in der Konsole", not m.errors, m.errors)


def einzeldatei(browser, _url):
    """Doppelklick auf BanditTranslate.html: ohne Server und ohne Internet."""
    page = new_page(browser, args.html.resolve().as_uri())
    page.context.set_offline(True)
    r = translate(page, "The house is big and the garden is small.", "en", "de")
    check("Einzeldatei: Englisch → Deutsch", "Haus" in r and "Garten" in r, r)
    wait(page, "document.querySelector('#phon').textContent.includes('DE')")
    check("Einzeldatei: Lautschrift", "haʊs" in page.inner_text("#phon"), page.inner_text("#phon"))
    shot(page, "08_einzeldatei")
    r = translate(page, "Das Wetter ist schön.", "de", "en")
    check("Einzeldatei: Deutsch → Englisch", "weather" in r.lower(), r)
    page.click("#infobtn")
    check("Einzeldatei: Normen wird geladen", page.evaluate("[...document.querySelectorAll('.normen')].every(i=>i.naturalWidth===32)"))
    page.click("#licenses summary")
    wait(page, "document.querySelector('#licenses pre').textContent.length > 60000")
    check("Einzeldatei: Lizenztexte sind da", True)
    page.click("#infoclose")
    check("Einzeldatei: keine Verbindung nach außen", not page.foreign, page.foreign)
    check("Einzeldatei: keine Fehler in der Konsole", not page.errors, page.errors)
    r = translate(page, "The sun is shining.", "en", "fr")
    check("Einzeldatei: andere Sprache ohne Internet wird erklärt", "Internet" in r, r)
    if not args.packs:
        return
    # Sprachpakete: zuerst GitHub, dann die Webseite. Beide werden hier nachgestellt.
    for name, geht in (("GitHub", "raw.githubusercontent.com"), ("der Webseite, wenn GitHub ausfällt", "coldfrogames.online")):
        page, gefragt = new_page(browser, args.html.resolve().as_uri()), []

        def antwort(route):
            url = route.request.url
            gefragt.append(url)
            if geht in url:
                return route.fulfill(body=(args.packs / url.rsplit("/", 1)[1]).read_bytes(), headers={"Access-Control-Allow-Origin": "*"})
            return route.fulfill(status=404, body="")        # ohne Freigabe, wie es ein fremder Server täte
        page.context.route(re.compile("^https://"), antwort)
        r = translate(page, "La maison est grande.", "fr", "de")
        check(f"Einzeldatei: Sprachpaket von {name}", "Haus" in r and gefragt[0].startswith(
            "https://raw.githubusercontent.com/MjDaDonP1/bandit-translate/main/packs/") and any(geht in g for g in gefragt), (r, gefragt[:4]))
        page.context.close()


def sprachpakete(browser, url):
    page = new_page(browser, url)
    # Kiswahili liegt in drei Teilen auf dem Server, die anderen in einem. Die Kiswahili-Modelle sind selbst umgewandelt.
    for text, src, dst, want in (("La maison est grande.", "fr", "de", "haus"), ("Das Haus ist groß.", "de", "fr", "maison"),
                                 ("La casa es grande.", "es", "de", "haus"), ("The house is big.", "en", "es", "casa"),
                                 ("La casa è grande.", "it", "en", "house"), ("Das Haus ist groß.", "de", "it", "casa"),
                                 ("Дом большой.", "ru", "de", "haus"), ("The house is big.", "en", "ru", "дом"),
                                 ("Mbwa wangu ni mkubwa.", "sw", "de", "hund"), ("Ich trinke gern Tee mit Milch.", "de", "sw", "chai"),
                                 ("Ng’ombe anakula nyasi.", "sw", "en", "cow eats grass")):
        r = translate(page, text, src, dst, 120_000)
        check(f"Sprachpaket {src} → {dst}", want in r.lower(), r)
        wait(page, "ui.phon.length === 2")
        check(f"Lautschrift {src} und {dst}", all(page.evaluate("ui.phon.map(p => p[1].length > 3)")), page.inner_text("#phon"))
    r = translate(page, "The house is big. The garden is small. Where is the hospital?", "en", "sw", 120_000)
    check("Kiswahili: jeder Satz wird übersetzt",
          all(w in r.lower() for w in ("nyumba", "bustani", "hospitali")), r)
    check("Sprachpakete: keine Fehler in der Konsole", not page.errors, page.errors)


def alle_pakete_da(_browser, _url):
    """Jede Datei, die die Webseite braucht, ist da, passt zur Prüfsumme und ist klein genug für Cloudflare."""
    cat = json.loads((APP / "models/catalog.json").read_text("utf-8"))
    falsch, zu_gross = [], []
    for f in (f for p in cat["pairs"].values() if not p.get("local") for f in p["files"].values()):
        teile, gepackt = -(-f["gz"] // cat["partSize"]), b""
        for i in range(teile):
            datei = args.packs / (f"{f['name']}.gz.part{i + 1}" if teile > 1 else f["name"] + ".gz")
            if datei.exists():
                gepackt += datei.read_bytes()
                if datei.stat().st_size > 25 * 1024 * 1024:
                    zu_gross.append(datei.name)
        if len(gepackt) != f["gz"] or hashlib.sha256(gzip.decompress(gepackt)).hexdigest() != f["sha256"]:
            falsch.append(f["name"])
    check("Alle Sprachpakete vollständig und unbeschädigt", not falsch, falsch)
    check("Keine Datei über 25 MiB", not zu_gross, zu_gross)


def run_group(name, options):
    global args
    args = options
    results.clear()
    start = time.monotonic()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            globals()[name](browser, serve())
            browser.close()
    except Exception as e:
        check(f"{name}: Gruppe abgebrochen", False, str(e)[:500])
    return name, time.monotonic() - start, list(results)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", type=Path)
    ap.add_argument("--packs", type=Path)
    ap.add_argument("--shots", type=Path)
    options = ap.parse_args()
    groups = [uebersetzen, lautschrift, tastatur, zuruecksetzen, vokabelrunde, hilfe_und_info, offline, handy]
    groups += [einzeldatei] if options.html else []
    groups += [sprachpakete, alle_pakete_da] if options.packs else []
    total = good = 0
    with ProcessPoolExecutor(max_workers=3) as pool:  # jede Gruppe hält Modelle im Speicher
        for job in [pool.submit(run_group, g.__name__, options) for g in groups]:
            name, seconds, found = job.result()
            print(f"--- {name} ({seconds:.0f} s)")
            for title, ok, detail in found:
                print(("OK    " if ok else "FEHLER") + f" {title}" + ("" if ok else f"   -> {detail}"))
            total += len(found)
            good += sum(ok for _, ok, _ in found)
    print(f"\n{good}/{total} bestanden")
    raise SystemExit(0 if good == total else 1)
