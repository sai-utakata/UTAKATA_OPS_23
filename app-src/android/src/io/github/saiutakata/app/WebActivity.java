package io.github.saiutakata.app;

// ফোনে Chrome বা অন্য কোনো Custom Tabs ব্রাউজার না থাকলে এই জানালাতেই সাইট খোলে (এখানে Google সাইন-ইন চলে না)

import android.app.Activity;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

public class WebActivity extends Activity {
    static final String HOME = "https://sai-utakata.github.io/UTAKATA_OPS_23/?app=android";
    static final String HOST = "sai-utakata.github.io";
    static final int PICK = 7;

    FrameLayout root;
    WebView web;
    ValueCallback<Uri[]> pick;
    View full;
    WebChromeClient.CustomViewCallback fullDone;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        root.setBackgroundColor(0xFF14264F);
        web = new WebView(this);
        web.setBackgroundColor(0xFF14264F);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        getWindow().setStatusBarColor(0xFF14264F);
        getWindow().setNavigationBarColor(0xFF14264F);

        // নতুন Android-এ অ্যাপ পুরো পর্দা জুড়ে আঁকে: ওপরের ঘড়ি/ব্যাটারির দাগ আর নিচের বোতামের জায়গা ফাঁকা রাখি
        if (Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                public WindowInsets onApplyWindowInsets(View v, WindowInsets in) {
                    if (full != null) { v.setPadding(0, 0, 0, 0); return in; }
                    Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    v.setPadding(b.left, b.top, b.right, b.bottom);
                    return WindowInsets.CONSUMED;
                }
            });
        }

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false); // থিমের ভিডিওর শব্দ শুরু থেকেই চলে
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String p = u.getPath() == null ? "" : u.getPath().toLowerCase();
                if (HOST.equalsIgnoreCase(u.getHost()) && !p.endsWith(".apk") && !p.endsWith(".exe")) return false;
                outside(u); // অন্য সাইট (যেমন GitHub, Google) ফোনের ব্রাউজারে খোলে
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            // "Create / Drop yours"-এ ফোন থেকে ছবি বা ভিডিও বেছে নেওয়া
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams fp) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                try { startActivityForResult(fp.createIntent(), PICK); }
                catch (Exception e) { pick = null; return false; }
                return true;
            }

            // ভিডিও পুরো পর্দায় দেখা
            @Override
            public void onShowCustomView(View v, CustomViewCallback cb) {
                if (full != null) { cb.onCustomViewHidden(); return; }
                full = v; fullDone = cb;
                root.addView(v, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.GONE);
                root.setPadding(0, 0, 0, 0);
            }

            @Override
            public void onHideCustomView() { leaveFull(); }
        });

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
                @Override
                public void onBackInvoked() { back(); }
            });
        }

        if (saved != null) web.restoreState(saved);
        else web.loadUrl(HOME);
    }

    void outside(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
    }

    void leaveFull() {
        if (full == null) return;
        root.removeView(full);
        full = null;
        web.setVisibility(View.VISIBLE);
        if (fullDone != null) fullDone.onCustomViewHidden();
        fullDone = null;
        root.requestApplyInsets();
    }

    // পেছনের বোতাম: আগে পুরো পর্দার ভিডিও বন্ধ, তারপর আগের পাতা, শেষে অ্যাপ বন্ধ
    void back() {
        if (full != null) leaveFull();
        else if (web.canGoBack()) web.goBack();
        else finish();
    }

    @Override
    public void onBackPressed() { back(); }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == PICK && pick != null) {
            pick.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
            pick = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
