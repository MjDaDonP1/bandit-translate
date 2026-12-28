/* Bandit Translate - Desktop-Hülle für Windows und Linux.
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";
const { app, BrowserWindow, clipboard, globalShortcut, ipcMain, net, protocol, screen, session, shell } = require("electron");
const fs = require("fs/promises");
const path = require("path");

const HOTKEY = "Alt+Shift+Q";
// Weitere Sprachpakete liegen im Repo auf GitHub, als Ersatz auf der Webseite. BANDIT_PACKS überschreibt die Adressen zum Testen.
const PACKS = (process.env.BANDIT_PACKS || "https://raw.githubusercontent.com/MjDaDonP1/bandit-translate/main/packs/ https://coldfrogames.online/tools/bandit-translate/packs/").split(" ");
const ROOT = app.isPackaged ? path.join(process.resourcesPath, "web") : path.join(__dirname, "..", "app");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png",
  ".wasm": "application/wasm" };
let win = null;

protocol.registerSchemesAsPrivileged([
  { scheme: "bandit", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

// Zweiter Start holt das vorhandene Fenster nach vorn. Unter Linux lässt sich so
// auch ein eigenes Tastenkürzel im System anlegen, das einfach das Programm startet.
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => { if (win) (win.isVisible() ? win.hide() : reveal()); });
  app.whenReady().then(start);
}
app.on("window-all-closed", () => app.quit());
app.on("will-quit", () => globalShortcut.unregisterAll());

async function serve(request) {
  const rel = decodeURIComponent(new URL(request.url).pathname).replace(/^\/+/, "") || "index.html";
  if (/^packs\/[\w.-]+$/.test(rel)) {
    let status = 503;
    for (const base of PACKS) {
      try {
        const r = await net.fetch(base + rel.slice(6), { credentials: "omit" });
        if (r.ok) return r;
        status = r.status;
      } catch { /* nächste Adresse */ }
    }
    return new Response("", { status });
  }
  const file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT + path.sep)) return new Response("", { status: 403 });
  try {
    return new Response(await fs.readFile(file), {
      headers: { "content-type": TYPES[path.extname(file)] || "application/octet-stream" },
    });
  } catch {
    return new Response("", { status: 404 });
  }
}

function start() {
  protocol.handle("bandit", serve);
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, done) => done(false));

  const { workArea } = screen.getPrimaryDisplay();
  const width = 660, height = 370, keyboard = 250;
  win = new BrowserWindow({
    width, height, minWidth: 560, minHeight: 300,
    x: workArea.x + Math.round((workArea.width - width) / 2),
    y: workArea.y + workArea.height - height - 40,
    frame: false, alwaysOnTop: true, show: false, backgroundColor: "#04102a", title: "Bandit Translate",
    icon: path.join(ROOT, "icons", "icon-512.png"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), backgroundThrottling: false },
  });
  win.setMenu(null);
  // Links aus dem Info-Bereich öffnet der normale Browser, nie dieses Fenster
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https:\/\/coldfrogames\.online\/|https:\/\/github\.com\/MjDaDonP1\/|mailto:hello@coldfrogames\.online$)/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e) => e.preventDefault());
  win.once("ready-to-show", reveal);
  win.loadURL("bandit://app/index.html");

  ipcMain.on("hide", () => win.hide());
  ipcMain.on("quit", () => app.quit());
  // Bildschirmtastatur: Das Fenster wächst nach oben und wieder zurück, die Unterkante bleibt, wo sie ist
  ipcMain.on("keyboard", (_e, on) => {
    const b = win.getBounds(), area = screen.getDisplayMatching(b).workArea;
    const tall = Math.max(300, Math.min(area.height, b.height + (on ? keyboard : -keyboard)));
    win.setBounds({ ...b, height: tall, y: Math.max(area.y, Math.min(b.y + b.height, area.y + area.height) - tall) });
  });
  // Liegt in jeder fertigen Fassung neben dem Programm
  ipcMain.on("licenses", () => shell.openPath(path.join(path.dirname(process.execPath), "LICENSES.chromium.html")));
  ipcMain.on("copy", (_e, text) => clipboard.writeText(String(text)));

  if (!globalShortcut.register(HOTKEY, toggle)) console.error(`${HOTKEY} ist schon von einem anderen Programm belegt.`);
}

function reveal() {
  win.show();
  win.focus();
}

let capturing = false;
async function toggle() {
  if (win.isVisible()) return win.hide();
  if (capturing) return;
  capturing = true;
  try {
    const text = await selection();
    reveal();
    win.webContents.send("text", text);
  } finally {
    capturing = false;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Den im anderen Programm markierten Text holen. */
async function selection() {
  // Linux merkt sich jede Markierung von selbst
  if (process.platform === "linux") return clipboard.readText("selection");
  if (process.platform !== "win32") return "";

  // Windows: Strg + C an das aktive Programm schicken, danach die Zwischenablage zurücksetzen
  const user32 = require("koffi").load("user32.dll");
  const down = user32.func("int16 __stdcall GetAsyncKeyState(int key)");
  const key = user32.func("void __stdcall keybd_event(uint8 vk, uint8 scan, uint32 flags, uintptr_t extra)");
  const count = user32.func("uint32 __stdcall GetClipboardSequenceNumber()");
  const SHIFT = 0x10, CTRL = 0x11, ALT = 0x12, C = 0x43, UP = 2;

  // Erst warten, bis Alt und Shift losgelassen sind, sonst käme Strg+Alt+Shift+C an
  for (let i = 0; i < 60 && [SHIFT, ALT].some((k) => down(k) < 0); i++) await sleep(25);
  const before = clipboard.readText(), seq = count();
  key(CTRL, 0, 0, 0); key(C, 0, 0, 0); key(C, 0, UP, 0); key(CTRL, 0, UP, 0);
  for (let i = 0; i < 30 && count() === seq; i++) await sleep(25);
  if (count() === seq) return "";
  await sleep(40);
  const text = clipboard.readText();
  if (before) clipboard.writeText(before);
  return text;
}
