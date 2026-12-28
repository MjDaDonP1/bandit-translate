/* Bandit Translate - Oberfläche und Vokabelrunde.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";

const ROUND_WORDS = 10;
const ROUND_TIMES = [60, 90, 120, 30, 45];
const START = ["en", "de"];
const ASK = "Text eingeben oder einfügen";

const $ = (id) => document.getElementById(id);
const shell = window.BanditShell || null;       // Desktop- oder Android-App, im Browser null
const android = !!(shell && shell.isAndroid);
const desktop = !!shell && !android;
const ui = { busy: false, game: null, secs: ROUND_TIMES[0], lampJob: null, job: 0, phon: [], phonJob: 0, note: false };

/* ----------------------------------------------------------------- Anzeige */
function status(text, tone = "neon") {
  $("stat").textContent = text;
  $("led").style.background = `var(--${tone})`;
}
/** Lautschrift anzeigen, eine Zeile je Sprache: [["ru", "prʲɪˈvʲet"], ...] */
function setPhon(rows = []) {
  ui.phon = rows.filter(([, ipa]) => ipa);
  $("phon").classList.toggle("empty", !ui.phon.length);
  $("phon").replaceChildren(...(ui.phon.length ? ui.phon : [["", "Lautschrift: erscheint beim Tippen"]]).map(([lang, ipa]) => {
    const line = document.createElement("span"), name = document.createElement("b");
    name.textContent = lang.toUpperCase();
    line.append(name, lang && " ", ipa);
    return line;
  }));
}

/** Lautschrift schon beim Tippen: kurz warten, bis die Finger ruhen. */
function phonSoon() {
  clearTimeout(ui.phonJob);
  ui.phonJob = setTimeout(async () => {
    if (ui.game || ui.busy) return;
    const lang = $("src").value, text = $("inp").value, job = ++ui.job;
    const ipa = await Phonetics.ipa(text, lang);
    if (job === ui.job && !ui.game && !ui.busy) setPhon([[lang, ipa]]);
  }, 400);
}
/** note: eine Meldung wie „ERGEBNIS“ oder ein Fehler, keine Übersetzung. */
const show = (text, note = false) => { $("out").textContent = text; $("out").scrollTop = 0; ui.note = note; };

const lamps = Array.from({ length: 10 }, () => $("lamps").appendChild(document.createElement("i")));
const paint = (fn) => lamps.forEach((l, i) => { l.className = fn(i); });
const lampsIdle = () => paint((i) => (i % 2 ? "a" : "b"));
function lampShow(frames, ms, fn) {
  clearInterval(ui.lampJob);
  let step = 0;
  ui.lampJob = setInterval(() => {
    if (step >= frames) { clearInterval(ui.lampJob); lampsIdle(); return; }
    const s = step++;
    paint((i) => fn(i, s));
  }, ms);
}
const lampsWin = (frames = 10) => lampShow(frames, 90, (i, s) => ((i + s) % 2 ? "a" : "b"));
const lampsMiss = () => lampShow(4, 110, (_, s) => (s % 2 ? "o" : "r"));

/* -------------------------------------------------------------- Übersetzen */
async function translateNow() {
  if (ui.game) return status("RESET beendet die Runde", "gold");
  if (ui.busy) return;
  const text = $("inp").value.trim();
  if (!text) return status("kein Text eingegeben", "red");
  const src = $("src").value, dst = $("dst").value, job = ++ui.job;
  ui.busy = true;
  clearTimeout(ui.phonJob);
  show(""); setPhon();
  status("übersetze lokal ...", "gold");
  try {
    const word = lookUp(text, src, dst), parts = word ? [] : chunkText(text), done = word ? [word] : [];
    show(word || "");
    for (let i = 0; i < parts.length; i++) {
      if (parts.length > 1) status(`Block ${i + 1}/${parts.length} ...`, "gold");
      done.push(...await Engine.translate([parts[i]], src, dst, (m) => { if (job === ui.job) status(m, "gold"); }));
      if (job !== ui.job) return;                            // inzwischen RESET gedrückt
      show(done.join("\n\n"));
    }
    ui.busy = false;
    status("fertig", "gold");
    const rows = [[src, await Phonetics.ipa(text, src)], [dst, await Phonetics.ipa(done.join(" "), dst)]];
    if (job === ui.job && !ui.game) setPhon(src === dst ? rows.slice(0, 1) : rows);
  } catch (e) {
    if (job !== ui.job) return;
    ui.busy = false;
    show(`Fehler: ${e.message}`, true);
    status("Fehlfunktion", "red");
  }
}

