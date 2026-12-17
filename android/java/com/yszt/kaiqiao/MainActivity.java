package com.yszt.kaiqiao;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Locale;

/**
 * 开窍 Android 壳：WebView 加载 learn.818ysz.com，
 * 处理站内/站外链接、返回键、离线页，并把网页朗读接到系统 TTS。
 */
public class MainActivity extends Activity {

    private static final String HOME_URL = "https://learn.818ysz.com/";
    private static final String HOST_SUFFIX = "818ysz.com";
    private static final String OFFLINE_URL = "file:///android_asset/offline.html";
    private static final String PAGE_BG = "#f8fafc";
    private static final String BRAND = "#3b82f6";

    private WebView webView;
    private ProgressBar progressBar;
    private String ttsShimJs = "";
    private long lastBackAt = 0L;
    private String lastFailedUrl = HOME_URL;

    private TextToSpeech tts;
    private boolean ttsInitDone = false;
    private boolean ttsReady = false;
    private String pendingText = null;
    private float pendingRate = 1f;
    private String pendingId = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        ttsShimJs = readAsset("tts_shim.js");

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor(PAGE_BG));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor(PAGE_BG));
        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setProgressTintList(ColorStateList.valueOf(Color.parseColor(BRAND)));
        FrameLayout.LayoutParams plp = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, dp(3));
        plp.gravity = Gravity.TOP;
        root.addView(progressBar, plp);

        setContentView(root);

        initWebView();
        initTts();

        String startUrl = HOME_URL;
        if (savedInstanceState != null) {
            String u = savedInstanceState.getString("current_url", null);
            if (u != null && u.startsWith("http")) startUrl = u;
            String f = savedInstanceState.getString("last_failed_url", null);
            if (f != null && f.startsWith("http")) lastFailedUrl = f;
        }
        webView.loadUrl(startUrl);
    }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()));
    }

    private String readAsset(String name) {
        try (InputStream in = getAssets().open(name)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toString("UTF-8");
        } catch (Exception e) {
            return "";
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void initWebView() {
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " KaiqiaoApp/1.0.0");

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new TtsBridge(), "KaiqiaoTTS");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleUrl(request.getUrl());
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                if (url != null && !url.startsWith("file:")) {
                    progressBar.setVisibility(View.VISIBLE);
                    progressBar.setProgress(Math.max(6, progressBar.getProgress()));
                }
                injectShim(view);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                injectShim(view);
                progressBar.setVisibility(View.GONE);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    Uri u = request.getUrl();
                    String us = u == null ? null : u.toString();
                    if (us != null && us.startsWith("http")) lastFailedUrl = us;
                    else if (lastFailedUrl == null) lastFailedUrl = HOME_URL;
                    showOffline();
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                if (progressBar.getVisibility() == View.VISIBLE) progressBar.setProgress(newProgress);
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {
                // 本站不需要摄像头/麦克风等权限
                try { request.deny(); } catch (Exception ignored) {}
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimetype, contentLength) -> {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception ignored) {}
        });
    }

    private void injectShim(WebView view) {
        if (ttsShimJs == null || ttsShimJs.isEmpty()) return;
        try { view.evaluateJavascript(ttsShimJs, null); } catch (Exception ignored) {}
    }

    /** 返回 true 表示由 App 自己处理（不再交给 WebView 加载）。 */
    private boolean handleUrl(Uri uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);

        if ("kaiqiao".equals(scheme)) {
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
            if ("retry".equals(host)) {
                loadRetry();
            } else if ("home".equals(host)) {
                lastFailedUrl = HOME_URL;
                progressBar.setVisibility(View.VISIBLE);
                progressBar.setProgress(6);
                webView.loadUrl(HOME_URL);
            }
            return true;
        }

        if ("http".equals(scheme) || "https".equals(scheme)) {
            String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
            if (host.equals(HOST_SUFFIX) || host.endsWith("." + HOST_SUFFIX)) {
                return false; // 站内链接：留在 App 里
            }
            openExternal(uri);
            return true;
        }

        if ("mailto".equals(scheme) || "tel".equals(scheme) || "sms".equals(scheme)) {
            openExternal(uri);
            return true;
        }
        return true;
    }

    private void openExternal(Uri uri) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, uri);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "没有可以打开这个链接的应用", Toast.LENGTH_SHORT).show();
        } catch (Exception ignored) {}
    }

    private void loadRetry() {
        String u = (lastFailedUrl != null && lastFailedUrl.startsWith("http")) ? lastFailedUrl : HOME_URL;
        progressBar.setVisibility(View.VISIBLE);
        progressBar.setProgress(6);
        webView.loadUrl(u);
    }

    private void showOffline() {
        progressBar.setVisibility(View.GONE);
        try { webView.loadUrl(OFFLINE_URL); } catch (Exception ignored) {}
    }

    /* ---------------- 朗读：网页 speechSynthesis -> 系统 TTS ---------------- */

    private class TtsBridge {
        @JavascriptInterface
        public boolean speak(String text, String lang, float rate, String id) {
            if (text == null || text.trim().isEmpty()) return false;
            final String t = text.trim();
            final float r = rate;
            final String uid = (id == null || id.isEmpty()) ? "kq0" : id;
            runOnUiThread(() -> speakNow(t, r, uid));
            return true;
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                pendingText = null;
                pendingId = null;
                if (tts != null) {
                    try { tts.stop(); } catch (Exception ignored) {}
                }
            });
        }
    }

    private void initTts() {
        try {
            tts = new TextToSpeech(getApplicationContext(), status -> {
                ttsInitDone = true;
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    int r = tts.setLanguage(Locale.SIMPLIFIED_CHINESE);
                    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                        r = tts.setLanguage(Locale.CHINESE);
                    }
                    try {
                        tts.setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_MEDIA)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                .build());
                    } catch (Exception ignored) {}
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        @Override public void onStart(String utteranceId) {}
                        @Override public void onDone(String utteranceId) { notifyTtsDone(utteranceId); }
                        @Override public void onError(String utteranceId) { notifyTtsDone(utteranceId); }
                    });
                    ttsReady = !(r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED);
                    if (pendingText != null) {
                        String t = pendingText;
                        float rate = pendingRate;
                        String id = pendingId;
                        pendingText = null;
                        pendingId = null;
                        speakNow(t, rate, id);
                    }
                } else {
                    ttsReady = false;
                }
            });
        } catch (Exception e) {
            ttsInitDone = true;
            ttsReady = false;
            tts = null;
        }
    }

    private void speakNow(String text, float rate, String id) {
        if (text == null || text.isEmpty()) {
            notifyTtsDone(id);
            return;
        }
        if (!ttsInitDone) {
            pendingText = text;
            pendingRate = rate;
            pendingId = id;
            return;
        }
        if (!ttsReady || tts == null) {
            notifyTtsDone(id);
            return;
        }
        float r = rate > 0f ? rate : 1f;
        if (r < 0.5f) r = 0.5f;
        if (r > 2.0f) r = 2.0f;
        try {
            tts.setSpeechRate(r);
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id == null ? "kq0" : id);
        } catch (Exception e) {
            notifyTtsDone(id);
        }
    }

    private void notifyTtsDone(final String id) {
        if (id == null) return;
        final String safe = id.replace("'", "");
        runOnUiThread(() -> {
            if (webView != null) {
                try {
                    webView.evaluateJavascript(
                            "window.__kqTtsDone && window.__kqTtsDone('" + safe + "');", null);
                } catch (Exception ignored) {}
            }
        });
    }

    /* ---------------- 生命周期与返回键 ---------------- */

    @Override
    protected void onPause() {
        super.onPause();
        try { CookieManager.getInstance().flush(); } catch (Exception ignored) {}
        if (webView != null) webView.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            try { tts.stop(); tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
        }
        if (webView != null) {
            try {
                webView.stopLoading();
                webView.removeJavascriptInterface("KaiqiaoTTS");
                webView.setWebChromeClient(null);
                webView.destroy();
            } catch (Exception ignored) {}
            webView = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        String cur = webView.getUrl();
        boolean offline = cur != null && cur.startsWith("file:");
        if (!offline && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        long now = System.currentTimeMillis();
        if (now - lastBackAt < 2000L) {
            super.onBackPressed();
        } else {
            lastBackAt = now;
            Toast.makeText(this, "再按一次退出开窍", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null && webView.getUrl() != null) {
            outState.putString("current_url", webView.getUrl());
        }
        outState.putString("last_failed_url", lastFailedUrl);
    }
}
