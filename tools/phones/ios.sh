#!/bin/bash
# opens the site in Safari on a simulated iPhone: ios.sh <device type> <iOS version>
D="$1"; V="$2"; mkdir -p phones-out; node tools/phones/serve.mjs & sleep 2
xcodebuild -version > phones-out/setup.txt; if ! xcrun simctl list runtimes | grep -q "iOS $V"; then sudo xcodebuild -downloadPlatform iOS -buildVersion "$V" -exportPath /tmp/rt 2>&1 | tail -3 >> phones-out/setup.txt; f=$(ls /tmp/rt/*.dmg 2>/dev/null | head -1); [ -n "$f" ] && xcrun simctl runtime add "$f" >> phones-out/setup.txt 2>&1; fi
# Apple's own tool no longer offers iOS 15: xcodes still knows where it is
if ! xcrun simctl list runtimes | grep -q "iOS $V"; then brew install -q xcodesorg/made/xcodes aria2 > /dev/null 2>&1; sudo xcodes runtimes install "iOS $V" 2>&1 | tail -4 | cut -c1-600 >> phones-out/setup.txt; sleep 10; fi
xcrun simctl list runtimes >> phones-out/setup.txt; R=$(xcrun simctl list runtimes | grep "iOS $V" | tail -1 | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.[A-Za-z0-9-]+'); echo "runtime $R" >> phones-out/setup.txt
U=$(xcrun simctl create test "$D" "$R" 2>> phones-out/setup.txt) || { xcrun simctl list devicetypes >> phones-out/setup.txt; exit 0; }
xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b > /dev/null; sleep 15; xcrun simctl openurl "$U" http://localhost:8790/ 2>> phones-out/setup.txt
for s in 15 15 20 20 25 25 30; do sleep $s; n=$((n + s)); xcrun simctl io "$U" screenshot --type=jpeg "phones-out/at-$(printf %03d $n).jpg" > /dev/null 2>&1; done
ls ~/Library/Logs/DiagnosticReports 2>/dev/null | grep -i webkit >> phones-out/setup.txt; exit 0
