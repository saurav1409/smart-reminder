package com.dayboard.app;

import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;

import androidx.activity.OnBackPressedCallback;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.dayboard.app.notifications.DayboardNotificationScheduler;
import com.dayboard.app.widget.DayboardWidgetPlugin;
import com.dayboard.app.widget.DayboardWidgetProvider;
import com.dayboard.app.widget.DayboardWidgetStore;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Switch away from the cold-start launch theme before views/WebView popups inflate
        setTheme(R.style.AppTheme_NoActionBar);
        registerPlugin(DayboardWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        getWindow().setBackgroundDrawableResource(R.color.launch_bg);
        DayboardNotificationScheduler.ensureChannels(this);
        applySystemBarSafeInsets();
        registerSmartBackHandler();
        captureWidgetIntent(getIntent(), false);
        captureShareIntent(getIntent(), false);
    }

    /**
     * Android 15 (targetSdk 35) enforces edge-to-edge by default, which causes the
     * WebView to draw underneath the status bar (clock/battery) and navigation bar.
     * Apply system bar & display cutout insets as padding on the root content view.
     */
    private void applySystemBarSafeInsets() {
        View contentView = findViewById(android.R.id.content);
        if (contentView == null) return;

        boolean isNight =
            (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;

        int initialBg = ContextCompat.getColor(this, R.color.launch_bg);
        applySystemBarsInternal(isNight, initialBg);

        ViewCompat.setOnApplyWindowInsetsListener(contentView, (view, windowInsets) -> {
            Insets sysInsets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            Insets imeInsets = windowInsets.getInsets(WindowInsetsCompat.Type.ime());
            int bottomPadding = Math.max(sysInsets.bottom, imeInsets.bottom);
            view.setPadding(sysInsets.left, sysInsets.top, sysInsets.right, bottomPadding);
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(contentView);
    }

    /**
     * Updates the safe-area status/navigation bar backdrop color and icon contrast
     * whenever Dayboard switches between Light, Dark, and Live Sky themes.
     */
    public void applyDynamicSystemBars(boolean isDark, String hexColor) {
        runOnUiThread(() -> {
            int parsedColor = ContextCompat.getColor(
                this,
                isDark ? R.color.launch_bg_dark : R.color.launch_bg_light
            );
            if (hexColor != null && !hexColor.isEmpty()) {
                try {
                    parsedColor = Color.parseColor(hexColor);
                } catch (IllegalArgumentException ignored) {
                    // Fall back to default theme color
                }
            }
            applySystemBarsInternal(isDark, parsedColor);
        });
    }

    private void applySystemBarsInternal(boolean isDark, int bgColor) {
        View contentView = findViewById(android.R.id.content);
        if (contentView != null) {
            contentView.setBackgroundColor(bgColor);
        }
        getWindow().getDecorView().setBackgroundColor(bgColor);
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().setBackgroundColor(bgColor);
        }

        WindowInsetsControllerCompat controller =
            WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        if (controller != null) {
            controller.setAppearanceLightStatusBars(!isDark);
            controller.setAppearanceLightNavigationBars(!isDark);
        }
    }

    private void registerSmartBackHandler() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (DayboardWidgetPlugin.notifyBackPressed()) {
                    return;
                }
                moveTaskToBack(true);
            }
        });
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureWidgetIntent(intent, true);
        captureShareIntent(intent, true);
    }

    private void captureShareIntent(Intent intent, boolean notifyActivePlugin) {
        if (intent == null) return;
        String action = intent.getAction();
        String type = intent.getType();
        if (!Intent.ACTION_SEND.equals(action) || type == null || !type.startsWith("text/")) {
            return;
        }

        String sharedText = intent.getStringExtra(Intent.EXTRA_TEXT);
        String sharedSubject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
        if ((sharedText == null || sharedText.trim().isEmpty())
                && (sharedSubject == null || sharedSubject.trim().isEmpty())) {
            return;
        }

        DayboardWidgetStore.savePendingShareLaunchAction(this, sharedText, sharedSubject);
        intent.removeExtra(Intent.EXTRA_TEXT);
        intent.removeExtra(Intent.EXTRA_SUBJECT);
        intent.setAction(Intent.ACTION_MAIN);

        if (notifyActivePlugin) {
            DayboardWidgetPlugin.notifyWidgetEvent("share_received");
        }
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
