package ch.nivaram.menupilot;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Eigene Erweiterung vor dem Start registrieren: Entsperren mit Fingerabdruck (gleich wie in der Finanzen-App)
        registerPlugin(BioLockPlugin.class);
        // Startbildschirm-Widget «MenuPilot – Heute»
        registerPlugin(MenuWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
