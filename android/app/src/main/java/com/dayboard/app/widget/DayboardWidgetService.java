package com.dayboard.app.widget;

import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import com.dayboard.app.R;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * RemoteViewsService supplying the scrollable task list for the Dayboard home screen widget.
 */
public class DayboardWidgetService extends RemoteViewsService {

    @Override
    public RemoteViewsFactory onGetViewFactory(Intent intent) {
        return new DayboardWidgetFactory(getApplicationContext());
    }

    private static final class TaskRow {
        final String id;
        final String title;
        final String meta;
        final String priority;
        final String column;
        final boolean interactiveComplete;

        TaskRow(String id, String title, String meta, String priority, String column, boolean interactiveComplete) {
            this.id = id;
            this.title = title;
            this.meta = meta;
            this.priority = priority;
            this.column = column;
            this.interactiveComplete = interactiveComplete;
        }
    }

    private static final class DayboardWidgetFactory implements RemoteViewsFactory {

        private final Context context;
        private final List<TaskRow> rows = new ArrayList<>();

        DayboardWidgetFactory(Context context) {
            this.context = context;
        }

        @Override
        public void onCreate() {
            loadData();
        }

        @Override
        public void onDataSetChanged() {
            loadData();
        }

        private void loadData() {
            rows.clear();
            String selectedTab = DayboardWidgetStore.getSelectedTab(context);
            JSONArray list = DayboardWidgetStore.getTasksForTab(context, selectedTab);
            for (int i = 0; i < list.length(); i++) {
                JSONObject item = list.optJSONObject(i);
                if (item == null) continue;
                String id = item.optString("id", "");
                String title = item.optString("title", "").trim();
                if (id.isEmpty() || title.isEmpty()) continue;
                rows.add(
                    new TaskRow(
                        id,
                        title,
                        item.optString("meta", "").trim(),
                        item.optString("priority", "Normal"),
                        item.optString("column", selectedTab),
                        item.optBoolean("interactiveComplete", true)
                    )
                );
            }
        }

        @Override
        public void onDestroy() {
            rows.clear();
        }

        @Override
        public int getCount() {
            return rows.size();
        }

        @Override
        public RemoteViews getViewAt(int position) {
            if (position < 0 || position >= rows.size()) {
                return null;
            }
            TaskRow row = rows.get(position);
            RemoteViews rv = new RemoteViews(context.getPackageName(), R.layout.widget_task_item);

            rv.setTextViewText(R.id.widget_item_title, row.title);

            if (!row.meta.isEmpty()) {
                rv.setTextViewText(R.id.widget_item_meta, row.meta);
                rv.setViewVisibility(R.id.widget_item_meta, View.VISIBLE);
            } else {
                rv.setViewVisibility(R.id.widget_item_meta, View.GONE);
            }

            rv.setImageViewResource(R.id.widget_item_bar, resolveBarDrawable(row));

            if (row.interactiveComplete) {
                rv.setViewVisibility(R.id.widget_item_check, View.VISIBLE);
                rv.setViewVisibility(R.id.widget_item_log_badge, View.GONE);
            } else {
                rv.setViewVisibility(R.id.widget_item_check, View.GONE);
                rv.setViewVisibility(R.id.widget_item_log_badge, View.VISIBLE);
            }

            // Fill-in intent merged with DayboardWidgetProvider's explicit PendingIntent template.
            Intent fillIn = new Intent();
            fillIn.putExtra(DayboardWidgetProvider.EXTRA_TASK_ID, row.id);
            fillIn.putExtra(DayboardWidgetProvider.EXTRA_TAB, row.column);
            fillIn.putExtra(DayboardWidgetProvider.EXTRA_INTERACTIVE_COMPLETE, row.interactiveComplete);
            rv.setOnClickFillInIntent(R.id.widget_item_root, fillIn);

            return rv;
        }

        private int resolveBarDrawable(TaskRow row) {
            if ("High".equalsIgnoreCase(row.priority)) {
                return R.drawable.widget_bar_high;
            }
            if (DayboardWidgetStore.TAB_WORK.equals(row.column)) {
                return R.drawable.widget_bar_work;
            }
            if (DayboardWidgetStore.TAB_WORKOUT.equals(row.column)) {
                return R.drawable.widget_bar_workout;
            }
            if (DayboardWidgetStore.TAB_HABIT.equals(row.column)) {
                return R.drawable.widget_bar_habit;
            }
            return R.drawable.widget_bar_today;
        }

        @Override
        public RemoteViews getLoadingView() {
            return null;
        }

        @Override
        public int getViewTypeCount() {
            return 1;
        }

        @Override
        public long getItemId(int position) {
            if (position < 0 || position >= rows.size()) return position;
            return rows.get(position).id.hashCode();
        }

        @Override
        public boolean hasStableIds() {
            return true;
        }
    }
}
