# Rechtliche Hinweise zu Bandit Translate

**Herausgeber:** ColdFro Games, Marvin Jaenich, Aalen, Deutschland<br>
**Kontakt:** hello@coldfrogames.online · [coldfrogames.online](https://coldfrogames.online)<br>
**Impressum:** <https://coldfrogames.online/impressum.html><br>
**Datenschutz:** <https://coldfrogames.online/datenschutz.html>

Copyright © 2026 Marvin Jaenich (ColdFro Games)

## Lizenz

Bandit Translate ist freie Software unter der GNU General Public License, Version 3 oder später. Der
vollständige Text steht in [LICENSE](LICENSE). Das Programm wird ohne jede Gewährleistung
weitergegeben, soweit das Gesetz das zulässt (Abschnitte 15 bis 17 der Lizenz).

## Zusatzbedingungen nach Abschnitt 7 der GPL

Sie gelten für die Teile, die von ColdFro Games stammen, nicht für die Fremdsoftware weiter unten.

1. **Veränderte Fassungen** müssen als verändert erkennbar sein. Sie dürfen ihre Herkunft nicht falsch
   darstellen (Abschnitt 7 c).
2. **Name und Figur:** „ColdFro Games“ und „Marvin Jaenich“ dürfen ohne schriftliche Erlaubnis nicht für
   Werbung verwendet werden (Abschnitt 7 d). Die Lizenz gibt keine Kennzeichenrechte am Namen
   „ColdFro Games“ und an der Figur „Normen“ (Abschnitt 7 e).

Wer das unveränderte Programm weitergibt, darf Name und Figur selbstverständlich darin lassen.

## Fremdsoftware

Alle Lizenztexte stehen in [app/lizenzen.txt](app/lizenzen.txt) und im Programm unter „Info & Impressum“.

| Software | Stand | Lizenz | Änderungen | Quellcode |
| --- | --- | --- | --- | --- |
| Bergamot Translator (enthält Marian, SentencePiece, intgemm, ssplit-cpp) | v0.4.5 (4917c11) | MPL-2.0 | keine | [browsermt/bergamot-translator](https://github.com/browsermt/bergamot-translator/tree/4917c1124e394acd8deb78100b7c81a69999ffe8) |
| Sprachmodelle von Mozilla (Firefox Translations) | siehe `app/models/catalog.json` | MPL-2.0 | keine | [mozilla/firefox-translations-models](https://github.com/mozilla/firefox-translations-models), [mozilla/translations](https://github.com/mozilla/translations) |
| Kiswahili-Modelle aus dem HPLT-Projekt (University of Edinburgh, Charles University) | siehe `app/models/catalog.json` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | am 28.12.2026 mit `tools/convert-marian.py` von 32 auf 8 Bit verkleinert | [HPLT/translate-sw-en](https://huggingface.co/HPLT/translate-sw-en-v1.0-hplt), [HPLT/translate-en-sw](https://huggingface.co/HPLT/translate-en-sw-v1.0-hplt) |
| eSpeak NG über das npm-Paket espeak-ng | 1.0.2 | GPL-3.0-or-later | `espeak-ng.js` am 23.12.2026 von ES-Modul auf klassisches Skript umgestellt | [ianmarmour/espeak-ng.js](https://github.com/ianmarmour/espeak-ng.js/tree/eec88dbcc1482b1a03a76cf9d2025a0acde8982e), [espeak-ng/espeak-ng](https://github.com/espeak-ng/espeak-ng) |
| Electron und Chromium (nur Windows und Linux) | 45.8.2 | MIT, BSD und weitere | keine | [electron/electron](https://github.com/electron/electron) |
| Koffi (nur Windows) | 3.5.1 | MIT | keine | [Koromix/koffi](https://github.com/Koromix/koffi) |

## Maschinelle Übersetzung

Übersetzungen entstehen automatisch und können falsch sein. Sie eignen sich nicht als alleinige Grundlage
für Verträge, medizinische Entscheidungen oder Schreiben an Behörden.
