package com.dayboard.app.widget;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * SharedPreferences-backed cache shared between the Capacitor web app and the
 * native Android home screen widget.
 */
public final class DayboardWidgetStore {

    private static final String PREFS_NAME = "dayboard_widget_prefs";
    private static final String KEY_SNAPSHOT = "snapshot_json";
    private static final String KEY_SELECTED_TAB = "selected_tab";
    private static final String KEY_PENDING_COMPLETIONS = "pending_completions_json";
    private static final String KEY_PENDING_LAUNCH = "pending_launch_json";

    public static final String TAB_TODAY = "today";
    public static final String TAB_WORK = "work";
    public static final String TAB_WORKOUT = "workout";
    public static final String TAB_HABIT = "habit";

    private DayboardWidgetStore() {}

    private static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static void saveSnapshot(Context context, String snapshotJson) {
        if (snapshotJson == null || snapshotJson.trim().isEmpty()) {
            return;
        }
        prefs(context).edit().putString(KEY_SNAPSHOT, snapshotJson).apply();
    }

    public static void clearSnapshot(Context context) {
        prefs(context)
            .edit()
            .remove(KEY_SNAPSHOT)
            .remove(KEY_PENDING_COMPLETIONS)
            .apply();
    }

    public static JSONObject getSnapshot(Context context) {
        String raw = prefs(context).getString(KEY_SNAPSHOT, null);
        if (raw == null || raw.isEmpty()) {
            return null;
        }
        try {
            return new JSONObject(raw);
        } catch (JSONException e) {
            return null;
        }
    }

    public static String getSelectedTab(Context context) {
        String saved = prefs(context).getString(KEY_SELECTED_TAB, TAB_TODAY);
        if (TAB_TODAY.equals(saved) || TAB_WORK.equals(saved) || TAB_WORKOUT.equals(saved) || TAB_HABIT.equals(saved)) {
            return saved;
        }
        return TAB_TODAY;
    }

    public static void setSelectedTab(Context context, String tab) {
        if (TAB_TODAY.equals(tab) || TAB_WORK.equals(tab) || TAB_WORKOUT.equals(tab) || TAB_HABIT.equals(tab)) {
            prefs(context).edit().putString(KEY_SELECTED_TAB, tab).apply();
        }
    }

    /**
     * Optimistically removes a task from the cached widget snapshot so the widget
     * updates immediately, and queues the taskId for Firestore sync when Dayboard
     * is active or next opened.
     */
    public static void completeTaskOptimistically(Context context, String taskId) {
        if (taskId == null || taskId.isEmpty()) return;

        SharedPreferences sp = prefs(context);
        JSONArray queue = readStringArray(sp.getString(KEY_PENDING_COMPLETIONS, "[]"));
        boolean alreadyQueued = false;
        for (int i = 0; i < queue.length(); i++) {
            if (taskId.equals(queue.optString(i))) {
                alreadyQueued = true;
                break;
            }
        }
        if (!alreadyQueued) {
            queue.put(taskId);
        }

        JSONObject snapshot = getSnapshot(context);
        if (snapshot != null) {
            JSONObject tabs = snapshot.optJSONObject("tabs");
            boolean removedAny = false;
            if (tabs != null) {
                String[] tabKeys = new String[] { TAB_TODAY, TAB_WORK, TAB_WORKOUT, TAB_HABIT };
                for (String key : tabKeys) {
                    JSONArray list = tabs.optJSONArray(key);
                    if (list == null) continue;
                    JSONArray filtered = new JSONArray();
                    for (int i = 0; i < list.length(); i++) {
                        JSONObject item = list.optJSONObject(i);
                        if (item != null && taskId.equals(item.optString("id"))) {
                            removedAny = true;
                        } else if (item != null) {
                            filtered.put(item);
                        }
                    }
                    try {
                        tabs.put(key, filtered);
                    } catch (JSONException ignored) {}
                }
            }
            if (removedAny) {
                int completed = snapshot.optInt("completedCount", 0) + 1;
                int total = Math.max(snapshot.optInt("totalCount", 0), completed);
                int pct = total == 0 ? 0 : Math.round((completed * 100f) / total);
                try {
                    snapshot.put("completedCount", completed);
                    snapshot.put("totalCount", total);
                    snapshot.put("completionPercent", pct);
                } catch (JSONException ignored) {}
            }
            sp.edit()
                .putString(KEY_SNAPSHOT, snapshot.toString())
                .putString(KEY_PENDING_COMPLETIONS, queue.toString())
                .apply();
        } else {
            sp.edit().putString(KEY_PENDING_COMPLETIONS, queue.toString()).apply();
        }
    }

