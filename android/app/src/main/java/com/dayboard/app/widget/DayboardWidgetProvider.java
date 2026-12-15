package com.dayboard.app.widget;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;

import androidx.core.content.ContextCompat;

import com.dayboard.app.MainActivity;
import com.dayboard.app.R;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Native Android AppWidgetProvider for Dayboard.
 * Supports live tab switching (Today / Work / Workout / Skills), one-tap task completion,
 * medicine due banner, streak/progress badges, and quick-add deep linking.
 */
public class DayboardWidgetProvider extends AppWidgetProvider {

    public static final String ACTION_SWITCH_TAB = "com.dayboard.app.widget.ACTION_SWITCH_TAB";
    public static final String ACTION_ITEM_CLICK = "com.dayboard.app.widget.ACTION_ITEM_CLICK";

    public static final String EXTRA_TAB = "widget_tab";
    public static final String EXTRA_TASK_ID = "widget_task_id";
    public static final String EXTRA_ACTION = "widget_action";
    public static final String EXTRA_INTERACTIVE_COMPLETE = "widget_interactive_complete";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId);
        }
        appWidgetManager.notifyAppWidgetViewDataChanged(appWidgetIds, R.id.widget_task_list);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null || intent.getAction() == null) return;

        String action = intent.getAction();
        if (ACTION_SWITCH_TAB.equals(action)) {
            String tab = intent.getStringExtra(EXTRA_TAB);
            if (tab != null) {
                DayboardWidgetStore.setSelectedTab(context, tab);
                refreshAllWidgets(context);
            }
        } else if (ACTION_ITEM_CLICK.equals(action)) {
            String taskId = intent.getStringExtra(EXTRA_TASK_ID);
            String tab = intent.getStringExtra(EXTRA_TAB);
            boolean interactiveComplete = intent.getBooleanExtra(EXTRA_INTERACTIVE_COMPLETE, true);

            if (interactiveComplete && taskId != null && !taskId.isEmpty()) {
                DayboardWidgetStore.completeTaskOptimistically(context, taskId);
                DayboardWidgetPlugin.notifyWidgetEvent("task_completed");
                refreshAllWidgets(context);
            } else {
                openApp(context, "open_tab", tab != null ? tab : DayboardWidgetStore.getSelectedTab(context), taskId);
            }
        }
    }

    public static void refreshAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName provider = new ComponentName(context, DayboardWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(provider);
        if (ids == null || ids.length == 0) return;

        for (int appWidgetId : ids) {
            updateAppWidget(context, manager, appWidgetId);
        }
        manager.notifyAppWidgetViewDataChanged(ids, R.id.widget_task_list);
    }

    private static void updateAppWidget(Context context, AppWidgetManager manager, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_dayboard);
        JSONObject snapshot = DayboardWidgetStore.getSnapshot(context);
        String selectedTab = DayboardWidgetStore.getSelectedTab(context);

        if (snapshot != null) {
            int completed = snapshot.optInt("completedCount", 0);
            int total = snapshot.optInt("totalCount", 0);
            int pct = snapshot.optInt("completionPercent", 0);
            int streak = snapshot.optInt("streak", 0);
            int dueMeds = snapshot.optInt("dueMedicinesCount", 0);
            String nextMed = snapshot.optString("nextMedicineLabel", "");

            views.setTextViewText(R.id.widget_progress_badge, completed + "/" + total + " · " + pct + "%");
            views.setViewVisibility(R.id.widget_progress_badge, View.VISIBLE);

            if (streak > 0) {
                views.setTextViewText(R.id.widget_streak_badge, "🔥 " + streak);
                views.setViewVisibility(R.id.widget_streak_badge, View.VISIBLE);
            } else {
                views.setViewVisibility(R.id.widget_streak_badge, View.GONE);
            }

            if (dueMeds > 0) {
                String medText = dueMeds == 1 && !nextMed.isEmpty()
                    ? "💊 Due: " + nextMed
                    : "💊 " + dueMeds + " medicines due now";
                views.setTextViewText(R.id.widget_medicine_banner, medText);
                views.setViewVisibility(R.id.widget_medicine_banner, View.VISIBLE);
            } else {
                views.setViewVisibility(R.id.widget_medicine_banner, View.GONE);
            }

            views.setTextViewText(R.id.widget_empty_view, emptyMessageForTab(selectedTab));
        } else {
            views.setViewVisibility(R.id.widget_progress_badge, View.GONE);
            views.setViewVisibility(R.id.widget_streak_badge, View.GONE);
            views.setViewVisibility(R.id.widget_medicine_banner, View.GONE);
            views.setTextViewText(R.id.widget_empty_view, "Open Dayboard & sign in to sync tasks");
        }

        // Update tab bar labels (with active counts) & active highlight
        bindTab(context, views, R.id.widget_tab_today, DayboardWidgetStore.TAB_TODAY, "Today", selectedTab, snapshot, 101);
        bindTab(context, views, R.id.widget_tab_work, DayboardWidgetStore.TAB_WORK, "Work", selectedTab, snapshot, 102);
        bindTab(context, views, R.id.widget_tab_workout, DayboardWidgetStore.TAB_WORKOUT, "Workout", selectedTab, snapshot, 103);
        bindTab(context, views, R.id.widget_tab_habit, DayboardWidgetStore.TAB_HABIT, "Skills", selectedTab, snapshot, 104);

        // Header title opens Dayboard on the currently selected tab
        views.setOnClickPendingIntent(
            R.id.widget_title_group,
            buildOpenAppPendingIntent(context, "open_tab", selectedTab, null, 201)
        );

        // Quick "+" button opens Add Task modal pre-selected to the current tab
        views.setOnClickPendingIntent(
            R.id.widget_add_btn,
            buildOpenAppPendingIntent(context, "quickadd", selectedTab, null, 202)
        );

        // Medicine banner opens Medicines manager
        views.setOnClickPendingIntent(
            R.id.widget_medicine_banner,
            buildOpenAppPendingIntent(context, "medicines", selectedTab, null, 203)
        );

        // Empty state tap opens Dayboard
        views.setOnClickPendingIntent(
            R.id.widget_empty_view,
            buildOpenAppPendingIntent(context, "open_tab", selectedTab, null, 204)
        );

        // Wire RemoteViewsService adapter for the scrollable task ListView
        Intent serviceIntent = new Intent(context, DayboardWidgetService.class);
        serviceIntent.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
        serviceIntent.setData(Uri.parse(serviceIntent.toUri(Intent.URI_INTENT_SCHEME)));
        views.setRemoteAdapter(R.id.widget_task_list, serviceIntent);
        views.setEmptyView(R.id.widget_task_list, R.id.widget_empty_view);

        // Explicit PendingIntent template (required with FLAG_MUTABLE on Android 14+)
        Intent itemTemplateIntent = new Intent(context, DayboardWidgetProvider.class);
        itemTemplateIntent.setAction(ACTION_ITEM_CLICK);
        itemTemplateIntent.setData(Uri.parse("dayboard://widget/item/" + appWidgetId));
        int mutableFlags = PendingIntent.FLAG_UPDATE_CURRENT
            | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0);
        PendingIntent itemPendingTemplate = PendingIntent.getBroadcast(
            context,
            300 + appWidgetId,
            itemTemplateIntent,
            mutableFlags
        );
        views.setPendingIntentTemplate(R.id.widget_task_list, itemPendingTemplate);

        manager.updateAppWidget(appWidgetId, views);
    }

    private static void bindTab(
        Context context,
        RemoteViews views,
        int viewId,
        String tabKey,
        String label,
        String selectedTab,
        JSONObject snapshot,
        int requestCode
    ) {
        int count = 0;
        if (snapshot != null) {
            JSONObject tabs = snapshot.optJSONObject("tabs");
            if (tabs != null) {
                JSONArray list = tabs.optJSONArray(tabKey);
                if (list != null) count = list.length();
            }
        }
        String text = count > 0 ? label + " " + count : label;
        views.setTextViewText(viewId, text);

        boolean active = tabKey.equals(selectedTab);
        views.setInt(
            viewId,
            "setBackgroundResource",
            active ? R.drawable.widget_tab_active : R.drawable.widget_tab_inactive
        );
        int textColor = ContextCompat.getColor(
            context,
            active ? R.color.widget_violet : R.color.widget_ink_soft
        );
        views.setTextColor(viewId, textColor);

        Intent switchIntent = new Intent(context, DayboardWidgetProvider.class);
        switchIntent.setAction(ACTION_SWITCH_TAB);
        switchIntent.setData(Uri.parse("dayboard://widget/tab/" + tabKey));
        switchIntent.putExtra(EXTRA_TAB, tabKey);
        PendingIntent pi = PendingIntent.getBroadcast(
            context,
            requestCode,
            switchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(viewId, pi);
    }

    static PendingIntent buildOpenAppPendingIntent(
        Context context,
        String action,
        String tab,
        String taskId,
        int requestCode
    ) {
        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP
        );
        String safeAction = action != null ? action : "open";
        String safeTab = tab != null ? tab : DayboardWidgetStore.TAB_TODAY;
        String safeTask = taskId != null ? taskId : "";
        launchIntent.setData(
            Uri.parse("dayboard://widget/open/" + safeAction + "/" + safeTab + "/" + safeTask)
        );
        launchIntent.putExtra(EXTRA_ACTION, safeAction);
        launchIntent.putExtra(EXTRA_TAB, safeTab);
        if (!safeTask.isEmpty()) {
            launchIntent.putExtra(EXTRA_TASK_ID, safeTask);
        }
        return PendingIntent.getActivity(
            context,
            requestCode,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private static void openApp(Context context, String action, String tab, String taskId) {
        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP
        );
        launchIntent.putExtra(EXTRA_ACTION, action);
        launchIntent.putExtra(EXTRA_TAB, tab);
        if (taskId != null && !taskId.isEmpty()) {
            launchIntent.putExtra(EXTRA_TASK_ID, taskId);
        }
        context.startActivity(launchIntent);
    }

    private static String emptyMessageForTab(String tab) {
        if (DayboardWidgetStore.TAB_WORK.equals(tab)) {
            return "All work tasks done for today ✨";
        }
        if (DayboardWidgetStore.TAB_WORKOUT.equals(tab)) {
            return "No workouts scheduled today ⚡";
        }
        if (DayboardWidgetStore.TAB_HABIT.equals(tab)) {
            return "All skills logged for today 🎯";
        }
        return "All caught up for today! ☀️";
    }
}
