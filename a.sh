# durum1
adb shell "getprop sys.boot_completed; uptime; service list | wc -l; ps -A | grep -E 'system_server|zygote'; getprop ro.hw_timeout_multiplier; wm size; wm density; settings get secure navigation_mode"
adb logcat -d -b crash | tail -20 | cut -c1-200
free -m | head -2; uptime
