/* Bandit Translate - Erklärungen zur Lautschrift: Zeichen|Beispielwort|Lautschrift|so klingt es.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
 * Die Lautschrift der Beispiele muss genau dem entsprechen, was phonetics.js ausgibt. tests/run_tests.py prüft das. */
"use strict";

const SOUNDS = {
  de: `ç|ich|ɪç|heller ich-Laut, hauchiges ch vorn am Gaumen
x|Bach|bax|dunkler ach-Laut, hinten im Hals
ʃ|Schule|ˈʃuːlə|sch
ʒ|Journalist|ʒʊʁnaˈlɪst|weiches, stimmhaftes sch
ŋ|Ding|dɪŋ|ng als ein Laut, ohne hörbares g
ʁ|rot|ʁoːt|deutsches r, hinten am Zäpfchen
ɐ|Wasser|ˈvasɐ|dunkles, kurzes a: die Endung -er
ɐ̯|Uhr|uːɐ̯|dasselbe dunkle a, nur ganz kurz angehängt
ə|bitte|ˈbɪtə|unbetontes, dumpfes e
z|Sonne|ˈzɔnə|weiches, summendes s
s|Wasser|ˈvasɐ|scharfes s wie ß
v|Wasser|ˈvasɐ|deutsches w
j|ja|jaː|j
ts|Zug|tsuːk|z, also t und s zusammen
tʃ|deutsch|dɔʏtʃ|tsch
pf|Apfel|ˈapfəl|p und f zusammen
ɪ|bitte|ˈbɪtə|kurzes, lockeres i
ʊ|Mutter|ˈmʊtɐ|kurzes, lockeres u
ʏ|hübsch|hʏpʃ|kurzes, lockeres ü
ɛ|Bett|bɛt|kurzes, offenes e, wie ä
ɔ|Post|pɔst|kurzes, offenes o
œ|Köln|kœln|kurzes, offenes ö
i|Musik|muˈziːk|geschlossenes i, mit ː lang wie in „viel“
u|gut|ɡuːt|geschlossenes u, mit ː lang
y|Übung|ˈyːbʊŋ|geschlossenes ü, mit ː lang
e|See|zeː|geschlossenes e, mit ː lang
o|Brot|bʁoːt|geschlossenes o, mit ː lang
ø|schön|ʃøːn|geschlossenes ö, mit ː lang
aɪ|mein|maɪn|ei
aʊ|Haus|haʊs|au
ɔʏ|heute|ˈhɔʏtə|eu und äu
ɑ̃|Restaurant|ˌʁɛstoˈʁɑ̃|a durch die Nase, in französischen Wörtern`,
  en: `θ|think|θɪŋk|stimmloses th: Zungenspitze an die Zähne, Luft durchblasen
ð|this|ðɪs|stimmhaftes th: genauso, aber mit Stimme
w|water|ˈwɔːɾɚ|w mit runden Lippen, fast wie ein kurzes u
ɹ|red|ɹɛd|englisches r: Zunge zurück, nichts rollen
v|very|ˈvɛɹi|deutsches w wie in „Wasser“
z|zoo|zuː|weiches, summendes s
s|see|siː|scharfes s wie ß
j|yes|jɛs|deutsches j
ŋ|thing|θɪŋ|ng wie in „Ding“
ʃ|she|ʃiː|sch
ʒ|measure|ˈmɛʒɚ|weiches sch wie in „Journal“
tʃ|church|tʃɝtʃ|tsch
dʒ|judge|dʒʌdʒ|dsch wie in „Dschungel“
ɾ|water|ˈwɔːɾɚ|t oder d zwischen Vokalen, ganz kurz angetippt
n̩|button|ˈbʌʔn̩|n als eigene Silbe, ohne Vokal davor
ʔ|button|ˈbʌʔn̩|kleiner Stopp im Hals, wie vor „acht“ in „be-achten“
æ|cat|kæt|zwischen a und ä, Mund weit auf
ʌ|cup|kʌp|kurzes a
ɑ|father|ˈfɑːðɚ|langes, dunkles a
ɔ|morning|ˈmɔːɹnɪŋ|offenes o wie in „Post“, mit ː lang
ɛ|red|ɹɛd|kurzes, offenes e wie in „Bett“
ə|about|əˈbaʊt|unbetontes, dumpfes e wie in „bitte“
ɚ|doctor|ˈdɑːktɚ|unbetontes -er mit englischem r darin
ɝ|bird|bɝd|betontes ö-ähnliches er mit englischem r darin
ɪ|big|bɪɡ|kurzes, lockeres i wie in „bitte“
i|see|siː|geschlossenes i, mit ː lang wie in „viel“
ʊ|good|ɡʊd|kurzes, lockeres u wie in „Mutter“
u|school|skuːl|geschlossenes u, mit ː lang
eɪ|day|deɪ|e gleitet zu i
oʊ|go|ɡoʊ|o gleitet zu u
aɪ|light|laɪt|ei
aʊ|house|haʊs|au
ɔɪ|boy|bɔɪ|eu wie in „heute“`,
  sw: `a|baba|ˈbaba|immer klares a
ɛ|pesa|ˈpɛsa|offenes e wie in „Bett“
i|kiti|ˈkiti|klares i
ɔ|moto|ˈmɔtɔ|offenes o wie in „Post“
u|kuku|ˈkuku|klares u
ð|dhahabu|ðaˈhabu|stimmhaftes th wie in engl. „this“
θ|thelathini|θɛlaˈθini|stimmloses th wie in engl. „think“
ɣ|ghali|ˈɣali|weicher Reibelaut hinten im Hals, fast wie ein sanftes deutsches r
x|kheri|ˈxɛɾi|ch wie in „Bach“, viele sprechen einfach h
ŋ|ng'ombe|ˈŋɔmbɛ|ng wie in „Ding“, auch am Wortanfang
ŋɡ|ngoma|ˈŋɡɔma|ng mit hörbarem g danach, wie in „Tango“
ɲ|nyumba|ˈɲumba|nj wie in „Cognac“
tʃ|chai|ˈtʃai|tsch
dʒ|jambo|ˈdʒambɔ|dsch wie in „Dschungel“
ʃ|shule|ˈʃulɛ|sch
j|yeye|ˈjɛjɛ|deutsches j
w|watu|ˈwatu|w mit runden Lippen wie in engl. „water“
v|vitabu|viˈtabu|deutsches w wie in „Wasser“
z|zawadi|zaˈwadi|weiches, summendes s
s|samaki|saˈmaki|scharfes s wie ß
ɾ|habari|haˈbaɾi|r, einmal kurz mit der Zungenspitze angetippt
m̩|mtoto|m̩ˈtɔtɔ|m als eigene Silbe: summen, dann weiter
n̩|nchi|ˈn̩tʃi|n als eigene Silbe: erst n, dann weiter`,
  fr: `ɑ̃|enfant|ɑ̃ˈfɑ̃|a durch die Nase
ɛ̃|vin|vɛ̃|ä durch die Nase
ɔ̃|maison|mɛˈzɔ̃|o durch die Nase
œ̃|un|œ̃|ö durch die Nase, viele sprechen ɛ̃
ʁ|rouge|ʁuʒ|r hinten am Zäpfchen, wie im Deutschen
ʒ|jour|ʒuʁ|weiches, stimmhaftes sch wie in „Journal“
ʃ|chat|ʃa|sch
ɲ|montagne|mɔ̃ˈtaɲ|nj wie in „Cognac“
ɥ|nuit|nɥi|ganz kurzes ü, gleitet sofort in den nächsten Vokal
w|oui|wi|w mit runden Lippen, fast wie ein kurzes u
j|fille|fij|deutsches j
v|ville|vil|deutsches w wie in „Wasser“
z|maison|mɛˈzɔ̃|weiches, summendes s
s|merci|mɛʁˈsi|scharfes s wie ß
y|rue|ʁy|ü
ø|peu|pø|geschlossenes ö wie in „schön“
œ|peur|pœʁ|offenes ö wie in „Köln“
e|été|eˈte|geschlossenes e wie in „See“, nur kurz
ɛ|mer|mɛʁ|offenes e wie in „Bett“
ə|petit|pəˈti|dumpfes e wie in „bitte“
o|eau|o|geschlossenes o wie in „Brot“, nur kurz
ɔ|homme|ɔm|offenes o wie in „Post“
i|vie|vi|klares i
u|nous|nu|klares u`,
  es: `θ|gracias|ˈɡɾaθjas|gelispeltes s wie in engl. „think“. In Lateinamerika: s
ð|nada|ˈnaða|weiches d, fast wie in engl. „this“
β|trabajo|tɾaˈβaxo|weiches b, die Lippen schließen nicht ganz
ɣ|agua|ˈaɣwa|weiches g, die Luft strömt durch
x|jamón|xaˈmon|ch wie in „Bach“
ɲ|niño|ˈniɲo|nj wie in „Cognac“
ʝ|calle|ˈkaʝe|kräftiges j
tʃ|noche|ˈnotʃe|tsch
ɾ|pero|ˈpeɾo|r, einmal kurz mit der Zungenspitze angetippt
r|perro|ˈpero|kräftig gerolltes Zungenspitzen-r
w|huevo|ˈweβo|kurzes u, gleitet in den nächsten Vokal
j|bien|bjen|deutsches j, ganz kurz
ŋ|tango|ˈtaŋɡo|ng wie in „Tango“
s|casa|ˈkasa|scharfes s wie ß
e|queso|ˈkeso|klares e, nie dumpf
i|vino|ˈbino|klares i
o|hola|ˈola|klares o
u|uno|ˈuno|klares u`,
  it: `ʎ|famiglia|faˈmiʎʎa|lj, als ein Laut
ɲ|bagno|ˈbaɲɲo|nj wie in „Cognac“
tʃ|ciao|ˈtʃao|tsch
dʒ|giorno|ˈdʒorno|dsch wie in „Dschungel“
ts|pizza|ˈpittsa|z wie in „Zug“
dz|zanzara|dzanˈdzara|weiches z: d und summendes s zusammen
ʃ|scena|ˈʃɛna|sch
z|casa|ˈkaza|weiches, summendes s
s|sole|ˈsole|scharfes s wie ß
v|vino|ˈvino|deutsches w wie in „Wasser“
r|rosso|ˈrosso|mit der Zungenspitze gerollt
j|chiesa|ˈkjɛza|deutsches j, ganz kurz
w|uomo|ˈwɔmo|kurzes u, gleitet in den nächsten Vokal
ŋ|anche|ˈaŋke|ng wie in „Tango“
e|perché|perˈke|geschlossenes e wie in „See“, nur kürzer
ɛ|bello|ˈbɛllo|offenes e wie in „Bett“
i|vino|ˈvino|klares i
o|ciao|ˈtʃao|geschlossenes o, nur kürzer als in „Brot“
ɔ|notte|ˈnɔtte|offenes o wie in „Post“
u|luna|ˈluna|klares u`,
  ru: `ɨ|ты|tɨ|Laut zwischen i und ü: „i“ sagen und die Zunge zurückziehen
ʐ|жена|ʐɨˈna|dunkles, stimmhaftes sch wie in „Journal“, Zungenspitze nach oben
ʂ|хорошо|xərɐˈʂo|dunkles sch, Zungenspitze nach oben
ɕː|щука|ˈɕːukə|langes, helles sch: „ich“ sagen und dabei zu sch lächeln
tɕ|чай|tɕaj|weiches tsch wie in „Tschüss“
ts|отец|ɐˈtʲets|z wie in „Zug“
dz|плацдарм|pɫɐdzˈdarm|weiches z: d und summendes s zusammen
dʑ|начдив|nɐdʑˈdʲif|weiches dsch, selten
x|хлеб|xlʲep|ch wie in „Bach“
ɣ|двухдневный|dvʊɣˈdʲnʲevnɨj|stimmhaftes ch, wie ein sanftes deutsches r
ɫ|молоко|məɫɐˈko|dunkles l wie in engl. „full“
l|большой|bɐlʲˈʂoj|helles l wie im Deutschen, steht immer mit ʲ
r|работа|rɐˈbotə|mit der Zungenspitze gerollt
j|ёлка|ˈjoɫkə|deutsches j
v|вода|vɐˈda|deutsches w wie in „Wasser“
z|зуб|zup|weiches, summendes s
s|спасибо|spɐˈsʲibə|scharfes s wie ß
e|день|dʲenʲ|e wie in „See“, nur kürzer
ɛ|это|ˈɛtə|offenes e wie in „Bett“
i|книга|ˈknʲiɡə|klares i
o|молоко|məɫɐˈko|offenes o, fast nur in betonten Silben
u|друг|druk|klares u
ɐ|вода|vɐˈda|kurzes, dunkles a wie am Ende von „Wasser“
ə|молоко|məɫɐˈko|unbetontes, dumpfes e wie in „bitte“
ɪ|язык|jɪˈzɨk|kurzes, lockeres i wie in „bitte“
ʊ|мужчина|mʊˈɕːinə|kurzes, lockeres u wie in „Mutter“`,
};

