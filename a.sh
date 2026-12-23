# telefon17
export ANDROID_HOME=${ANDROID_HOME:-/usr/local/lib/android/sdk}; export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"; export ANDROID_AVD_HOME=/tmp/avd
adb emu kill >/dev/null 2>&1; sleep 3; pkill -9 -f qemu-system; rm -rf /tmp/avd/t2.avd /tmp/avd/t2.ini; yes | sdkmanager --uninstall "system-images;android-36;google_apis;x86_64" >/dev/null 2>&1
IMG="system-images;android-37.2;google_apis;x86_64"; yes | sdkmanager --install "$IMG" >/tmp/sdk.log 2>&1; tail -c 100 /tmp/sdk.log | tr '\r\n' '  '; echo
echo no | avdmanager create avd -n t3 -k "$IMG" -d pixel_7 --force >/tmp/avd.log 2>&1
C=/tmp/avd/t3.avd/config.ini
sed -i '/^hw.lcd\|^hw.ramSize\|^hw.keyboard\|^hw.cpu.ncore\|^disk.dataPartition\|^hw.gpu/d' $C
printf 'hw.lcd.width=1080\nhw.lcd.height=2340\nhw.lcd.density=450\nhw.ramSize=5120\nhw.keyboard=no\nhw.cpu.ncore=4\ndisk.dataPartition.size=6G\nhw.gpu.enabled=yes\nhw.gpu.mode=swiftshader_indirect\n' >> $C
nohup emulator -avd t3 -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot -no-metrics -camera-back none -camera-front none >/tmp/emu.log 2>&1 &
sleep 5; for i in $(seq 1 120); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 2; done
sleep 8; adb root; sleep 3; adb wait-for-device; sleep 5
adb shell "getprop sys.boot_completed; service list | wc -l; dumpsys webviewupdate | grep 'Current WebView package'; wm size; wm density; settings get secure navigation_mode; settings put system screen_off_timeout 2147483647; svc power stayon true; uptime"
adb logcat -d -b crash | grep -E "FATAL|surfaceflinger|Cmdline" | tail -5; tail -3 /tmp/emu.log
