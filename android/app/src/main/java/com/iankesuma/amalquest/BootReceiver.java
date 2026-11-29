package com.iankesuma.amalquest;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        SharedPreferences sp = ctx.getSharedPreferences("amalquest", Context.MODE_PRIVATE);
        String json = sp.getString("jadwal", null);
        if (json == null) return;
        try {
            org.json.JSONArray arr = new org.json.JSONArray(json);
            long now = System.currentTimeMillis();
            for (int i = 0; i < arr.length(); i++) {
                org.json.JSONObject o = arr.getJSONObject(i);
                long at = o.optLong("at", 0);
                if (at > now) {
                    NotificationScheduler.schedule(ctx, at, o.optString("title"), o.optString("body"), 1000 + i);
                }
            }
        } catch (Exception ignored) { }
    }
}
