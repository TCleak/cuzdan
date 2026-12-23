# ozellik2
export ANDROID_HOME=${ANDROID_HOME:-/usr/local/lib/android/sdk}; export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"; export ANDROID_AVD_HOME=/tmp/avd
cat $ANDROID_HOME/emulator/source.properties | head -5; ls $ANDROID_HOME/emulator/lib/*.ini; grep -hiE "dma|directmem|sharedslots|HostComposition" $ANDROID_HOME/emulator/lib/advancedFeatures.ini
IMGD=$ANDROID_HOME/system-images/android-37.2/google_apis/x86_64; ls $IMGD | head -30; grep -hiE "dma|directmem|sharedslots" $IMGD/advancedFeatures.ini
grep -iE "feature|gles|vulkan|dma" /tmp/emu.log | head -20
nohup emulator -avd t3 -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot -no-metrics -camera-back none -camera-front none -feature GLDirectMem,HasSharedSlotsHostMemoryAllocator,GLDMA,GLDMA2 >/tmp/emu.log 2>&1 &
sleep 5; for i in $(seq 1 90); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 2; done
sleep 8; adb root; sleep 3; adb wait-for-device; sleep 4
adb exec-out screencap -p > $OUT/x.png; file $OUT/x.png; adb logcat -d -b crash | grep -E "Abort message|Cmdline" | tail -5; adb shell "ps -A -o PID,ETIME,NAME | grep -E 'surfaceflinger|system_server'"
