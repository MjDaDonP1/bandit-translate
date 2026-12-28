/* Bandit Translate - Bildschirmtastatur für jede Sprache. Auf und über den Tasten steht, wie sie klingen.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";

/** rows: Buchstabenreihen, extra: Sonderzeichen der Sprache.
 *  sounds: Taste|kurze Lesehilfe auf der Taste|Lautschrift|Erklärung. Was hier fehlt, klingt wie im Deutschen. */
const LAYOUTS = {
  de: { rows: ["qwertzuiopü", "asdfghjklöä", "yxcvbnmß"], sounds: `ß|ss|s|scharfes s wie in „Straße“
v|f|f|meist wie f („Vater“), in Fremdwörtern wie w („Vase“)
z|ts|ts|t und s zusammen wie in „Zug“
w||v|wie in „Wasser“
y|ü|y, ʏ|wie ü („Typ“), am Wortanfang oft wie j („Yoga“)
ä||ɛ, ɛː|wie in „Bär“
ö||øː, œ|lang wie in „schön“, kurz wie in „Köln“
ü||yː, ʏ|lang wie in „Übung“, kurz wie in „hübsch“
r||ʁ, ɐ|hinten am Zäpfchen, am Silbenende fast wie a („Uhr“)
s||z, s|vor Vokal weich („Sonne“), sonst scharf („Haus“)` },
  en: { rows: ["qwertyuiop", "asdfghjkl", "zxcvbnm'"], sounds: `a||æ, eɪ, ɑː|je nach Wort: „cat“, „day“, „father“
c||k, s|meist k („cat“), vor e, i und y scharfes s („city“)
e||ɛ, iː|je nach Wort: „red“, „me“. Am Wortende meist stumm („name“)
g||ɡ, dʒ|g wie in „go“, manchmal dsch („giant“)
i||ɪ, aɪ|je nach Wort: „big“, „light“
j|dsch|dʒ|wie in „Dschungel“
o||ɑː, oʊ|je nach Wort: „doctor“, „go“
q|kw|kw|immer mit u: „queen“
r|r|ɹ|Zunge zurück, nichts rollen: „red“
s||s, z|scharf („see“) oder weich („is“)
t||t, ɾ|zwischen Vokalen nur kurz angetippt („water“). th ist ein eigener Laut: θ („think“) oder ð („this“)
u||ʌ, uː|je nach Wort: „cup“, „blue“
v|w|v|wie in „Wasser“: „very“
w|u̯|w|runde Lippen, fast wie ein kurzes u: „water“
x||ks|„six“
y|j|j, i|am Wortanfang j („yes“), am Ende i („happy“)
z|s|z|weiches, summendes s: „zoo“
'||–|Auslassungszeichen: „don't“` },
  sw: { rows: ["qwertyuiop", "asdfghjkl", "zxcvbnm"], extra: ["ch", "dh", "gh", "kh", "ng", "ng'", "ny", "sh", "th"], sounds: `ch|tsch|tʃ|wie in „deutsch“: „chai“
dh|th|ð|stimmhaftes th wie in engl. „this“: „dhahabu“
gh|r|ɣ|weicher Reibelaut hinten im Hals, fast wie ein sanftes r: „ghali“
kh|ch|x|wie ch in „Bach“, viele sprechen einfach h: „kheri“
ng|ngg|ŋɡ|ng mit hörbarem g wie in „Tango“: „ngoma“
ng'|ng|ŋ|ng wie in „Ding“, auch am Wortanfang: „ng'ombe“
ny|nj|ɲ|wie in „Cognac“: „nyumba“
sh|sch|ʃ|wie in „Schule“: „shule“
th|th|θ|stimmloses th wie in engl. „think“: „thelathini“
e|ä|ɛ|immer offen wie in „Bett“
o||ɔ|immer offen wie in „Post“
j|dsch|dʒ|wie in „Dschungel“: „jambo“
y|j|j|wie in „ja“: „yeye“
w|u̯|w|runde Lippen wie in engl. „water“: „watu“
v|w|v|wie in „Wasser“: „vitabu“
z|s|z|weiches, summendes s: „zawadi“
s|ss|s|immer scharf: „samaki“
r|r|ɾ|einmal kurz mit der Zungenspitze angetippt: „habari“
m||m, m̩|vor einem Konsonanten eine eigene Silbe: „m-toto“
c||–|nur in ch
q||–|gibt es im Kiswahili nur in Namen
x||–|gibt es im Kiswahili nur in Namen` },
  fr: { rows: ["azertyuiop", "qsdfghjklm", "wxcvbn'"], extra: ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ"], sounds: `é|e|e|geschlossenes e wie in „See“: „été“
è|ä|ɛ|offenes e wie in „Bett“: „mère“
ê|ä|ɛ|offenes e wie in „Bett“: „tête“
ë|ä|ɛ|offenes e, getrennt vom Vokal davor: „Noël“
à|a|a|klingt wie a, unterscheidet nur Wörter: „là“
â|a|a|klingt wie a: „château“
ç|ss|s|scharfes s: „garçon“
î|i|i|klingt wie i: „île“
ï|i|i|i, getrennt vom Vokal davor: „naïf“
ô|o|o|geschlossenes o wie in „Brot“: „hôtel“
ù|u|u|nur in „où“ (wo)
û|ü|y|ü: „sûr“
œ|ö|œ, ø|ö: „œuf“, „œufs“
c||k, s|meist k („café“), vor e, i und y scharfes s („merci“)
e||ə, –|unbetont dumpf („petit“), am Wortende stumm („rue“)
g||ɡ, ʒ|meist g („gare“), vor e, i und y weiches sch („manger“)
h|–|–|immer stumm: „hôtel“
j|sh|ʒ|weiches sch wie in „Journal“: „jour“
n||n, ◌̃|am Silbenende stumm, der Vokal davor geht durch die Nase: „vin“
q|k|k|immer k: „qui“
r|r|ʁ|hinten am Zäpfchen: „rue“
s||s, z|scharf („soir“), zwischen Vokalen weich („maison“)
u|ü|y|ü: „rue“. Mit o davor klingt es u: „nous“
v|w|v|wie in „Wasser“: „ville“
w|u̯|w|runde Lippen, nur in Fremdwörtern: „week-end“
y|i|i, j|wie i: „stylo“
z|s|z|weiches, summendes s: „zéro“
'||–|Auslassungszeichen: „l'eau“` },
  es: { rows: ["qwertyuiop", "asdfghjklñ", "zxcvbnm"], extra: ["á", "é", "í", "ó", "ú", "ü", "¿", "¡"], sounds: `ñ|nj|ɲ|wie in „Cognac“: „niño“
á|a|a|betontes a: „mamá“
é|e|e|betontes e: „café“
í|i|i|betontes i: „día“
ó|o|o|betontes o: „jamón“
ú|u|u|betontes u: „azúcar“
ü|u|w|u, das man nach g wirklich spricht: „pingüino“
¿||–|steht am Anfang jeder Frage: „¿Cómo estás?“
¡||–|steht am Anfang jedes Ausrufs: „¡Hola!“
b||b, β|zwischen Vokalen sehr weich, die Lippen schließen nicht ganz
c||k, θ|meist k („casa“), vor e und i gelispelt („cerveza“)
d||d, ð|zwischen Vokalen sehr weich, fast wie in engl. „this“
g||ɡ, x|meist g („gato“), vor e und i wie ch in „Bach“ („gente“)
h|–|–|immer stumm: „hola“
j|ch|x|wie ch in „Bach“: „jamón“
l||l|doppelt (ll) wie ein kräftiges j: „calle“
q|k|k|immer mit u, zusammen k: „queso“
r|r|ɾ, r|zwischen Vokalen kurz angetippt („pero“), rr und am Wortanfang gerollt („perro“)
s|ss|s|immer scharf: „casa“
v|b|b, β|klingt genau wie b: „vino“
w||w|nur in Fremdwörtern
x||ks|„examen“. In „México“ wie ch in „Bach“
y|j|ʝ, i|kräftiges j („yo“), allein wie i („und“)
z|th|θ|gelispelt wie in engl. „think“: „zapato“` },
  it: { rows: ["qwertyuiop", "asdfghjkl", "zxcvbnm'"], extra: ["à", "è", "é", "ì", "ò", "ù"], sounds: `à|a|a|betontes a: „città“
è|ä|ɛ|betontes, offenes e wie in „Bett“: „caffè“
é|e|e|betontes, geschlossenes e wie in „See“: „perché“
ì|i|i|betontes i: „lunedì“
ò|o|ɔ|betontes, offenes o wie in „Post“: „però“
ù|u|u|betontes u: „più“
c||k, tʃ|meist k („casa“), vor e und i tsch („ciao“)
g||ɡ, dʒ|meist g („gatto“), vor e und i dsch („giorno“). gn = ɲ („bagno“), gli = ʎ („figlio“)
h|–|–|stumm. Macht c und g hart: „che“ klingt ke
q|k|kw|immer mit u: „quando“
r|r|r|mit der Zungenspitze gerollt: „rosso“
s||s, z|scharf („sole“), zwischen Vokalen oft weich („casa“). sc vor e und i = ʃ („scena“)
v|w|v|wie in „Wasser“: „vino“
z|ts|ts, dz|wie in „Zug“ („pizza“), manchmal weich („zanzara“)
j||j|nur in Fremdwörtern
k||k|nur in Fremdwörtern
w||w, v|nur in Fremdwörtern
x||ks|nur in Fremdwörtern
y||j, i|nur in Fremdwörtern
'||–|Auslassungszeichen: „l'acqua“` },
  ru: { rows: ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбюё"], sounds: `а|a|a, ɐ, ə|a wie in „kann“, unbetont kürzer und dunkler
б|b|b|b, am Wortende p
в|w|v|w wie in „Wasser“, am Wortende f
г|g|ɡ|g wie in „gut“, am Wortende k. In den Endungen -ого und -его wie w
д|d|d|d, am Wortende t
е|je|je, ʲe|am Wortanfang und nach Vokal je, nach Konsonant e und der Konsonant wird weich
ё|jo|jo, ʲo|jo wie in „Joghurt“, immer betont
ж|sh|ʐ|dunkles, stimmhaftes sch wie in „Journal“
з|s|z|weiches, summendes s wie in „Sonne“
и|i|i, ɪ|i wie in „viel“, macht den Konsonanten davor weich
й|j|j|j wie in „ja“, nach Vokal wie das i in „Mai“
к|k|k|k ohne Hauch, wie in „Skat“
л|l|ɫ, lʲ|dunkles l wie in engl. „full“, vor ь, е, ё, и, ю, я helles l
м|m|m|m
н|n|n|n
о|o|o, ɐ, ə|nur betont ein o wie in „Post“, unbetont fast wie a
п|p|p|p ohne Hauch, wie in „Spiel“
р|r|r|mit der Zungenspitze gerollt
с|ss|s|scharfes s wie ß
т|t|t|t ohne Hauch, wie in „Stein“
у|u|u, ʊ|u wie in „gut“
ф|f|f|f
х|ch|x|ch wie in „Bach“
ц|z|ts|z wie in „Zug“
ч|tsch|tɕ|weiches tsch wie in „Tschüss“
ш|sch|ʂ|dunkles sch, Zungenspitze nach oben
щ|schj|ɕː|langes, helles sch: „ich“ sagen und dabei zu sch lächeln
ъ|hart|–|Härtezeichen: selbst stumm, trennt Konsonant und Vokal („объект“)
ы|y|ɨ|zwischen i und ü: „i“ sagen und die Zunge zurückziehen
ь|weich|ʲ|Weichheitszeichen: selbst stumm, macht den Konsonanten davor weich („день“)
э|ä|ɛ|offenes e wie in „Bett“
ю|ju|ju, ʲu|ju wie in „Jugend“, nach Konsonant u und der Konsonant wird weich
я|ja|ja, ʲa|ja, nach Konsonant a und der Konsonant wird weich` },
};
const SYMBOLS = ["1234567890", "-/:;()€&@\"", "+=%*#_°„“"];

const layoutSounds = (lang) => new Map(LAYOUTS[lang].sounds.split("\n").map((z) => {
  const [key, label, ipa, text] = z.split("|");
  return [key, { label, ipa, text }];
}));

const Keyboard = {
  open: false, shift: false, symbols: false, sounds: null, hold: null,

  /** In der Vokabelrunde wird in der Zielsprache geantwortet, sonst in der Ausgangssprache geschrieben. */
  lang: () => (ui.game ? $("dst") : $("src")).value,

  toggle(on = !this.open) {
    this.open = on; this.shift = this.symbols = false;
    $("kbd").hidden = !on;
    $("machine").classList.toggle("kbd-open", on);
    $("kbdbtn").setAttribute("aria-pressed", on);
    $("inp").inputMode = on ? "none" : "";                  // sonst klappt am Handy zusätzlich die eigene Tastatur auf
    if (shell && shell.keyboard) shell.keyboard(on);        // PC-Fenster wird höher
    if (on) { this.draw(); $("inp").focus({ preventScroll: true }); }
  },

  draw() {
    if (!this.open) return;
    const lang = this.lang(), { rows, extra } = LAYOUTS[lang];
    this.sounds = layoutSounds(lang);
    this.tell("");
    const letters = this.symbols ? SYMBOLS.map((r) => [...r]) : rows.map((r) => [...r]);
    const last = letters.length - 1;
    letters[last] = [...(this.symbols ? [] : ["⇧"]), ...letters[last], "⌫"];
    if (extra && !this.symbols) letters.unshift(extra);
    letters.push([this.symbols ? "ABC" : "123", ",", " ", ".", "?", "!", "⏎"]);
    $("keys").replaceChildren(...letters.map((row) => {
      const line = document.createElement("div");
      line.append(...row.map((k) => this.key(k)));
      return line;
    }));
  },

  key(k) {
    const b = document.createElement("button"), s = this.symbols ? null : this.sounds.get(k);
    b.type = "button"; b.tabIndex = -1; b.dataset.key = k;
    const face = document.createElement("span");
    face.textContent = k === " " ? LANGS[this.lang()] : this.shift && /\p{L}/u.test(k) && k !== "ABC" ? this.upper(k) : k;
    b.append(face);
    if (s && s.label) { const small = document.createElement("small"); small.textContent = s.label; b.append(small); }
    if (/^(⇧|⌫|⏎|123|ABC| )$/.test(k)) b.className = k === " " ? "space" : k === "⏎" ? "wide main" : "wide";
    if (k === "⇧") b.setAttribute("aria-pressed", this.shift);
    b.setAttribute("aria-label", { "⇧": "Großbuchstabe", "⌫": "Löschen", "⏎": "Abschicken", " ": "Leerzeichen", 123: "Zahlen und Zeichen", ABC: "Buchstaben" }[k]
      || (s ? `${k}, ${s.text}` : k));
    b.onpointerdown = (e) => { e.preventDefault(); this.press(k); if (k === "⌫") this.hold = setTimeout(() => { this.hold = setInterval(() => this.press(k), 60); }, 400); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => { clearTimeout(this.hold); clearInterval(this.hold); };
    b.onpointerenter = () => this.tell(k);
    b.onclick = (e) => { if (e.detail === 0) this.press(k); };   // Bedienhilfen lösen nur einen Klick aus
    return b;
  },

  upper: (k) => k[0].toLocaleUpperCase() + k.slice(1),

  /** Zeile über den Tasten: Buchstabe, Lautschrift, Erklärung. */
  tell(k) {
    const s = this.sounds.get(k), letter = /^\p{L}/u.test(k) && k !== "ABC";
    if (!s && !letter) { $("keyinfo").textContent = `${LANGS[this.lang()]}: Zeig auf eine Taste, dann steht hier, wie sie klingt.`; return; }
    const big = document.createElement("b"), ipa = document.createElement("i");
    big.textContent = letter ? `${this.upper(k)} ${k}` : k;
    ipa.textContent = s && s.ipa && s.ipa !== "–" ? `[${s.ipa}]` : "";
    $("keyinfo").replaceChildren(big, " ", ipa, ipa.textContent ? " " : "", s ? s.text : "wie im Deutschen");
  },

  press(k) {
    const inp = $("inp");
    if (k === "⏎") { if (this.small() && !ui.game) this.toggle(false); ui.game ? gameSubmit() : translateNow(); return; }
    if (k === "⇧") { this.shift = !this.shift; return this.draw(); }
    if (k === "123" || k === "ABC") { this.symbols = !this.symbols; return this.draw(); }
    this.tell(k);
    const a = inp.selectionStart, b = inp.selectionEnd;
    if (k === "⌫") {
      if (a === b && !a) return;
      const back = a === b ? ([...inp.value.slice(0, a)].pop() || "").length : 0;
      inp.setRangeText("", a - back, b, "end");
    } else inp.setRangeText(this.shift && /\p{L}/u.test(k) ? this.upper(k) : k, a, b, "end");
    if (document.activeElement !== inp) inp.focus({ preventScroll: true });
    inp.scrollTop = inp.scrollHeight;
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    if (this.shift && k !== "⌫") { this.shift = false; this.draw(); this.tell(k); }
  },

  /** Auf kleinen Bildschirmen verdeckt die Tastatur das Ergebnis und geht beim Übersetzen zu. */
  small: () => matchMedia("(max-width: 620px), (max-height: 480px)").matches,
};
