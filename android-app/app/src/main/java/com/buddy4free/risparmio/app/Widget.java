package com.buddy4free.risparmio.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.drawable.Icon;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Widget della schermata Home e scorciatoie dall'icona.
 * I testi arrivano già pronti dalla pagina (widgetSalva): qui non si fanno calcoli e, se la persona non ha scelto
 * di mostrare gli importi, gli importi non arrivano proprio. Tutto resta nelle preferenze private dell'app.
 */
public class Widget extends AppWidgetProvider {
    private static final String PREF = "widget";
    private static final int[] RIGHE = {R.id.w_r1, R.id.w_r2, R.id.w_r3, R.id.w_r4, R.id.w_r5};
    private static final int[] NOMI = {R.id.w_n1, R.id.w_n2, R.id.w_n3, R.id.w_n4, R.id.w_n5};
    private static final int[] VALORI = {R.id.w_v1, R.id.w_v2, R.id.w_v3, R.id.w_v4, R.id.w_v5};

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) disegna(c, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle opzioni) {
        disegna(c, m, id);
    }

    /** Nuovi testi dalla pagina; stringa vuota = niente dati (dati cancellati, conto di esempio). */
    static void salva(Context c, String json) {
        if (json == null || json.length() > 20_000) return;
        android.content.SharedPreferences sp = c.getSharedPreferences(PREF, Context.MODE_PRIVATE);
        if (json.equals(sp.getString("dati", ""))) return;
        sp.edit().putString("dati", json).apply();
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        if (m == null) return;
        for (int id : m.getAppWidgetIds(new ComponentName(c, Widget.class))) disegna(c, m, id);
    }

    /** Chiede al telefono di mettere il widget nella schermata Home; false se il telefono non lo permette da qui. */
    static boolean aggiungi(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        return m != null && m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(c, Widget.class), null, null);
    }

    private static PendingIntent apri(Context c, String vai, int codice) {
        Intent i = new Intent(c, MainActivity.class).setAction("b4f.widget." + codice)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (vai != null) i.putExtra("vai", vai);
        return PendingIntent.getActivity(c, 900 + codice, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void disegna(Context c, AppWidgetManager m, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        JSONObject d = null;
        try {
            d = new JSONObject(c.getSharedPreferences(PREF, Context.MODE_PRIVATE).getString("dati", ""));
        } catch (Exception ignored) {
        }
        // mese cambiato e app non ancora aperta: meglio nessun numero che quello del mese scorso
        String mese = new SimpleDateFormat("yyyy-MM", Locale.US).format(new Date());
        boolean vecchio = d != null && !mese.equals(d.optString("mese"));
        String titolo = "Buddy4Free", grande = "", sotto = "Tocca per aprire l'app";
        JSONArray righe = null;
        if (vecchio) {
            sotto = "Mese nuovo: apri l'app per aggiornare";
        } else if (d != null) {
            titolo = d.optString("titolo", titolo);
            grande = d.optString("grande");
            sotto = d.optString("sotto", sotto);
            righe = d.optJSONArray("righe");
        }
        v.setTextViewText(R.id.w_titolo, titolo);
        v.setTextViewText(R.id.w_grande, grande);
        v.setViewVisibility(R.id.w_grande, grande.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.w_sotto, sotto);

        Bundle o = m.getAppWidgetOptions(id);
        int alto = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 110), largo = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250);
        int posto = Math.max(0, Math.min(RIGHE.length, (alto - 150) / 22)); // le righe compaiono solo se c'è spazio
        for (int k = 0; k < RIGHE.length; k++) {
            JSONObject r = righe != null && k < posto ? righe.optJSONObject(k) : null;
            v.setViewVisibility(RIGHE[k], r == null ? View.GONE : View.VISIBLE);
            if (r == null) continue;
            v.setTextViewText(NOMI[k], r.optString("n"));
            v.setTextViewText(VALORI[k], r.optString("v"));
        }
        v.setViewVisibility(R.id.w_entrata, largo < 230 ? View.GONE : View.VISIBLE);
        v.setOnClickPendingIntent(R.id.w_corpo, apri(c, null, 0));
        v.setOnClickPendingIntent(R.id.w_uscita, apri(c, "uscita", 1));
        v.setOnClickPendingIntent(R.id.w_entrata, apri(c, "entrata", 2));
        v.setOnClickPendingIntent(R.id.w_scontrino, apri(c, "scontrino", 3));
        m.updateAppWidget(id, v);
    }

    /** Tenendo premuta l'icona dell'app: Nuova uscita, Nuova entrata, Scontrino. */
    static void scorciatoie(Context c) {
        try {
            ShortcutManager s = c.getSystemService(ShortcutManager.class);
            if (s == null) return;
            s.setDynamicShortcuts(Arrays.asList(
                    voce(c, "uscita", "Nuova uscita", R.drawable.sc_uscita, 0),
                    voce(c, "entrata", "Nuova entrata", R.drawable.sc_entrata, 1),
                    voce(c, "scontrino", "Scontrino", R.drawable.sc_scontrino, 2)));
        } catch (Exception ignored) {
            // alcuni telefoni limitano le scorciatoie: l'app funziona lo stesso
        }
    }

    private static ShortcutInfo voce(Context c, String id, String nome, int icona, int posto) {
        Intent i = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).putExtra("vai", id)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return new ShortcutInfo.Builder(c, id).setShortLabel(nome).setIcon(Icon.createWithResource(c, icona)).setRank(posto).setIntent(i).build();
    }
}
