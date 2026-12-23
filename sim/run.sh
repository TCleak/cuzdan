#!/bin/bash
# Sanal telefonu (Android 16, 1080x2340) açar; ios-cmd dalındaki a.sh değiştikçe çalıştırır, çıktıyı ios-out-i26 dalına yazar
ROOT="$GITHUB_WORKSPACE"; cd "$ROOT" || exit 0; mkdir -p /tmp/cz
git config user.name "github-actions[bot]"; git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git worktree add --detach /tmp/out >/dev/null 2>&1; (cd /tmp/out && git switch --orphan ios-out-i26 >/dev/null 2>&1; rm -rf ./*; mkdir -p shots)
push() { (cd /tmp/out && git add -A && git commit -qm "android: $1" && for i in 1 2 3 4; do git push -q -f origin "HEAD:ios-out-i26" && break; sleep 1; done); }
say() { echo "$(date +%T) $*" | tee -a /tmp/out/log.txt; }
say "çekirdek: $(nproc) bellek: $(free -g | awk 'NR==2{print $2}') GB kvm: $(ls /dev/kvm 2>&1)"
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm4all.rules >/dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm; sudo chmod 666 /dev/kvm
export ANDROID_HOME=${ANDROID_HOME:-/usr/local/lib/android/sdk}; export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/cmdline-tools/latest/bin:$PATH"; export ANDROID_AVD_HOME=/tmp/avd; mkdir -p /tmp/avd
IMG="system-images;android-36.1;google_apis;x86_64"
push "başladı"
(pip install --break-system-packages -q websocket-client >/tmp/pip.log 2>&1) &
yes | sdkmanager --install "emulator" "platform-tools" "$IMG" >/tmp/sdk.log 2>&1; say "kurulum bitti: $(tail -c 120 /tmp/sdk.log | tr '\r\n' '  ')"
echo no | avdmanager create avd -n t -k "$IMG" -d pixel_7 --force >/tmp/avd.log 2>&1
C=/tmp/avd/t.avd/config.ini
sed -i '/^hw.lcd\|^hw.ramSize\|^hw.keyboard\|^hw.cpu.ncore\|^disk.dataPartition/d' $C
printf 'hw.lcd.width=1080\nhw.lcd.height=2340\nhw.lcd.density=450\nhw.ramSize=5120\nhw.keyboard=no\nhw.cpu.ncore=4\ndisk.dataPartition.size=6G\nhw.gpu.enabled=yes\nhw.gpu.mode=swiftshader_indirect\n' >> $C
nohup emulator -avd t -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -no-snapshot -no-metrics -camera-back none -camera-front none >/tmp/emu.log 2>&1 &
push "telefon açılıyor"
for i in $(seq 1 200); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 2; done
say "açıldı: $(adb shell getprop ro.build.version.release) $(adb shell dumpsys webviewupdate 2>/dev/null | grep -m1 'Current WebView package')"
adb root >/dev/null 2>&1; sleep 3; adb wait-for-device
adb shell settings put system screen_off_timeout 2147483647; adb shell svc power stayon true
push "hazır"
N=0; T0=$(date +%s)
while [ $(( $(date +%s) - T0 )) -lt 5700 ]; do
  if git -C "$ROOT" fetch -q origin ios-cmd 2>/dev/null && git -C "$ROOT" show FETCH_HEAD:a.sh >/tmp/cz/new 2>/dev/null && ! cmp -s /tmp/cz/new /tmp/cz/cur; then
    mv /tmp/cz/new /tmp/cz/cur; N=$((N+1)); grep -q '^BITTI$' /tmp/cz/cur && break
    git -C "$ROOT" show FETCH_HEAD:yeni.apk >/tmp/cz/yeni.apk 2>/dev/null
    S=$(date +%s); (cd "$ROOT/sim" && PYTHONUNBUFFERED=1 OUT=/tmp/out/shots timeout 900 bash /tmp/cz/cur) >"/tmp/out/out-$N.txt" 2>&1; echo "[$(( $(date +%s) - S )) sn]" >>"/tmp/out/out-$N.txt"
    ID=$(head -1 /tmp/cz/cur | tr -d '# \r'); cp "/tmp/out/out-$N.txt" "/tmp/out/son-$ID.txt"; push "adım $ID"
  fi
  sleep 1.2
done
say "bitti"; push "bitti"
