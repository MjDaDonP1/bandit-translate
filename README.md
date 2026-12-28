# 🎰 Bandit Translate

**Übersetzer im Spielautomaten-Look für 7 Sprachen:** Deutsch, Englisch, Kiswahili, Französisch, Spanisch,
Italienisch und Russisch. Mit Lautschrift, passender Tastatur und einer Vokabelrunde auf Zeit, wenn du am
Hebel ziehst.

Dein Text bleibt auf deinem Gerät: Übersetzt wird lokal, ohne Konto und ohne Werbung.
Für Windows, Linux, Android und im Browser.

![Bandit Translate: russische Tastatur, Hilfe zur Lautschrift und Vokabelrunde am Handy](docs/screenshots.png)

© 2026 Marvin Jaenich (ColdFro Games) · [coldfrogames.online](https://coldfrogames.online) · Lizenz: GPL-3.0

## Herunterladen

| | |
| --- | --- |
| **Windows 10/11** | [BanditTranslate-Windows.exe](../../releases/latest/download/BanditTranslate-Windows.exe), Doppelklick, keine Installation |
| **Ubuntu, Mint, Debian** | [BanditTranslate-Linux.deb](../../releases/latest/download/BanditTranslate-Linux.deb), dann `sudo apt install ./BanditTranslate-Linux.deb` |
| **Anderes Linux** | [BanditTranslate-Linux.AppImage](../../releases/latest/download/BanditTranslate-Linux.AppImage), ausführbar machen, Doppelklick |
| **Android ab 7** | [BanditTranslate.apk](../../releases/latest/download/BanditTranslate.apk), antippen, Installation erlauben |
| **Browser** (auch Mac) | [BanditTranslate.html](../../releases/latest/download/BanditTranslate.html) (56 MB), Doppelklick, nichts installieren |

**Windows warnt beim ersten Start** („Der Computer wurde durch Windows geschützt“), weil das Programm
nicht kostenpflichtig zertifiziert ist: **Weitere Informationen → Trotzdem ausführen**.

**AppImage startet nicht?** Manche Systeme brauchen den Start mit `--no-sandbox`. Unter Ubuntu und Mint ist die `.deb` der einfachere Weg.

## Bedienung

| | |
| --- | --- |
| **Enter** | übersetzen, in der Runde: Antwort abschicken |
| **Shift + Enter** | Zeilenumbruch |
| **Hebel** | Vokabelrunde: 10 Wörter auf Zeit |
| **RESET** | zurück auf Anfang: Runde beenden, alles leeren. Noch einmal gedrückt: auch wieder Englisch → Deutsch |
| **60 S** oder Rechtsklick auf den Hebel | Rundenzeit umstellen |
| **⌨** | Tastatur der Sprache mit allen Sonderzeichen, auf jeder Taste steht, wie sie klingt |
| **?** oder Klick auf die Lautschrift | erklärt, wie man Lautschrift liest, mit allen Zeichen je Sprache |
| **Knopf mit der Figur** | Info & Impressum: Herausgeber, Version, Lizenzen |
| **Alt + Shift + Q** (Windows, Linux) | Fenster ein- und ausblenden, markierten Text übernehmen |
| **Esc** / **Shift + Esc** (Windows, Linux) | ausblenden / beenden |
| **Text markieren → Bandit Translate** (Android) | markierten Text aus jeder App übersetzen |

Unter Linux mit Wayland kann das Tastenkürzel gesperrt sein. Lege dann in den Systemeinstellungen ein
eigenes Kürzel an, das `bandit-translate` startet: Ein zweiter Start blendet das Fenster ein und aus.

## Sprachen

Deutsch und Englisch sind dabei und funktionieren sofort offline. Französisch, Spanisch, Italienisch und
Russisch (je Richtung etwa 15 bis 23 MB) sowie Kiswahili (rund 60 MB) werden beim ersten Mal einmalig von
GitHub geladen (Ersatz: coldfrogames.online) und bleiben dann gespeichert. Lautschrift, Tastatur und Vokabelrunde gehen in
allen 7 Sprachen sofort und ohne Internet.

Die Lautschrift erscheint schon beim Tippen, in der Schreibweise der Wörterbücher (IPA): „спасибо“ wird zu
`spɐˈsʲibə`. Bei Namen, Fremdwörtern und seltenen russischen Wörtern kann die Betonung danebenliegen.

Die Übersetzung entsteht automatisch und kann falsch sein, **nach** Kiswahili am häufigsten. Verlass dich bei Verträgen, Medizin und Behörden
nicht darauf.

---

## Für Entwickler

```
app/       die komplette App (HTML, CSS, JS, WASM), läuft so im Browser
packs/     Sprachpakete, die Programme laden sie von hier (261 MB)
desktop/   Electron-Hülle für Windows und Linux
android/   WebView-Hülle und Bauskript
tools/     Sprachpakete bauen und umwandeln, Einzeldatei bauen
tests/     automatischer Funktionstest
docs/      Bildschirmfotos und Normen
```

```sh
python tests/run_tests.py --packs packs        # Test (vorher: pip install playwright && playwright install chromium)
node tools/build-html.mjs                      # Einzeldatei dist/BanditTranslate.html bauen
cd desktop && npm install && npm start         # am PC ausprobieren
npm run windows                                # unter Windows bauen
npm run linux                                  # unter Linux bauen
sh android/build.sh                            # APK bauen, Voraussetzungen stehen im Skript
```

**Auf eine Webseite stellen:** Inhalt von `app/` hochladen, dazu `packs/` in denselben Ordner. HTTPS ist nötig.
Pakete über 24 MiB liegen in Teilen (`.part1`, `.part2`), weil Cloudflare höchstens 25 MiB je Datei erlaubt.
Aus den Originalen baut sie `node tools/make-packs.mjs`.
Die Programme laden weitere Sprachen aus dem Ordner `packs/` im Zweig `main` dieses Repos, als Ersatz von
`https://coldfrogames.online/tools/bandit-translate/packs/`. Die Adressen stehen in `desktop/main.js`, `MainActivity.java`
und `tools/build-html.mjs`. Ordner und Dateinamen in `packs/` darum nicht ändern.

## Verwendete Software

| | Lizenz |
| --- | --- |
| [Bergamot Translator](https://github.com/browsermt/bergamot-translator) | MPL-2.0 |
| [Firefox-Übersetzungsmodelle](https://github.com/mozilla/firefox-translations-models) | MPL-2.0 |
| [Kiswahili-Modelle des HPLT-Projekts](https://hplt-project.org), auf 8 Bit verkleinert | CC BY 4.0 |
| [eSpeak NG](https://github.com/espeak-ng/espeak-ng), [espeak-ng.js](https://github.com/ianmarmour/espeak-ng.js) | GPL-3.0-or-later |
| [Electron](https://www.electronjs.org), [Koffi](https://koffi.dev) (nur Desktop) | MIT |

Genaue Stände, Änderungen und Quellen stehen in [NOTICE.md](NOTICE.md), alle Lizenztexte in
[app/lizenzen.txt](app/lizenzen.txt).

## Lizenz

Copyright © 2026 Marvin Jaenich (ColdFro Games). Freie Software unter der **GNU General Public License v3.0
oder später** (siehe [LICENSE](LICENSE)). Du darfst die App nutzen, weitergeben und verändern. Wenn du sie
weitergibst, auch verändert, muss sie unter derselben Lizenz bleiben und den Quellcode mitliefern.
Zu Name und Figur gelten die Zusatzbedingungen in [NOTICE.md](NOTICE.md).

## Herausgeber

<img src="docs/normen.png" width="96" align="left" alt="Normen, die Pixelfigur von ColdFro Games">

**ColdFro Games** · Marvin Jaenich, Aalen<br>
[hello@coldfrogames.online](mailto:hello@coldfrogames.online) · [coldfrogames.online](https://coldfrogames.online)<br>
[Impressum](https://coldfrogames.online/impressum.html) · [Datenschutz](https://coldfrogames.online/datenschutz.html)
