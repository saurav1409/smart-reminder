package com.dayboard.app.widget;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.view.WindowManager;

import androidx.core.content.ContextCompat;

import com.dayboard.app.MainActivity;
import com.dayboard.app.notifications.DayboardNotificationScheduler;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;
import org.json.JSONObject;

import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.List;

/**
 * Capacitor plugin exposing Android home screen widget sync, scheduled background
 * notifications, subtle haptics, wake-lock (keep screen on), dynamic status bar
 * theming, and smart back-button handling to Dayboard.
 */
@CapacitorPlugin(
    name = "DayboardWidget",
    permissions = {
        @Permission(
            alias = "notifications",
            strings = { Manifest.permission.POST_NOTIFICATIONS }
        )
    }
)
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

    public static boolean notifyBackPressed() {
        DayboardWidgetPlugin plugin = activeInstance.get();
        if (plugin != null && plugin.hasListeners("backPressed")) {
            JSObject payload = new JSObject();
            payload.put("timestamp", System.currentTimeMillis());
            plugin.notifyListeners("backPressed", payload);
            return true;
        }
        return false;
    }

    @PluginMethod
    public void exitApp(PluginCall call) {
        Activity activity = getActivity();
        if (activity != null) {
            activity.runOnUiThread(() -> activity.moveTaskToBack(true));
        }
        call.resolve();
    }

    @PluginMethod
    public void setSystemBars(PluginCall call) {
        boolean isDark = Boolean.TRUE.equals(call.getBoolean("isDark", false));
        String backgroundColor = call.getString("backgroundColor", "");
        Activity activity = getActivity();
        if (activity instanceof MainActivity) {
            ((MainActivity) activity).applyDynamicSystemBars(isDark, backgroundColor);
        }
        call.resolve();
    }

    @PluginMethod
    public void setKeepScreenOn(PluginCall call) {
        boolean enabled = Boolean.TRUE.equals(call.getBoolean("enabled", false));
        Activity activity = getActivity();
        if (activity != null) {
            activity.runOnUiThread(() -> {
                if (enabled) {
                    activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } else {
                    activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
        call.resolve();
    }

    @PluginMethod
    public void checkNotificationPermission(PluginCall call) {
        JSObject res = new JSObject();
        res.put("status", getCurrentNotificationStatus());
        call.resolve(res);
    }

    @PluginMethod
    public void requestNotificationPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            JSObject res = new JSObject();
            res.put("status", "granted");
            call.resolve(res);
            return;
        }
        if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED) {
            JSObject res = new JSObject();
            res.put("status", "granted");
            call.resolve(res);
            return;
        }
        requestPermissionForAlias("notifications", call, "notificationsPermsCallback");
    }

    @PermissionCallback
    private void notificationsPermsCallback(PluginCall call) {
        JSObject res = new JSObject();
        PermissionState state = getPermissionState("notifications");
        if (state == PermissionState.GRANTED
            || (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
                    == PackageManager.PERMISSION_GRANTED)) {
            res.put("status", "granted");
        } else {
            res.put("status", "denied");
        }
        call.resolve(res);
    }

    private String getCurrentNotificationStatus() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return "granted";
        }
        if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED) {
            return "granted";
        }
        PermissionState state = getPermissionState("notifications");
        if (state == PermissionState.DENIED) {
            return "denied";
        }
        return "default";
    }

    @PluginMethod
    public void scheduleNotification(PluginCall call) {
        String id = call.getString("id", "");
        String title = call.getString("title", "Dayboard");
        String body = call.getString("body", "");
        Long triggerAtMs = call.getLong("triggerAtMs", 0L);
        String channelId = call.getString("channelId", DayboardNotificationScheduler.CHANNEL_REMINDERS);
        String action = call.getString("action", "open");
        String tab = call.getString("tab", "");
        String taskId = call.getString("taskId", "");
        Integer vibrationMs = call.getInt("vibrationMs", 0);
        Boolean soundEnabled = call.getBoolean("soundEnabled", true);

        if (id == null || id.isEmpty() || triggerAtMs == null || triggerAtMs <= 0L) {
            call.resolve();
            return;
        }

        DayboardNotificationScheduler.schedule(
            getContext(),
            id,
            title,
            body,
            triggerAtMs,
            channelId,
            action,
            tab,
            taskId,
            vibrationMs != null ? vibrationMs : 0,
            soundEnabled == null || soundEnabled
        );
        call.resolve();
    }

    @PluginMethod
    public void cancelNotification(PluginCall call) {
        String id = call.getString("id", "");
        if (id != null && !id.isEmpty()) {
            DayboardNotificationScheduler.cancel(getContext(), id);
        }
        call.resolve();
    }

    @PluginMethod
    public void syncNotifications(PluginCall call) {
        String prefix = call.getString("prefix", "");
        String itemsJson = call.getString("itemsJson", "[]");
        if (prefix == null || prefix.isEmpty()) {
            call.resolve();
            return;
        }
        try {
            JSONArray items = new JSONArray(itemsJson != null ? itemsJson : "[]");
            DayboardNotificationScheduler.syncByPrefix(getContext(), prefix, items);
        } catch (Exception ignored) {
            // Ignore malformed sync payload
        }
        call.resolve();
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
            if (launch.has("sharedText")) {
                launchObj.put("sharedText", launch.optString("sharedText", ""));
            }
            if (launch.has("sharedSubject")) {
                launchObj.put("sharedSubject", launch.optString("sharedSubject", ""));
            }
            if (launch.has("at")) {
                launchObj.put("at", launch.optLong("at", 0L));
            }
            result.put("launchAction", launchObj);
        } else {
            result.put("launchAction", JSONObject.NULL);
        }

        call.resolve(result);
    }

    @PluginMethod
    public void haptic(PluginCall call) {
        String style = call.getString("style", "light");
        Vibrator vibrator = getVibrator(getContext());
        if (vibrator == null || !vibrator.hasVibrator()) {
            call.resolve();
            return;
        }

        try {
            if ("success".equals(style)) {
                long[] pattern = new long[] { 0L, 14L, 45L, 22L };
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    int[] amps = new int[] { 0, 90, 0, 140 };
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, amps, -1));
                } else {
                    //noinspection deprecation
                    vibrator.vibrate(pattern, -1);
                }
            } else if ("medium".equals(style)) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    vibrator.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK));
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createOneShot(20L, 110));
                } else {
                    //noinspection deprecation
                    vibrator.vibrate(20L);
                }
            } else {
                // "light"
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    vibrator.vibrate(VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK));
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createOneShot(12L, 70));
                } else {
                    //noinspection deprecation
                    vibrator.vibrate(12L);
                }
            }
        } catch (Exception ignored) {
            // Ignore haptic errors
        }
        call.resolve();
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
