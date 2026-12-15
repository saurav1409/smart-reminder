package com.dayboard.app;

import android.content.Intent;
import android.content.res.Configuration;
import android.os.Bundle;
import android.view.View;

import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.dayboard.app.widget.DayboardWidgetPlugin;
import com.dayboard.app.widget.DayboardWidgetProvider;
import com.dayboard.app.widget.DayboardWidgetStore;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DayboardWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        applySystemBarSafeInsets();
        captureWidgetIntent(getIntent(), false);
    }

    /**
     * Android 15 (targetSdk 35) enforces edge-to-edge by default, which causes the
     * WebView to draw underneath the status bar (clock/battery) and navigation bar.
     * Apply system bar & display cutout insets as padding on the root content view.
     */
    private void applySystemBarSafeInsets() {
        View contentView = findViewById(android.R.id.content);
        if (contentView == null) return;

        contentView.setBackgroundColor(ContextCompat.getColor(this, R.color.widget_bg));

        boolean isNight =
            (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(!isNight);
            controller.setAppearanceLightNavigationBars(!isNight);
        }

        ViewCompat.setOnApplyWindowInsetsListener(contentView, (view, windowInsets) -> {
            Insets insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            view.setPadding(insets.left, insets.top, insets.right, insets.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(contentView);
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
