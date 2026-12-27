package com.dayboard.app.notifications;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * Schedules, updates, cancels, and persists native Android background notifications
 * via AlarmManager so reminders, medicine alerts, and rest/focus timers fire reliably
 * even when the screen is locked or Dayboard is in the background.
 */
public final class DayboardNotificationScheduler {

    public static final String CHANNEL_REMINDERS = "dayboard_reminders";
    public static final String CHANNEL_MEDICINES = "dayboard_medicines";
    public static final String CHANNEL_REST_TIMER = "dayboard_rest_timer";

    public static final String EXTRA_ID = "notif_id";
    public static final String EXTRA_TITLE = "notif_title";
    public static final String EXTRA_BODY = "notif_body";
    public static final String EXTRA_CHANNEL = "notif_channel";
    public static final String EXTRA_ACTION = "notif_action";
    public static final String EXTRA_TAB = "notif_tab";
    public static final String EXTRA_TASK_ID = "notif_task_id";
    public static final String EXTRA_VIBRATION_MS = "notif_vibration_ms";
    public static final String EXTRA_SOUND_ENABLED = "notif_sound_enabled";

    private static final String PREFS_NAME = "dayboard_scheduled_notifs_v1";

    private DayboardNotificationScheduler() {}

    public static void ensureChannels(Context context) {
        if (context == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = context.getSystemService(NotificationManager.class);
        if (nm == null) return;

        NotificationChannel reminders = new NotificationChannel(
            CHANNEL_REMINDERS,
            "Task Reminders",
            NotificationManager.IMPORTANCE_HIGH
        );
        reminders.setDescription("Scheduled task reminders from Dayboard");
        reminders.enableVibration(true);
        nm.createNotificationChannel(reminders);

        NotificationChannel medicines = new NotificationChannel(
            CHANNEL_MEDICINES,
            "Medicine Alerts",
            NotificationManager.IMPORTANCE_HIGH
        );
        medicines.setDescription("Daily medicine dose alerts from Dayboard");
        medicines.enableVibration(true);
        nm.createNotificationChannel(medicines);

        NotificationChannel restTimer = new NotificationChannel(
            CHANNEL_REST_TIMER,
            "Workout & Focus Timers",
            NotificationManager.IMPORTANCE_HIGH
        );
        restTimer.setDescription("Completion alerts for workout rest timers and focus sessions");
        restTimer.enableVibration(true);
        nm.createNotificationChannel(restTimer);
    }

    public static int requestCodeForId(String id) {
        if (id == null) return 1;
        return (id.hashCode() & 0x7fffffff);
    }

    public static void schedule(
        Context context,
        String id,
        String title,
        String body,
        long triggerAtMs,
        String channelId,
        String action,
        String tab,
        String taskId,
        int vibrationMs,
        boolean soundEnabled
    ) {
        if (context == null || id == null || id.isEmpty()) return;
        long nowMs = System.currentTimeMillis();
        if (triggerAtMs <= nowMs - 5000L) {
            cancel(context, id);
            return;
        }

        ensureChannels(context);

        String resolvedChannel = resolveChannel(channelId);
        long safeTriggerMs = Math.max(nowMs + 250L, triggerAtMs);

        try {
            JSONObject record = new JSONObject();
            record.put("id", id);
            record.put("title", title != null ? title : "Dayboard");
            record.put("body", body != null ? body : "");
            record.put("triggerAtMs", safeTriggerMs);
            record.put("channelId", resolvedChannel);
            record.put("action", action != null ? action : "open");
            record.put("tab", tab != null ? tab : "");
            record.put("taskId", taskId != null ? taskId : "");
            record.put("vibrationMs", Math.max(0, Math.min(10000, vibrationMs)));
            record.put("soundEnabled", soundEnabled);

            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putString(id, record.toString()).apply();

            armAlarm(context, record);
        } catch (Exception ignored) {
            // Ignore malformed schedule inputs
        }
    }

    public static void cancel(Context context, String id) {
        if (context == null || id == null || id.isEmpty()) return;
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().remove(id).apply();

        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager != null) {
            Intent intent = new Intent(context, DayboardNotificationReceiver.class);
            intent.setAction("com.dayboard.app.NOTIF_" + id);
            PendingIntent pi = PendingIntent.getBroadcast(
                context,
                requestCodeForId(id),
                intent,
                PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE
            );
            if (pi != null) {
                alarmManager.cancel(pi);
                pi.cancel();
            }
        }

        try {
            NotificationManagerCompat.from(context).cancel(requestCodeForId(id));
        } catch (Exception ignored) {}
    }

    public static void removeStoredOnly(Context context, String id) {
        if (context == null || id == null || id.isEmpty()) return;
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().remove(id).apply();
    }