function takeText(text) {
  if (ui.game) return;
  if (!text || !text.trim()) return status("nichts markiert", "red");
  $("inp").value = cleanPdfText(text);
  translateNow();
}

/* ------------------------------------------------------------ Vokabelrunde */
function setTime(secs) {
  ui.secs = secs;
  $("time").textContent = `${secs} S`;
}
function cycleTime() {
  if (ui.game) return;
  setTime(ROUND_TIMES[(ROUND_TIMES.indexOf(ui.secs) + 1) % ROUND_TIMES.length]);
  status(`Runde: ${ROUND_WORDS} Wörter / ${ui.secs} s`, "gold");
}

/** Runde setzen oder beenden: Das Gehäuse merkt es sich, damit RESET in der Runde auffällt. */
function setGame(g) {
  if (ui.game) clearInterval(ui.game.tick);
  ui.game = g;
  $("machine").classList.toggle("playing", !!g);
  $("src").disabled = $("dst").disabled = !!g;
  $("inp").value = ""; $("inp").placeholder = g ? "Antwort eingeben, dann Enter" : ASK;
}

function gameStart() {
  if (ui.game) return status("RESET beendet die Runde", "gold");
  if (ui.busy) return;
  const src = $("src").value, dst = $("dst").value;
  $("lever").classList.add("pull");
  setTimeout(() => $("lever").classList.remove("pull"), 180);
  if (src === dst) return status("Sprachen sind gleich", "red");
  ui.job++;
  clearTimeout(ui.phonJob);
  setGame({ items: drawWords(ROUND_WORDS, src, dst), i: 0, hits: 0, wait: false, end: Date.now() + ui.secs * 1000, src });
  $("inp").focus();
  Keyboard.draw();
  gameShow();
  ui.game.tick = setInterval(gameTick, 200);
  gameTick();
}

function gameShow() {
  const g = ui.game, item = g.items[g.i];
  show(`${item.prompt}\n${"-".repeat(20)}\nWORT ${g.i + 1}/${g.items.length}   TREFFER ${g.hits}`, true);   // das Wort zuerst: Auf kleinen Bildschirmen ist nur Platz für zwei Zeilen
  setPhon();
  Phonetics.ipa(item.prompt, g.src).then((p) => {
    if (p && ui.game === g && g.items[g.i] === item) setPhon([[g.src, p]]);
  });
}

function gameTick() {
  const g = ui.game;
  if (!g) return;
  const left = Math.ceil((g.end - Date.now()) / 1000);
  if (left <= 0) return gameEnd();
  status(`Zeit ${left} s  Treffer ${g.hits}/${ROUND_WORDS}`, left > 10 ? "gold" : "red");
}

function gameSubmit() {
  const g = ui.game, user = $("inp").value.trim();
  if (g.wait || !user) return;
  $("inp").value = "";
  const { answer } = g.items[g.i];
  if (answerMatches(user, answer)) {
    g.hits++; lampsWin(); gameNext(g);
  } else {
    g.wait = true; lampsMiss();
    show(`${answer}\n${"-".repeat(20)}\nFALSCH, so ist es richtig`, true);
    setTimeout(() => gameNext(g), 1100);
  }
}

