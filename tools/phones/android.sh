#!/bin/bash
# opens the site in the Chrome that came with an old Android (runs inside android-emulator-runner)
mkdir -p phones-out; node tools/phones/serve.mjs & sleep 2
adb root; sleep 3; adb reverse tcp:8790 tcp:8790; adb shell "echo 'chrome --disable-fre --no-first-run --no-default-browser-check' > /data/local/tmp/chrome-command-line"; adb shell am set-debug-app --persistent com.android.chrome
adb shell dumpsys package com.android.chrome | grep versionName > phones-out/setup.txt; adb shell getprop ro.build.version.release >> phones-out/setup.txt
adb shell am start -a android.intent.action.VIEW -d http://localhost:8790/ -n com.android.chrome/com.google.android.apps.chrome.Main >> phones-out/setup.txt 2>&1
n=0; for s in 15 15 20 20 25 25 30; do sleep $s; n=$((n + s)); adb exec-out screencap -p > "phones-out/at-$(printf %03d $n).png"; done
kill %1; exit 0
