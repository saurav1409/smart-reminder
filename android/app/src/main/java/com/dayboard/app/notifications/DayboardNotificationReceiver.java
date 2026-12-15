package com.dayboard.app.notifications;

import android.Manifest;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import com.dayboard.app.MainActivity;
import com.dayboard.app.R;
import com.dayboard.app.widget.DayboardWidgetProvider;

import java.util.ArrayList;
import java.util.List;

/**
 * Receives AlarmManager broadcasts for scheduled reminders, medicine alerts,
 * and workout/focus timers and posts high-priority notifications (plus custom
 * vibration patterns when configured) even while the screen is locked.
 */
public class DayboardNotificationReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;

        String id = intent.getStringExtra(DayboardNotificationScheduler.EXTRA_ID);
        String title = intent.getStringExtra(DayboardNotificationScheduler.EXTRA_TITLE);
        String body = intent.getStringExtra(DayboardNotificationScheduler.EXTRA_BODY);
        String channelId = intent.getStringExtra(DayboardNotificationScheduler.EXTRA_CHANNEL);
        String action = intent.getStringExtra(DayboardNotificationScheduler.EXTRA_ACTION);
        String tab = intent.getStringExtra(DayboardNotificationScheduler.EXTRA_TAB);
        String taskId = intent.getStringExtra(DayboardNotificationScheduler.EXTRA_TASK_ID);
        int vibrationMs = intent.getIntExtra(DayboardNotificationScheduler.EXTRA_VIBRATION_MS, 0);
        boolean soundEnabled = intent.getBooleanExtra(DayboardNotificationScheduler.EXTRA_SOUND_ENABLED, true);

        if (id == null || id.isEmpty()) return;

        DayboardNotificationScheduler.ensureChannels(context);
        DayboardNotificationScheduler.removeStoredOnly(context, id);

        if (channelId == null || channelId.isEmpty()) {
            channelId = DayboardNotificationScheduler.CHANNEL_REMINDERS;
        }

        // Trigger custom pulse vibration when requested (e.g., workout rest timer)
        if (vibrationMs > 0) {
            triggerPulseVibration(context, Math.min(10000, vibrationMs));
        }

        // Android 13+ requires POST_NOTIFICATIONS runtime permission
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                return;
            }
        }

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_CLEAR_TOP
                | Intent.FLAG_ACTIVITY_SINGLE_TOP
        );
        if (action != null && !action.isEmpty()) {
            launchIntent.putExtra(DayboardWidgetProvider.EXTRA_ACTION, action);
        }
        if (tab != null && !tab.isEmpty()) {
            launchIntent.putExtra(DayboardWidgetProvider.EXTRA_TAB, tab);
        }
        if (taskId != null && !taskId.isEmpty()) {
            launchIntent.putExtra(DayboardWidgetProvider.EXTRA_TASK_ID, taskId);
        }

        int reqCode = DayboardNotificationScheduler.requestCodeForId(id);
        PendingIntent tapIntent = PendingIntent.getActivity(
            context,
            reqCode,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        boolean isTimer = DayboardNotificationScheduler.CHANNEL_REST_TIMER.equals(channelId);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_stat_dayboard)
            .setColor(ContextCompat.getColor(context, R.color.colorPrimary))
            .setContentTitle(title != null && !title.isEmpty() ? title : "Dayboard")
            .setContentText(body != null ? body : "")
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body != null ? body : ""))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(isTimer ? NotificationCompat.CATEGORY_ALARM : NotificationCompat.CATEGORY_REMINDER)
            .setAutoCancel(true)
            .setContentIntent(tapIntent);

        if (!soundEnabled) {
            builder.setSilent(true);
        }

        try {
            NotificationManagerCompat.from(context).notify(reqCode, builder.build());
        } catch (SecurityException ignored) {
            // Permission revoked
        }
    }

    private static void triggerPulseVibration(Context context, int durationMs) {
        Vibrator vibrator = null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            if (vm != null) vibrator = vm.getDefaultVibrator();
        } else {
            //noinspection deprecation
            vibrator = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
        }
        if (vibrator == null || !vibrator.hasVibrator()) return;

        try {
            List<Long> timings = new ArrayList<>();
            timings.add(0L);
            if (durationMs <= 500) {
                timings.add((long) durationMs);
            } else {
                int remaining = durationMs;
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
            long[] pattern = new long[timings.size()];
            for (int i = 0; i < timings.size(); i++) pattern[i] = timings.get(i);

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
        } catch (Exception ignored) {}
    }
}