function gameNext(g) {
  if (ui.game !== g) return;
  g.wait = false;
  if (++g.i >= g.items.length || Date.now() >= g.end) return gameEnd();
  gameShow();
}

const NEXT = "HEBEL = NEUE RUNDE\nRESET = ÜBERSETZER";
function gameEnd(aborted = false) {
  const g = ui.game;
  if (!g) return;
  setGame(null);
  setPhon();
  if (Keyboard.open && Keyboard.small()) Keyboard.toggle(false);   // sonst verdeckt sie das Ergebnis
  Keyboard.draw();
  const line = "-".repeat(20);
  if (aborted) {
    show(`ABGEBROCHEN ${g.hits} / ${ROUND_WORDS}\n${line}\n${NEXT}`, true);
    return status("Runde abgebrochen", "red");
  }
  show(`ERGEBNIS ${g.hits} / ${ROUND_WORDS}\n${line}\n${NEXT}`, true);
  status(`Ergebnis ${g.hits}/${ROUND_WORDS}`, g.hits * 2 >= ROUND_WORDS ? "gold" : "red");
  if (g.hits) lampsWin(4 + g.hits * 2);
}

/* ------------------------------------------------------------------- RESET */
/** Zurück auf Anfang, als wäre das Programm gerade gestartet: Runde und Übersetzung enden, alles ist leer.
 *  Die Sprachen bleiben, wie sonst auch nach einem Neustart. Ist schon alles auf Anfang, werden auch sie zurückgesetzt. */
function reset() {
  const fresh = !ui.game && !ui.busy && !$("inp").value && !$("out").textContent && !Keyboard.open && ui.secs === ROUND_TIMES[0];
  setGame(null);
  ui.busy = false; ui.job++;
  Engine.cancel();
  clearTimeout(ui.phonJob); clearInterval(ui.lampJob);
  lampsIdle(); setPhon(); show(""); setTime(ROUND_TIMES[0]);
  if (Keyboard.open) Keyboard.toggle(false);
  if (fresh) { [$("src").value, $("dst").value] = START; langsChanged(); }
  const other = [$("src").value, $("dst").value].join() !== START.join();
  status(other ? `Bereit - nochmal: ${START.join(" → ")}` : "Bereit");
  if (matchMedia("(pointer: fine)").matches) $("inp").focus();   // am Handy klappt sonst die Tastatur auf
}

/* ------------------------------------------------------------------- Hilfe */
const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
/** Tabelle: Zeichen, Beispiel mit Lautschrift, Erklärung */
function soundTable(box, rows) {
  box.replaceChildren(...rows.map(([sign, word, ipa, text]) => {
    const line = make("div", "sound", "");
    line.append(make("b", "ipa", sign), make("span", "", text));
    if (word) { const ex = make("i", "", `${word}  `); ex.append(make("span", "ipa", ipa)); line.append(ex); }
    return line;
  }));
}
function soundList() {
  const lang = $("soundlang").value;
  $("soundnotes").replaceChildren(...SOUND_NOTES[lang].map((n) => make("li", "", n)));
  soundTable($("sounds"), soundRows(lang));
}
function openHelp() {
  const rows = new Map(ui.phon.flatMap(([lang, ipa]) => explainSounds(ipa, lang).map((r) => [r[0], r])));
  const marks = SOUND_MARKS.filter(([sign]) => "ˈˌːʲ".includes(sign) && ui.phon.some(([, ipa]) => ipa.includes(sign)));
  $("helpline").hidden = !rows.size;
  soundTable($("linesounds"), [...rows.values(), ...marks.map(([sign, text]) => [sign, "", "", text])]);
  // Zuerst die Fremdsprache zeigen, Deutsch braucht hier kaum jemand
  $("soundlang").value = [$("src").value, $("dst").value].find((l) => l !== "de") || "de";
  soundList();
  $("help").showModal();
  $("helptext").scrollTop = 0;
}