/** Was man je Sprache zusätzlich wissen muss. */
const SOUND_NOTES = {
  de: ["Am Wortende werden b, d, g zu p, t, k: „Zug“ endet auf k."],
  en: ["Das ist die amerikanische Aussprache.", "Schrift und Klang passen im Englischen oft nicht zusammen: Verlass dich auf die Lautschrift, nicht auf die Buchstaben."],
  sw: ["Kiswahili wird gesprochen, wie es geschrieben wird. Jeder Vokal zählt als eigene Silbe: „taa“ sind zwei.",
    "Betont ist immer die vorletzte Silbe.", "b, d, g und j klingen bei Muttersprachlern oft leicht nach innen gesogen. Normal gesprochen versteht dich jeder."],
  fr: ["Betont wird immer das Ende des Wortes oder der Wortgruppe.", "Die meisten Konsonanten am Wortende sind stumm.",
    "Vor einem Vokal taucht am Wortende manchmal z, t oder n auf. Das ist die Bindung: „les enfants“ klingt lez ɑ̃ˈfɑ̃."],
  es: ["Das ist die Aussprache in Spanien. In Lateinamerika klingt θ wie s.", "Das h ist immer stumm, b und v klingen gleich."],
  it: ["Doppelte Zeichen wirklich doppelt so lang halten: ˈnɔtte = not-te.", "Ob e oder ɛ, o oder ɔ gesprochen wird, ist je nach Gegend verschieden."],
  ru: ["Nur die betonte Silbe klingt voll. Unbetontes o wird zu ɐ oder ə: „молоко“ klingt məɫɐˈko.",
    "ʲ macht den Konsonanten weich: Sprich ihn so, als käme sofort ein kurzes j hinterher.",
    "Am Wortende werden stimmhafte Laute stimmlos: „друг“ endet auf k.", "Kurze Wörter wie в, с und на hängen am nächsten Wort und passen sich ihm an.",
    "Die Betonung steht im Russischen nicht in der Schrift. Bei seltenen Wörtern und Namen kann sie hier falsch sein."],
};

