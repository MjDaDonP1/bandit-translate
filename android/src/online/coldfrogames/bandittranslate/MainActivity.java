/*
 * Bandit Translate - Android-Hülle
 * Copyright (C) 2026 Marvin Jaenich (ColdFro Games) - https://coldfrogames.online
 * SPDX-License-Identifier: GPL-3.0-or-later
 */
package online.coldfrogames.bandittranslate;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.Callable;
import java.util.concurrent.FutureTask;

import org.json.JSONObject;

public class MainActivity extends Activity {

    // Eigene, nur in der App gültige Adresse. Über https funktionieren
    // Hintergrundprozesse und Speicher wie auf einer echten Webseite.
    private static final String HOST = "bandit.local";

    // Weitere Sprachpakete liegen im Repo auf GitHub, als Ersatz auf der Webseite
    private static final String[] PACKS = {
        "https://raw.githubusercontent.com/MjDaDonP1/bandit-translate/main/packs/",
        "https://coldfrogames.online/tools/bandit-translate/packs/",
    };

    private WebView web;
    private String pending = "";
    private boolean ready = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        pending = textFrom(getIntent());

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setBackgroundColor(0xFF04102A);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setWebViewClient(new Assets());
        web.addJavascriptInterface(new Bridge(), "BanditShell");
        setContentView(web);
        web.loadUrl("https://" + HOST + "/index.html");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String text = textFrom(intent);
        if (text.isEmpty()) return;
        if (ready) web.evaluateJavascript("banditText(" + JSONObject.quote(text) + ")", null);
        else pending = text;
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("banditBack()", null);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private static String textFrom(Intent intent) {
        if (intent == null) return "";
        CharSequence t = null;
        if ("android.intent.action.PROCESS_TEXT".equals(intent.getAction())) {
            t = intent.getCharSequenceExtra("android.intent.extra.PROCESS_TEXT");
        } else if (Intent.ACTION_SEND.equals(intent.getAction())) {
            t = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
        }
        return t == null ? "" : t.toString();
    }

    /** Liefert die Programmdateien aus der App; nach außen gehen nur Sprachpakete. */
    private class Assets extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) return null;
            String path = url.getPath() == null ? "" : url.getPath().replaceFirst("^/+", "");
            try {
                if (path.matches("packs/[\\w.-]+")) {
                    return new WebResourceResponse("application/octet-stream", null, pack(path.substring(6)));
                }
                return new WebResourceResponse(type(path), path.endsWith(".png") || path.endsWith(".wasm") || path.endsWith(".bin") ? null : "utf-8",
                        getAssets().open(path.isEmpty() ? "index.html" : path));
            } catch (IOException e) {
                WebResourceResponse r = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
                r.setStatusCodeAndReasonPhrase(404, "Not Found");
                return r;
            }
        }

        /** Sprachpaket holen, notfalls von der nächsten Adresse. */
        private InputStream pack(String name) throws IOException {
            IOException last = null;
            for (String base : PACKS) {
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(base + name).openConnection();
                    c.setConnectTimeout(20000);
                    c.setReadTimeout(60000);
                    if (c.getResponseCode() == 200) return c.getInputStream();
                    last = new IOException("HTTP " + c.getResponseCode());
                } catch (IOException e) {
                    last = e;
                }
            }
            throw last;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            if (HOST.equals(Uri.parse(url).getHost())) return false;
            // Links aus dem Info-Bereich öffnet das Handy in Browser oder Mail-App
            if (url.startsWith("https://") || url.startsWith("mailto:")) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (ActivityNotFoundException e) {
                    // kein Browser oder Mailprogramm vorhanden
                }
            }
            return true;
        }

        private String type(String path) {
            if (path.isEmpty() || path.endsWith(".html")) return "text/html";
            if (path.endsWith(".js")) return "text/javascript";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".json")) return "application/json";
            if (path.endsWith(".webmanifest")) return "application/manifest+json";
            if (path.endsWith(".svg")) return "image/svg+xml";
            if (path.endsWith(".png")) return "image/png";
            if (path.endsWith(".wasm")) return "application/wasm";
            return "application/octet-stream";
        }
    }

    private class Bridge {
        @JavascriptInterface
        public boolean isAndroid() {
            return true;
        }

        @JavascriptInterface
        public String initialText() {
            ready = true;
            String t = pending;
            pending = "";
            return t;
        }

        @JavascriptInterface
        public void hide() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    moveTaskToBack(true);
                }
            });
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    clipboard().setPrimaryClip(ClipData.newPlainText("Bandit Translate", text));
                }
            });
        }

        @JavascriptInterface
        public String paste() {
            FutureTask<String> task = new FutureTask<String>(new Callable<String>() {
                @Override
                public String call() {
                    ClipData clip = clipboard().getPrimaryClip();
                    if (clip == null || clip.getItemCount() == 0) return "";
                    CharSequence t = clip.getItemAt(0).coerceToText(MainActivity.this);
                    return t == null ? "" : t.toString();
                }
            });
            runOnUiThread(task);
            try {
                return task.get();
            } catch (Exception e) {
                return "";
            }
        }

        private ClipboardManager clipboard() {
            return (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        }
    }
}
