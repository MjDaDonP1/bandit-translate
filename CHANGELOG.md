# Änderungen

## 1.2.1 (28.12.2026)

**Neu**
- RESET unter dem Hebel: beendet die Vokabelrunde, leert Text und Übersetzung und bringt dich auf Anfang. Noch einmal gedrückt stellt es auch die Sprachen zurück
- RESET bricht auch eine laufende Übersetzung und das Laden eines Sprachpakets ab

**Geändert**
- Weitere Sprachen kommen von GitHub, aus dem Ordner `packs/` in diesem Projekt. Klappt das nicht, versucht es das Programm auf coldfrogames.online
- „Quellcode und Updates“ führt direkt zu GitHub

**Behoben**
- Handy: In der Vokabelrunde verdeckte die Tastatur das gesuchte Wort, die Zeit und am Ende das Ergebnis
- „Sprachen tauschen“ nach einer Runde übernahm die Meldung „ERGEBNIS“ als Text

## 1.2.0 (28.12.2026)

**Neu**
- Bildschirmtastatur für jede Sprache, auch kyrillisch. Klein auf der Taste steht, wie sie klingt, darüber die genaue Aussprache
- Kiswahili, in beide Richtungen
- „?“ erklärt, wie man Lautschrift liest: Leseanleitung mit Beispiel, die Zeichen der eigenen Zeile und alle Zeichen je Sprache
- Lautschrift erscheint schon beim Tippen, für beide Sprachen in einer eigenen Zeile

**Geändert**
- 7 Sprachen statt 13: Deutsch, Englisch, Kiswahili, Französisch, Spanisch, Italienisch und Russisch
- Sprachpakete sind gepackt und brauchen zusammen 261 MB statt 633 MB
- Lautschrift neu geprüft und in Wörterbuch-Schreibweise. Russisch und Kiswahili haben eigene Ausspracheregeln
- Rund 10.000 häufige Wörter mit dem Wiktionary verglichen, mehrere hundert Aussprachen berichtigt
- Russisch ohne ё wird richtig gelesen: „еще“ klingt wie „ещё“

**Behoben**
- Vokabelrunde fragt eine geprüfte Wortliste ab. Vorher kamen einzelne Wörter vom Übersetzer und waren oft falsch
- Vokabelrunde startet in allen Sprachen sofort und ohne Internet
- Häufige einzelne Wörter kommen aus derselben Wortliste, zum Beispiel wurde „hour“ vorher gar nicht übersetzt

## 1.1.0 (28.12.2026)

**Neu**
- „Info & Impressum“: Herausgeber, Version, Datenschutz und alle Lizenztexte, erreichbar über den Knopf mit der Figur
- `BanditTranslate.html`: eine einzige Datei für den Browser. Doppelklick genügt, Deutsch und Englisch laufen ohne Internet
- Herausgeber und Copyright stehen auch in den Eigenschaften der Windows- und Linux-Programme

**Geändert**
- Weitere Sprachen kommen von `coldfrogames.online/tools/bandit-translate/`, große Pakete in Teilen. Vorher hätten Japanisch, Chinesisch und Russisch nicht geladen werden können
- Downloads heißen bei jeder Version gleich, damit Links auf die neueste Version gültig bleiben

## 1.0.0 (23.12.2026)

Erste Version für Windows, Linux, Android und Browser. Neu geschrieben nach dem Vorbild des
Python-Übersetzungstools.

- Übersetzung auf dem eigenen Gerät, Deutsch und Englisch sofort offline
- 11 weitere Sprachen, werden bei Bedarf einmalig geladen
- Lautschrift, Vokabelrunde auf Zeit
- Windows und Linux: Tastenkürzel Alt + Shift + Q übernimmt markierten Text
- Android: „Bandit Translate“ im Menü für markierten Text
