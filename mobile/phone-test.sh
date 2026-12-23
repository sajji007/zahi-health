# Installs the APK on an emulator and uses it like a person would.
set -u; mkdir -p shots; P=pk.zahi.health; fail=0
adb install -r out/ZahiHealth-test.apk || exit 1
shot(){ adb exec-out screencap -p > shots/$1.png; }
dump(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb shell cat /sdcard/u.xml; }
# tap "visible text"
tap(){ for i in $(seq 1 ${2:-10}); do b=$(dump | tr '>' '\n' | grep -F "\"$1\"" | grep -oE 'bounds="\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]"' | tail -1 | grep -oE '[0-9]+' | tr '\n' ' '); if [ -n "$b" ]; then set -- "$1" "${2:-10}" $b; adb shell input tap $((($3+$5)/2)) $((($4+$6)/2)); echo "tapped $1"; return 0; fi; sleep 2; done; echo "NOT FOUND: $1"; fail=1; return 1; }
see(){ for i in $(seq 1 ${2:-15}); do dump | grep -qF "$1" && { echo "seen $1"; return 0; }; sleep 3; done; echo "NOT SEEN: $1"; fail=1; return 1; }
adb shell am start -W -n $P/.MainActivity; sleep 6; shot 1-start
tap "نمونہ شروع کریں"; see "تلاش کریں" 40; shot 2-demo-home
tap "لاگ اِن"; sleep 3; shot 3-login; tap "مریض"; see "آپ کی اگلی اپائنٹمنٹ"; shot 4-patient
tap "ریکارڈ"; see "صحت کا خلاصہ"; shot 5-records
adb shell am force-stop $P; sleep 1; adb shell am start -W -n $P/.MainActivity; see "آپ کی اگلی اپائنٹمنٹ" 30; shot 6-reopened
adb logcat -d | grep -E "E ZahiHealth|E AndroidRuntime|FATAL" | tail -40 > shots/log.txt; cat shots/log.txt
adb shell dumpsys package com.google.android.webview | grep -m1 versionName
[ $fail = 0 ] && echo "PHONE TEST PASSED" | tee shots/result.txt || { echo "PHONE TEST FAILED" | tee shots/result.txt; exit 1; }
