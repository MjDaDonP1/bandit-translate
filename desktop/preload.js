/* Bandit Translate · Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later */
"use strict";
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("BanditShell", {
  hide: () => ipcRenderer.send("hide"),
  quit: () => ipcRenderer.send("quit"),
  licenses: () => ipcRenderer.send("licenses"),
  keyboard: (on) => ipcRenderer.send("keyboard", !!on),
  copy: (text) => ipcRenderer.send("copy", text),
  onText: (fn) => ipcRenderer.on("text", (_e, text) => fn(text)),
});