/* --------------------------------------------------------------- Bedienung */
async function copyOut() {
  const text = $("out").textContent.trim();
  if (!text || ui.note) return status("nichts zu kopieren", "red");
  try {
    if (shell && shell.copy) shell.copy(text); else await navigator.clipboard.writeText(text);
    status("kopiert", "gold");
  } catch { status("Kopieren nicht erlaubt", "red"); }
}
async function pasteIn() {
  if (ui.game) return;
  try {
    takeText(shell && shell.paste ? shell.paste() : await navigator.clipboard.readText());
  } catch {
    $("inp").focus();
    status("bitte von Hand einfügen", "gold");
  }
}
function swap() {
  if (ui.game || ui.busy) return;
  [$("src").value, $("dst").value] = [$("dst").value, $("src").value];
  const text = $("out").textContent.trim();
  if (text && !ui.note) $("inp").value = text;
  langsChanged();
}
/** Esc am PC, Zurück-Taste auf Android. */
function back() {
  if ($("help").open) $("help").close();
  else if ($("info").open) $("info").close();
  else if (Keyboard.open) Keyboard.toggle(false);
  else if (ui.game) gameEnd(true);
  else if (shell) shell.hide();
}
window.banditBack = back;
window.banditText = takeText;

function langsChanged() {
  try { localStorage.setItem("langs", `${$("src").value}-${$("dst").value}`); } catch { /* privat */ }
  Keyboard.draw();
  if ($("inp").value.trim()) phonSoon();
}

for (const [code, name] of Object.entries(LANGS)) $("soundlang").add(new Option(name, code));
$("soundlang").onchange = soundList;
soundTable($("marks"), SOUND_MARKS.map(([sign, text, shown]) => [shown || `◌${sign}`.replace(/^◌(?=[ˈˌ])/, ""), "", "", text]));
for (const id of ["src", "dst"]) {
  for (const [code, name] of Object.entries(LANGS)) $(id).add(new Option(name, code));
  $(id).onchange = langsChanged;
}
let saved = "";
try { saved = localStorage.getItem("langs") || ""; } catch { /* privat */ }
const [a, b] = saved.split("-");
$("src").value = LANGS[a] ? a : START[0];
$("dst").value = LANGS[b] ? b : START[1];

$("go").onclick = () => (ui.game ? gameSubmit() : translateNow());
$("paste").onclick = pasteIn;
$("copy").onclick = copyOut;
$("swap").onclick = swap;
$("time").onclick = cycleTime;
$("lever").onclick = gameStart;
$("reset").onclick = reset;
$("lever").oncontextmenu = (e) => { e.preventDefault(); cycleTime(); };
$("kbdbtn").onclick = () => Keyboard.toggle();
$("helpbtn").onclick = $("phon").onclick = openHelp;
$("helpclose").onclick = () => $("help").close();
$("infobtn").onclick = $("foot").onclick = () => $("info").showModal();
$("infoclose").onclick = () => $("info").close();
$("licenses").ontoggle = async () => {
  const box = $("licenses").querySelector("pre");
  if (box.textContent) return;
  box.textContent = await grab("lizenzen.txt", "text").catch(() => "Lizenztexte nicht gefunden. Sie stehen auch auf GitHub.");
};
document.querySelectorAll(".version").forEach((el) => { el.textContent = VERSION; });
$("hide").onclick = () => shell.hide();
$("quit").onclick = () => shell.quit();
$("inp").addEventListener("input", () => { if (!ui.game) phonSoon(); });

$("inp").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  ui.game ? gameSubmit() : translateNow();
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  e.preventDefault();
  if (e.shiftKey && desktop) shell.quit(); else back();
});

if (desktop) {
  document.documentElement.classList.add("shell-desktop");
  shell.onText((t) => { takeText(t); $("inp").focus(); });
  $("electron").hidden = false;
  $("chromium").onclick = () => shell.licenses();
}
if (android) {
  const t = shell.initialText();
  if (t) takeText(t);
}
if (!shell && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
lampsIdle();
setPhon();
