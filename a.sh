# a17b
adb shell "ps -A -o PID,ETIME,NAME | grep -E 'surfaceflinger|system_server|talha'; getprop sys.boot_completed; settings get secure navigation_mode"
adb logcat -d -b crash | tail -30 | cut -c1-220
adb shell "dumpsys SurfaceFlinger | grep -i -m5 'GLES\|region'; getprop ro.build.version.release; getprop debug.sf.enable_gl_backpressure"
