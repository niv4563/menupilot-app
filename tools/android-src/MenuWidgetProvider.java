package ch.nivaram.menupilot;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Startbildschirm-Widget «MenuPilot – Heute»: zeigt die Mahlzeiten des Tages; Antippen öffnet die App. */
public class MenuWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            manager.updateAppWidget(id, build(context));
        }
    }

    static void refreshAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, MenuWidgetProvider.class));
        for (int id : ids) {
            manager.updateAppWidget(id, build(context));
        }
    }

    private static String day(Date d) {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(d);
    }

    private static String lines(JSONObject all, String key) {
        StringBuilder sb = new StringBuilder();
        JSONArray arr = all.optJSONArray(key);
        if (arr == null) return "";
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.optJSONObject(i);
            if (o == null) continue;
            if (sb.length() > 0) sb.append('\n');
            sb.append(o.optString("k", "")).append(": ").append(o.optString("n", ""));
        }
        return sb.toString();
    }

    static RemoteViews build(Context context) {
        RemoteViews v = new RemoteViews(context.getPackageName(), R.layout.menu_widget);
        SharedPreferences prefs = context.getSharedPreferences(MenuWidgetPlugin.PREFS, Context.MODE_PRIVATE);
        String today = "";
        String tomorrow = "";
        try {
            JSONObject all = new JSONObject(prefs.getString(MenuWidgetPlugin.KEY, "{}"));
            Calendar c = Calendar.getInstance();
            today = lines(all, day(c.getTime()));
            c.add(Calendar.DAY_OF_YEAR, 1);
            String next = lines(all, day(c.getTime()));
            int cut = next.lastIndexOf('\n');
            tomorrow = next.isEmpty() ? "" : "Morgen – " + (cut >= 0 ? next.substring(cut + 1) : next);
        } catch (Exception e) {
            today = "";
        }
        v.setTextViewText(R.id.mw_title, "MenuPilot – Heute");
        v.setTextViewText(R.id.mw_lines, today.isEmpty() ? "Noch nichts geplant. Antippen, um MenuPilot zu öffnen." : today);
        v.setTextViewText(R.id.mw_next, tomorrow);
        Intent open = new Intent(context, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.mw_root, pi);
        return v;
    }
}
