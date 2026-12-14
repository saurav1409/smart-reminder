package com.dayboard.app;

import android.content.Intent;
import android.os.Bundle;

import com.dayboard.app.widget.DayboardWidgetPlugin;
import com.dayboard.app.widget.DayboardWidgetProvider;
import com.dayboard.app.widget.DayboardWidgetStore;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DayboardWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        captureWidgetIntent(getIntent(), false);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureWidgetIntent(intent, true);
    }

    private void captureWidgetIntent(Intent intent, boolean notifyActivePlugin) {
        if (intent == null) return;
        String action = intent.getStringExtra(DayboardWidgetProvider.EXTRA_ACTION);
        if (action == null || action.isEmpty()) return;

        String tab = intent.getStringExtra(DayboardWidgetProvider.EXTRA_TAB);
        String taskId = intent.getStringExtra(DayboardWidgetProvider.EXTRA_TASK_ID);
        DayboardWidgetStore.savePendingLaunchAction(this, action, tab, taskId);

        // Clear extras so configuration changes don't replay the same widget action
        intent.removeExtra(DayboardWidgetProvider.EXTRA_ACTION);
        intent.removeExtra(DayboardWidgetProvider.EXTRA_TAB);
        intent.removeExtra(DayboardWidgetProvider.EXTRA_TASK_ID);

        if (notifyActivePlugin) {
            DayboardWidgetPlugin.notifyWidgetEvent("launch_action");
        }
    }
}
