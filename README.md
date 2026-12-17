# 🎰 Bandit Translate

**Text im PDF markieren, Alt + Shift + Q drücken, Übersetzung lesen.** Bandit Translate ist ein
kleines Übersetzungsfenster im Look eines Spielautomaten. Es übersetzt komplett **offline** auf
deinem Rechner und zeigt dir die Aussprache in Lautschrift. Ziehst du am Hebel, startet eine
Vokabelrunde.

![Bandit Translate: Englisch nach Deutsch mit Lautschriftzeile](docs/screenshot.png)

© 2026 ColdFro Games · [coldfrogames.online](https://coldfrogames.online) · Lizenz: GPL-3.0

---

## Was es kann

- **Übersetzen per Tastenkürzel** aus jedem Programm: PDF-Reader, Browser, Word, E-Mail
- **13 Sprachen:** Englisch, Deutsch, Französisch, Spanisch, Italienisch, Portugiesisch,
  Niederländisch, Polnisch, Türkisch, Russisch, Schwedisch, Japanisch, Chinesisch
- **Offline:** Nach dem einmaligen Laden eines Sprachpakets verlässt kein Text deinen Rechner.
- **PDF-tauglich:** Harte Zeilenumbrüche und Silbentrennung aus PDFs werden automatisch entfernt.
- **Lautschrift (IPA)** für die ersten Wörter von Quelle und Ergebnis. Der **?**-Knopf erklärt alle Zeichen.
- **Vokabelrunde:** 10 Wörter gegen die Uhr, wahlweise 30 bis 120 Sekunden

---

## Installation

Du brauchst **Python 3.11 oder 3.12**. Die Bibliotheken lädst du einmal selbst mit `pip`. Das
dauert beim ersten Mal ein paar Minuten, denn die Übersetzungs-Engine bringt ein KI-Framework mit.

### Windows

1. Python von [python.org](https://www.python.org/downloads/) installieren. Dabei das Häkchen
   **„Add python.exe to PATH“** setzen.
2. Dieses Repo herunterladen (grüner Knopf **Code → Download ZIP**) und entpacken.
3. Im entpackten Ordner in die Adresszeile `cmd` tippen und Enter drücken. Dann:

   ```bat
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   python bandit_translate.py
   ```

### Linux Mint / Ubuntu

```sh
sudo apt install python3-venv python3-tk xclip
python3 -m venv venv
source venv/bin/activate
pip install torch --index-url https://download.pytorch.org/whl/cpu   # spart mehrere GB
pip install -r requirements.txt
python bandit_translate.py
```

Die `torch`-Zeile ist wichtig. Ohne sie zieht `pip` unter Linux die Grafikkarten-Version samt
CUDA-Paketen, also mehrere Gigabyte, die Bandit nicht braucht. `xclip` braucht Python unter
Linux für die Zwischenablage.

### Später wieder starten

Ordner öffnen, die virtuelle Umgebung aktivieren (`venv\Scripts\activate` bzw.
`source venv/bin/activate`), dann `python bandit_translate.py`. Nach dem Start bleibt das Fenster
unsichtbar und wartet auf das Tastenkürzel.

---

## Benutzung

### Übersetzen

1. Im PDF, im Browser oder sonst wo Text **markieren**.
2. **Alt + Shift + Q** drücken. Das Fenster erscheint und übersetzt sofort.
3. Noch einmal **Alt + Shift + Q** oder **Esc** blendet es wieder aus.

Du kannst auch direkt ins linke Feld tippen und mit **Enter** übersetzen.

Beim **ersten Mal pro Sprachrichtung** lädt Bandit das passende Sprachpaket aus dem Internet
(Statuszeile: „LADE SPRACHPAKET …“). Danach läuft diese Richtung dauerhaft offline. Gibt es kein
direktes Paket, zum Beispiel für Französisch → Deutsch, nimmt Bandit automatisch den Weg über
Englisch.

### Tasten und Knöpfe

| Taste / Knopf | Wirkung |
|---|---|
| **Alt + Shift + Q** | Fenster ein- und ausblenden, markierten Text übernehmen |
| **Enter** oder **Strg + Enter** | übersetzen, in der Vokabelrunde: Antwort abschicken |
| **Shift + Enter** | Zeilenumbruch im Eingabefeld |
| **Esc** | ausblenden; bricht eine laufende Vokabelrunde ab |
| **Shift + Esc** oder **X** | Programm beenden |
| **⇄** | Sprachen tauschen; das Ergebnis wird zur neuen Eingabe |
| **KOPIEREN** | Übersetzung in die Zwischenablage |
| **?** | Lautschrift erklärt, alle Tasten auf einen Blick |
| Gehäuse ziehen | Fenster verschieben |

### Lautschrift lesen

Die Zeile unter den Textfeldern zeigt, wie die ersten Wörter klingen, links die Quelle und
rechts das Ergebnis, zum Beispiel `EN ðə ˈwɔtər · DE daːs vazɛːr`. Englisch kommt aus einem
Aussprachewörterbuch. Die anderen Sprachen werden nach Regeln aus der Schreibweise errechnet, das
ist eine Näherung ohne Betonungszeichen. Ein `*` hinter einem englischen Wort heißt: steht nicht
im Wörterbuch. Japanisch und Chinesisch bekommen keine Lautschrift.

### Vokabelrunde

1. Oben die Sprachen wählen, zum Beispiel **ENGLISCH → DEUTSCH**.
2. **Am roten Hebel ziehen** (Linksklick). Bandit stellt 10 Wörter zusammen.
3. Übersetzung eintippen und **Enter** drücken. Bei einem Treffer läuft das Lauflicht, bei einem
   Fehler zeigt Bandit kurz die richtige Lösung.
4. Am Ende steht dein Ergebnis. Ein erneuter Zug am Hebel startet die nächste Runde.

**Rechtsklick auf den Hebel** stellt die Rundenzeit um: 60, 90, 120, 30 oder 45 Sekunden.
Groß- und Kleinschreibung sowie Artikel („das Haus“ oder „Haus“) sind egal.

---

## Wenn etwas nicht klappt

| Problem | Lösung |
|---|---|
| Statuszeile: **„XCLIP FEHLT – SIEHE README“** (Linux) | `sudo apt install xclip`, danach Bandit neu starten |
| **„NICHTS MARKIERT“**, obwohl Text markiert ist | Manche PDFs sperren das Kopieren. Probier, ob Strg + C dort von Hand geht. |
| Alt + Shift + Q **wechselt die Tastatursprache** (Windows) | Windows schaltet mit Alt + Shift das Tastaturlayout um, wenn mehrere installiert sind. Unter *Einstellungen → Zeit und Sprache → Eingabe → Erweiterte Tastatureinstellungen → Eingabesprache-Hotkeys* abstellen. |
| Tastenkürzel reagiert gar nicht (Linux) | Linux Mint nutzt standardmäßig X11, da funktioniert es. In einer **Wayland**-Sitzung kann pynput keine globalen Tasten abfangen. Beim Anmelden X11 wählen. |
| Im Ergebnisfeld steht **„Fehler: keine Verbindung …“** | Für eine neue Sprachrichtung einmal mit Internet übersetzen, danach geht es offline. |
| Start bricht ab mit **spaCy/typer-Fehler** | `pip install -U typer spacy argostranslate`. Hilft das nicht, den Ordner `venv` löschen und die Installation neu machen. |

---

## Lizenz und verwendete Bibliotheken

Copyright © 2026 ColdFro Games

Bandit Translate ist freie Software unter der **GNU General Public License v3.0 oder später**
(siehe [LICENSE](LICENSE)). Du darfst das Programm nutzen, weitergeben und verändern. Wer es
weitergibt, auch verändert, muss es unter derselben Lizenz lassen und den Quellcode mitliefern.

Die Bibliotheken sind **nicht** in diesem Repo enthalten. Du installierst sie selbst über `pip`,
und für sie gelten ihre eigenen Lizenzen:

| Bibliothek | Zweck | Lizenz |
|---|---|---|
| [argostranslate](https://github.com/argosopentech/argos-translate) | Übersetzung | MIT |
| [pyperclip](https://github.com/asweigart/pyperclip) | Zwischenablage | BSD |
| [pynput](https://github.com/moses-palmer/pynput) | Tastenkürzel | LGPL-3.0 |
| [eng-to-ipa](https://github.com/mphilli/English-to-IPA) | Lautschrift Englisch | MIT |
| [epitran](https://github.com/dmort27/epitran) | Lautschrift übrige Sprachen | MIT |

Die Sprachmodelle lädt Argos Translate beim ersten Gebrauch aus seinem eigenen Paketverzeichnis.
Sie sind nicht Teil von Bandit Translate.

---

## Für Entwickler

```
bandit-translate/
├── bandit_translate.py   das komplette Programm
├── requirements.txt      Abhängigkeiten für pip
├── tests/run_tests.py    automatischer Test (Text, Lautschrift, Engine, Fenster, Tastenkürzel)
└── docs/screenshot.png
```

Der Test ersetzt Argos durch eine Attrappe. Er läuft deshalb in Sekunden und braucht keine Modelle:

```sh
pip install pyperclip pynput eng-to-ipa epitran
python tests/run_tests.py            # braucht einen Bildschirm; unter Linux headless: xvfb-run
```
