package com.iankesuma.amalquest;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.webkit.JavascriptInterface;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONArray;
import org.json.JSONObject;

public class NotifyBridge {
    private final Activity act;

    NotifyBridge(Activity a) { this.act = a; }

    @JavascriptInterface
    public boolean allowed() {
        if (Build.VERSION.SDK_INT < 33) return true;
        return ContextCompat.checkSelfPermission(act, Manifest.permission.POST_NOTIFICATIONS)
                == PackageManager.PERMISSION_GRANTED;
    }

    @JavascriptInterface
    public void request() {
        if (Build.VERSION.SDK_INT >= 33 && !allowed()) {
            ActivityCompat.requestPermissions(act, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 3001);
        }
    }

    @JavascriptInterface
    public void schedule(String json) {
        try {
            SharedPreferences sp = act.getSharedPreferences("amalquest", Context.MODE_PRIVATE);
            sp.edit().putString("jadwal", json).apply();
            NotificationScheduler.cancelAll(act);
            JSONArray arr = new JSONArray(json);
            long now = System.currentTimeMillis();
            int count = 0;
            for (int i = 0; i < arr.length() && count < 120; i++) {
                JSONObject o = arr.getJSONObject(i);
                long at = o.optLong("at", 0);
                if (at > now) {
                    NotificationScheduler.schedule(act, at, o.optString("title"), o.optString("body"), 1000 + i);
                    count++;
                }
            }
        } catch (Exception ignored) { }
    }

    @JavascriptInterface
    public void clear() {
        NotificationScheduler.cancelAll(act);
    }
}
