package io.github.saiutakata.app;

// Sai Utakata অ্যাপ (TWA): ফোনের আসল Chrome দিয়ে সাইটটা পুরো অ্যাপের মতো খোলে।
// আসল Chrome বলে Google সাইন-ইন চলে, আর সাইট বদলালে অ্যাপেও নিজে থেকে নতুনটা আসে।
// ঠিকানার ঘর লুকাতে সাইটের মূলে .well-known/assetlinks.json লাগে (sai-utakata.github.io repo-তে)।

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.ServiceConnection;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.support.customtabs.ICustomTabsCallback;
import android.support.customtabs.ICustomTabsService;
import java.util.ArrayList;
import java.util.List;

public class LauncherActivity extends Activity {
    static final String URL = "https://sai-utakata.github.io/UTAKATA_OPS_23/?app=android";
    static final String SERVICE = "android.support.customtabs.action.CustomTabsService";
    static final int COLOR = 0xFF14264F;
    static final String[] PREFER = {
        "com.android.chrome", "com.chrome.beta", "com.chrome.dev", "com.chrome.canary",
        "com.microsoft.emmx", "com.brave.browser", "com.sec.android.app.sbrowser", "org.mozilla.firefox"
    };

    ServiceConnection conn;
    boolean launched, bound;
    final Handler wait = new Handler(Looper.getMainLooper());

    // Chrome-এর সাথে "সেশন" খোলার জন্য: Chrome এটা দিয়েই বোঝে অ্যাপটা কে, আর assetlinks মিলিয়ে ঠিকানার ঘর লুকায়
    static class Callback extends ICustomTabsCallback.Stub {
        @Override public void onNavigationEvent(int e, Bundle b) { }
        @Override public void extraCallback(String s, Bundle b) { }
        @Override public void onMessageChannelReady(Bundle b) { }
        @Override public void onPostMessage(String s, Bundle b) { }
        @Override public void onRelationshipValidationResult(int r, Uri u, boolean ok, Bundle b) { }
        @Override public Bundle extraCallbackWithResult(String s, Bundle b) { return null; }
        @Override public void onActivityResized(int h, int w, Bundle b) { }
        @Override public void onWarmupCompleted(Bundle b) { }
        @Override public void onActivityLayout(int l, int t, int r, int bt, int s, Bundle b) { }
        @Override public void onMinimized(Bundle b) { }
        @Override public void onUnminimized(Bundle b) { }
        @Override public int getInterfaceVersion() { return VERSION; }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        final String pkg = browser();
        if (pkg == null) { // TWA চালানোর মতো ব্রাউজার নেই: অ্যাপের নিজের জানালায় খোলে
            startActivity(new Intent(this, WebActivity.class));
            finish();
            return;
        }
        conn = new ServiceConnection() {
            @Override
            public void onServiceConnected(ComponentName n, IBinder b) {
                Callback cb = new Callback();
                try {
                    ICustomTabsService s = ICustomTabsService.Stub.asInterface(b);
                    s.warmup(0);
                    if (!s.newSession(cb)) cb = null;
                } catch (Exception e) { cb = null; }
                launch(pkg, cb);
            }
            @Override public void onServiceDisconnected(ComponentName n) { }
        };
        try { bound = bindService(new Intent(SERVICE).setPackage(pkg), conn, BIND_AUTO_CREATE); } catch (Exception e) { bound = false; }
        if (!bound) { launch(pkg, null); return; }
        wait.postDelayed(new Runnable() { public void run() { launch(pkg, null); } }, 4000);
    }

    String browser() {
        PackageManager pm = getPackageManager();
        List<String> ok = new ArrayList<>();
        try {
            for (ResolveInfo r : pm.queryIntentServices(new Intent(SERVICE), 0)) ok.add(r.serviceInfo.packageName);
        } catch (Exception e) { }
        for (String p : PREFER) if (ok.contains(p)) return p;
        return ok.isEmpty() ? null : ok.get(0);
    }

    void launch(String pkg, Callback cb) {
        if (launched) return;
        launched = true;
        wait.removeCallbacksAndMessages(null);
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(URL));
        i.setPackage(pkg);
        Bundle b = new Bundle();
        b.putBinder("android.support.customtabs.extra.SESSION", cb == null ? null : cb.asBinder());
        i.putExtras(b);
        i.putExtra("android.support.customtabs.extra.LAUNCH_AS_TRUSTED_WEB_ACTIVITY", true);
        i.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR", COLOR);
        i.putExtra("androidx.browser.customtabs.extra.NAVIGATION_BAR_COLOR", COLOR);
        i.putExtra("androidx.browser.customtabs.extra.COLOR_SCHEME", 0);
        try { startActivity(i); }
        catch (Exception e) { startActivity(new Intent(this, WebActivity.class)); finish(); }
    }

    // Chrome-এর জানালা উঠে গেলে এই ফাঁকা পর্দাটা বন্ধ হয়; পেছনের বোতামে তখন সরাসরি অ্যাপ বন্ধ হয়
    @Override
    protected void onStop() {
        super.onStop();
        if (launched) finish();
    }

    @Override
    protected void onDestroy() {
        wait.removeCallbacksAndMessages(null);
        if (bound) { try { unbindService(conn); } catch (Exception e) { } bound = false; }
        super.onDestroy();
    }
}