    public static void syncByPrefix(Context context, String prefix, JSONArray items) {
        if (context == null || prefix == null || prefix.isEmpty()) return;
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        Map<String, ?> existing = prefs.getAll();
        Set<String> keepIds = new HashSet<>();

        long nowMs = System.currentTimeMillis();
        if (items != null) {
            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.optJSONObject(i);
                if (item == null) continue;
                String id = item.optString("id", "");
                if (id.isEmpty() || !id.startsWith(prefix)) continue;
                long triggerAtMs = item.optLong("triggerAtMs", 0L);
                if (triggerAtMs <= nowMs + 1000L) continue;

                keepIds.add(id);

                // Skip re-arming if identical record is already scheduled
                String prevRaw = prefs.getString(id, null);
                String title = item.optString("title", "Dayboard");
                String body = item.optString("body", "");
                String channelId = resolveChannel(item.optString("channelId", CHANNEL_REMINDERS));
                String action = item.optString("action", "open");
                String tab = item.optString("tab", "");
                String taskId = item.optString("taskId", "");
                int vibrationMs = Math.max(0, Math.min(10000, item.optInt("vibrationMs", 0)));
                boolean soundEnabled = item.optBoolean("soundEnabled", true);

                if (prevRaw != null) {
                    try {
                        JSONObject prev = new JSONObject(prevRaw);
                        if (prev.optLong("triggerAtMs", 0L) == triggerAtMs
                            && title.equals(prev.optString("title", ""))
                            && body.equals(prev.optString("body", ""))
                            && channelId.equals(resolveChannel(prev.optString("channelId", CHANNEL_REMINDERS)))
                            && action.equals(prev.optString("action", "open"))
                            && tab.equals(prev.optString("tab", ""))
                            && taskId.equals(prev.optString("taskId", ""))
                            && prev.optInt("vibrationMs", 0) == vibrationMs
                            && prev.optBoolean("soundEnabled", true) == soundEnabled) {
                            continue;
                        }
                    } catch (Exception ignored) {}
                }

                schedule(
                    context,
                    id,
                    title,
                    body,
                    triggerAtMs,
                    channelId,
                    action,
                    tab,
                    taskId,
                    vibrationMs,
                    soundEnabled
                );
            }
        }

        // Cancel any previously scheduled alerts under this prefix that are no longer active
        for (String existingId : existing.keySet()) {
            if (existingId != null && existingId.startsWith(prefix) && !keepIds.contains(existingId)) {
                cancel(context, existingId);
            }
        }
    }

    public static void rescheduleAllFromStore(Context context) {
        if (context == null) return;
        ensureChannels(context);
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        Map<String, ?> all = prefs.getAll();
        long nowMs = System.currentTimeMillis();

        for (Map.Entry<String, ?> entry : all.entrySet()) {
            Object raw = entry.getValue();
            if (!(raw instanceof String)) continue;
            try {
                JSONObject record = new JSONObject((String) raw);
                long triggerAtMs = record.optLong("triggerAtMs", 0L);
                if (triggerAtMs <= nowMs - 60_000L) {
                    prefs.edit().remove(entry.getKey()).apply();
                } else {
                    armAlarm(context, record);
                }
            } catch (Exception ignored) {
                prefs.edit().remove(entry.getKey()).apply();
            }
        }
    }

    private static void armAlarm(Context context, JSONObject record) {
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) return;

        String id = record.optString("id", "");
        long triggerAtMs = Math.max(System.currentTimeMillis() + 250L, record.optLong("triggerAtMs", 0L));

        Intent intent = new Intent(context, DayboardNotificationReceiver.class);
        intent.setAction("com.dayboard.app.NOTIF_" + id);
        intent.putExtra(EXTRA_ID, id);
        intent.putExtra(EXTRA_TITLE, record.optString("title", "Dayboard"));
        intent.putExtra(EXTRA_BODY, record.optString("body", ""));
        intent.putExtra(EXTRA_CHANNEL, resolveChannel(record.optString("channelId", CHANNEL_REMINDERS)));
        intent.putExtra(EXTRA_ACTION, record.optString("action", "open"));
        intent.putExtra(EXTRA_TAB, record.optString("tab", ""));
        intent.putExtra(EXTRA_TASK_ID, record.optString("taskId", ""));
        intent.putExtra(EXTRA_VIBRATION_MS, record.optInt("vibrationMs", 0));
        intent.putExtra(EXTRA_SOUND_ENABLED, record.optBoolean("soundEnabled", true));

        PendingIntent pi = PendingIntent.getBroadcast(
            context,
            requestCodeForId(id),
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                if (alarmManager.canScheduleExactAlarms()) {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
                } else {
                    alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
                }
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
            } else {
                alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
            }
        } catch (SecurityException se) {
            // Fallback cleanly if exact alarm permission is revoked by user
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAtMs, pi);
            }
        }
    }

    private static String resolveChannel(String channelId) {
        if (CHANNEL_MEDICINES.equals(channelId)) return CHANNEL_MEDICINES;
        if (CHANNEL_REST_TIMER.equals(channelId)) return CHANNEL_REST_TIMER;
        return CHANNEL_REMINDERS;
    }
}