/** Zusatzzeichen, die in allen Sprachen dasselbe bedeuten. */
const SOUND_MARKS = [
  ["ˈ", "Die Silbe danach wird am stärksten betont. Einsilbige Wörter haben kein Betonungszeichen."],
  ["ˌ", "Die Silbe danach wird etwas schwächer betont."],
  ["ː", "Der Laut davor ist lang."],
  ["ʲ", "Der Konsonant davor ist weich, wie mit einem kurzen j."],
  ["\u0303", "Schlange über dem Vokal: durch die Nase sprechen.", "ɑ̃"],
  ["\u0329", "Strich unter dem Konsonanten: Er bildet eine eigene Silbe.", "m̩"],
  ["\u032f", "Bogen unter dem Vokal: nur ganz kurz anhängen.", "ɐ̯"],
];

const soundRows = (lang) => (SOUNDS[lang] || "").split("\n").map((z) => z.split("|"));
const SOUND_UNIT = /(?:tʃ|dʒ|ts|dz|tɕ|dʑ|pf|ŋɡ|aɪ|aʊ|ɔʏ|ɔɪ|eɪ|oʊ|[^\sˈˌ…‿-])[\u0303\u0329\u032fʲː]*/gu;

/** Erklärungen für genau die Zeichen, die in einer Zeile Lautschrift vorkommen. */
function explainSounds(ipa, lang) {
  const found = new Map();
  const known = [lang, "en", "fr", "de"].map((l) => new Map(soundRows(l).map((r) => [r[0], r])));
  const look = (s) => known.map((m) => m.get(s)).find(Boolean);
  for (const unit of ipa.normalize("NFD").replace(/c\u0327/g, "ç").match(SOUND_UNIT) || []) {
    const bare = unit.replace(/[ʲː]/g, "");
    const rows = [look(unit) || look(bare)];
    if (!rows[0]) rows.splice(0, 1, ...[...bare].map(look));
    rows.filter(Boolean).forEach((r) => found.set(r[0], r));
  }
  return [...found.values()];
}
