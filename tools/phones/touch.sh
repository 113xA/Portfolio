#!/bin/bash
# real taps and swipes on a simulated iPhone: touch.sh <device type> <iOS version> <address>
D="$1"; V="$2"; mkdir -p phones-out; case "$3" in http://localhost*) PROBE=0 node tools/phones/serve.mjs & sleep 2;; esac
xcrun simctl list runtimes > phones-out/setup.txt; R=$(xcrun simctl list runtimes | grep "iOS $V" | tail -1 | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.[A-Za-z0-9-]+'); [ -z "$R" ] && R=$(xcrun simctl list runtimes | grep iOS | tail -1 | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.[A-Za-z0-9-]+'); echo "runtime $R" >> phones-out/setup.txt
U=$(xcrun simctl create test "$D" "$R" 2>> phones-out/setup.txt) || exit 0; xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b > /dev/null; sleep 10
sudo safaridriver --enable >> phones-out/setup.txt 2>&1; safaridriver -p 4999 >> phones-out/setup.txt 2>&1 & sleep 3; node "tools/phones/${4:-touch}.mjs" "$U" "$3" 4999; exit 0
