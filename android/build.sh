#!/bin/sh
# Bandit Translate -> APK, ohne Android Studio und ohne Gradle.
# Copyright (C) 2026 Marvin Jaenich (ColdFro Games) · SPDX-License-Identifier: GPL-3.0-or-later
#
# Voraussetzungen (Ubuntu / Linux Mint / Debian / WSL):
#   sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
# Der Signierschlüssel liegt NICHT im Repo: APP_KEYSTORE=Pfad (Standard ~/keys/rt.keystore).
# Das Passwort fragt apksigner ab, oder für diese Sitzung:  export APP_KS_PASS='...'
#
# Aufruf:  sh android/build.sh   ->  android/out/BanditTranslate.apk
set -e
cd "$(dirname "$0")"
AJ="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
KS="${APP_KEYSTORE:-$HOME/keys/rt.keystore}"
for tool in aapt javac dalvik-exchange zipalign apksigner; do
    command -v "$tool" >/dev/null 2>&1 || { echo "Fehlt: $tool  (siehe Kopf dieser Datei)"; exit 1; }
done
[ -f "$AJ" ] || { echo "Fehlt: $AJ"; exit 1; }
[ -f "$KS" ] || { echo "Keystore nicht gefunden: $KS  (APP_KEYSTORE setzen)"; exit 1; }

rm -rf gen classes out classes.dex
mkdir -p gen classes out
aapt package -f -m -M AndroidManifest.xml -S res -A ../app -I "$AJ" -J gen -F out/app.apk
javac -nowarn -proc:none -Xlint:-options -encoding UTF-8 -source 7 -target 7 -bootclasspath "$AJ" -d classes \
    src/online/coldfrogames/bandittranslate/MainActivity.java gen/online/coldfrogames/bandittranslate/R.java
dalvik-exchange --dex --output=classes.dex classes
aapt add out/app.apk classes.dex >/dev/null
zipalign -f -p 4 out/app.apk out/aligned.apk
if [ -n "$APP_KS_PASS" ]; then
    apksigner sign --ks "$KS" --ks-pass env:APP_KS_PASS --key-pass env:APP_KS_PASS \
        --min-sdk-version 24 --out out/BanditTranslate.apk out/aligned.apk
else
    apksigner sign --ks "$KS" --min-sdk-version 24 --out out/BanditTranslate.apk out/aligned.apk
fi
apksigner verify --min-sdk-version 24 out/BanditTranslate.apk
rm -rf gen classes classes.dex out/app.apk out/aligned.apk out/*.idsig
ls -la out/BanditTranslate.apk