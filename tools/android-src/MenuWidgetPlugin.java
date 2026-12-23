package ch.nivaram.menupilot;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Übergibt die Mahlzeiten der nächsten 7 Tage an das Startbildschirm-Widget.
 * Die Daten bleiben auf dem Gerät (private SharedPreferences der App).
 */
@CapacitorPlugin(name = "MenuWidget")
public class MenuWidgetPlugin extends Plugin {

    static final String PREFS = "menupilot_widget";
    static final String KEY = "days";

    @PluginMethod
    public void update(PluginCall call) {
        String data = call.getString("data", "{}");
        if (data.length() > 20000) {
            call.reject("Zu viele Daten");
            return;
        }
        Context ctx = getContext();
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY, data).apply();
        MenuWidgetProvider.refreshAll(ctx);
        call.resolve();
    }
}
