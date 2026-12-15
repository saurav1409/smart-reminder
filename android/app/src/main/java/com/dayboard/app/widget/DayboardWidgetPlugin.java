package com.dayboard.app.widget;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.List;

/**
 * Capacitor plugin exposing Android home screen widget sync and native vibration
 * controls to Dayboard.
 */
@CapacitorPlugin(name = "DayboardWidget")
public class DayboardWidgetPlugin extends Plugin {

    private static WeakReference<DayboardWidgetPlugin> activeInstance = new WeakReference<>(null);

    @Override
    public void load() {
        super.load();
        activeInstance = new WeakReference<>(this);
    }

    @Override
    protected void handleOnDestroy() {
        DayboardWidgetPlugin current = activeInstance.get();
        if (current == this) {
            activeInstance.clear();
        }
        super.handleOnDestroy();
    }

    public static void notifyWidgetEvent(String reason) {
        DayboardWidgetPlugin plugin = activeInstance.get();
        if (plugin != null) {
            JSObject payload = new JSObject();
            payload.put("reason", reason != null ? reason : "update");
            plugin.notifyListeners("widgetEvent", payload);
        }
    }

    @PluginMethod
    public void updateSnapshot(PluginCall call) {
        String payload = call.getString("payload");
        if (payload == null || payload.isEmpty()) {
            call.reject("Missing widget snapshot payload");
            return;
        }
        DayboardWidgetStore.saveSnapshot(getContext(), payload);
        DayboardWidgetProvider.refreshAllWidgets(getContext());
        call.resolve();
    }

    @PluginMethod
    public void clearSnapshot(PluginCall call) {
        DayboardWidgetStore.clearSnapshot(getContext());
        DayboardWidgetProvider.refreshAllWidgets(getContext());
        call.resolve();
    }

    @PluginMethod
    public void consumePendingActions(PluginCall call) {
        boolean includeCompletions = Boolean.TRUE.equals(call.getBoolean("includeCompletions", true));
        JSObject result = new JSObject();

        JSArray completionsArr = new JSArray();
        if (includeCompletions) {
            List<String> pending = DayboardWidgetStore.consumePendingCompletions(getContext());
            for (String taskId : pending) {
                completionsArr.put(taskId);
            }
        }
        result.put("pendingCompletions", completionsArr);

        JSONObject launch = DayboardWidgetStore.consumePendingLaunchAction(getContext());
        if (launch != null) {
            JSObject launchObj = new JSObject();
            launchObj.put("action", launch.optString("action", ""));
            if (launch.has("tab")) {
                launchObj.put("tab", launch.optString("tab", ""));
            }
            if (launch.has("taskId")) {
                launchObj.put("taskId", launch.optString("taskId", ""));
            }
            result.put("launchAction", launchObj);
        } else {
            result.put("launchAction", JSONObject.NULL);
        }

        call.resolve(result);
    }

    @PluginMethod
    public void vibrate(PluginCall call) {
        Integer rawMs = call.getInt("durationMs", 1500);
        int durationMs = rawMs != null ? Math.max(0, Math.min(10000, rawMs)) : 0;
        Vibrator vibrator = getVibrator(getContext());
        if (vibrator == null || !vibrator.hasVibrator() || durationMs <= 0) {
            call.resolve();
            return;
        }

        try {
            vibrator.cancel();
            long[] pattern = buildPulsePattern(durationMs);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (pattern.length == 2) {
                    vibrator.vibrate(
                        VibrationEffect.createOneShot(pattern[1], VibrationEffect.DEFAULT_AMPLITUDE)
                    );
                } else {
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, -1));
                }
            } else {
                //noinspection deprecation
                vibrator.vibrate(pattern, -1);
            }
        } catch (Exception ignored) {
            // Ignore vibration hardware errors
        }
        call.resolve();
    }

    @PluginMethod
    public void stopVibrate(PluginCall call) {
        Vibrator vibrator = getVibrator(getContext());
        if (vibrator != null) {
            try {
                vibrator.cancel();
            } catch (Exception ignored) {}
        }
        call.resolve();
    }

    private static Vibrator getVibrator(Context context) {
        if (context == null) return null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return vm != null ? vm.getDefaultVibrator() : null;
        }
        //noinspection deprecation
        return (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
    }

    private static long[] buildPulsePattern(int totalMs) {
        List<Long> timings = new ArrayList<>();
        timings.add(0L); // Start immediately
        if (totalMs <= 500) {
            timings.add((long) totalMs);
        } else {
            int remaining = totalMs;
            while (remaining > 0) {
                int onMs = Math.min(320, remaining);
                timings.add((long) onMs);
                remaining -= onMs;
                if (remaining > 0) {
                    int offMs = Math.min(140, remaining);
                    timings.add((long) offMs);
                    remaining -= offMs;
                }
            }
        }
        long[] result = new long[timings.size()];
        for (int i = 0; i < timings.size(); i++) {
            result[i] = timings.get(i);
        }
        return result;
    }
}
