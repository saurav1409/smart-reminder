package com.dayboard.app.widget;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.lang.ref.WeakReference;
import java.util.List;

/**
 * Capacitor plugin exposing Android home screen widget sync methods to Dayboard.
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
}