    public static List<String> consumePendingCompletions(Context context) {
        SharedPreferences sp = prefs(context);
        JSONArray arr = readStringArray(sp.getString(KEY_PENDING_COMPLETIONS, "[]"));
        List<String> result = new ArrayList<>();
        for (int i = 0; i < arr.length(); i++) {
            String id = arr.optString(i, "");
            if (!id.isEmpty()) {
                result.add(id);
            }
        }
        if (!result.isEmpty()) {
            sp.edit().remove(KEY_PENDING_COMPLETIONS).apply();
        }
        return result;
    }

    public static void savePendingLaunchAction(Context context, String action, String tab, String taskId) {
        if (action == null || action.isEmpty()) return;
        JSONObject obj = new JSONObject();
        try {
            obj.put("action", action);
            if (tab != null && !tab.isEmpty()) {
                obj.put("tab", tab);
            }
            if (taskId != null && !taskId.isEmpty()) {
                obj.put("taskId", taskId);
            }
            obj.put("at", System.currentTimeMillis());
        } catch (JSONException ignored) {}
        prefs(context).edit().putString(KEY_PENDING_LAUNCH, obj.toString()).apply();
    }

    public static void savePendingShareLaunchAction(Context context, String sharedText, String sharedSubject) {
        if ((sharedText == null || sharedText.trim().isEmpty())
                && (sharedSubject == null || sharedSubject.trim().isEmpty())) {
            return;
        }
        JSONObject obj = new JSONObject();
        try {
            obj.put("action", "share_watchlist");
            obj.put("tab", "watchlist");
            if (sharedText != null && !sharedText.trim().isEmpty()) {
                obj.put("sharedText", sharedText.trim());
            }
            if (sharedSubject != null && !sharedSubject.trim().isEmpty()) {
                obj.put("sharedSubject", sharedSubject.trim());
            }
            obj.put("at", System.currentTimeMillis());
        } catch (JSONException ignored) {}
        prefs(context).edit().putString(KEY_PENDING_LAUNCH, obj.toString()).apply();
    }

    public static JSONObject consumePendingLaunchAction(Context context) {
        SharedPreferences sp = prefs(context);
        String raw = sp.getString(KEY_PENDING_LAUNCH, null);
        if (raw == null || raw.isEmpty()) {
            return null;
        }
        sp.edit().remove(KEY_PENDING_LAUNCH).apply();
        try {
            return new JSONObject(raw);
        } catch (JSONException e) {
            return null;
        }
    }

    public static JSONArray getTasksForTab(Context context, String tab) {
        JSONObject snapshot = getSnapshot(context);
        if (snapshot == null) return new JSONArray();
        JSONObject tabs = snapshot.optJSONObject("tabs");
        if (tabs == null) return new JSONArray();
        JSONArray list = tabs.optJSONArray(tab);
        return list != null ? list : new JSONArray();
    }

    private static JSONArray readStringArray(String raw) {
        if (raw == null || raw.isEmpty()) return new JSONArray();
        try {
            return new JSONArray(raw);
        } catch (JSONException e) {
            return new JSONArray();
        }
    }
}
