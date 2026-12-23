# ozellik
export ANDROID_HOME=${ANDROID_HOME:-/usr/local/lib/android/sdk}; export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"; export ANDROID_AVD_HOME=/tmp/avd
grep -rn -i "readcolorbuffer\|ReadColor" $ANDROID_HOME/emulator/lib/advancedFeatures*.ini | head; strings -n 8 $ANDROID_HOME/emulator/qemu/linux-x86_64/qemu-system-x86_64-headless | grep -i "color.\?buffer.\?dma" | head; emulator -version | head -2
adb emu kill >/dev/null 2>&1; sleep 4; pkill -9 -f qemu-system; sleep 1
