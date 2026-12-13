package org.libreoffice.androidapp;

import android.annotation.SuppressLint;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import java.io.IOException;
import java.io.OutputStream;

/**
 * OfisTab official templates. The form is a page from the app's own assets; this activity only
 * stores the file the page builds. When a document is created its Uri is returned to the caller,
 * which opens it like any other file.
 */
public class TemplatesActivity extends AppCompatActivity {
    private static final String TAG = "OfisTabTemplates";
    private static final int SAVE_REQUEST_CODE = 1;

    private WebView webView;
    private byte[] pendingContent;
    private boolean openAfterSave;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getSupportActionBar() != null)
            getSupportActionBar().hide();

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        webView.addJavascriptInterface(new Bridge(), "OfisTabBridge");

        // The padding goes on a container, a WebView ignores its own.
        FrameLayout container = new FrameLayout(this);
        container.addView(webView);
        ViewCompat.setOnApplyWindowInsetsListener(container, (v, windowInsets) -> {
            Insets insets = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            v.setPadding(insets.left, insets.top, insets.right, insets.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        setContentView(container);
        webView.loadUrl("file:///android_asset/ofistab/templates.html");
    }

    @Override
    protected void onDestroy() {
        webView.destroy();
        super.onDestroy();
    }

    /** Methods the page can call. They run on a WebView thread. */
    private class Bridge {
        @JavascriptInterface
        public void save(String fileName, String mimeType, String base64, boolean open) {
            byte[] content = Base64.decode(base64, Base64.DEFAULT);
            runOnUiThread(() -> askWhereToSave(fileName, mimeType, content, open));
        }

        @JavascriptInterface
        public void close() {
            runOnUiThread(TemplatesActivity.this::finish);
        }
    }

    private void askWhereToSave(String fileName, String mimeType, byte[] content, boolean open) {
        pendingContent = content;
        openAfterSave = open;

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(mimeType);
        intent.putExtra(Intent.EXTRA_TITLE, fileName);
        try {
            startActivityForResult(intent, SAVE_REQUEST_CODE);
        } catch (ActivityNotFoundException e) {
            Log.e(TAG, "No document picker", e);
            Toast.makeText(this, "No file picker is available", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != SAVE_REQUEST_CODE || resultCode != RESULT_OK || data == null)
            return;

        Uri uri = data.getData();
        if (uri == null || pendingContent == null) {
            Toast.makeText(this, "The file was not saved. Try again.", Toast.LENGTH_LONG).show();
            return;
        }

        try (OutputStream stream = getContentResolver().openOutputStream(uri, "wt")) {
            stream.write(pendingContent);
        } catch (IOException | RuntimeException e) {
            Log.e(TAG, "Failed to write " + uri, e);
            Toast.makeText(this, "Could not save the file", Toast.LENGTH_LONG).show();
            return;
        }
        pendingContent = null;

        if (openAfterSave) {
            // Keep read and write access after the app restarts, the file goes into Recent.
            getContentResolver().takePersistableUriPermission(uri,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            setResult(RESULT_OK, new Intent().setData(uri));
            finish();
        } else {
            webView.evaluateJavascript("window.ofisTabSaved('Template saved.')", null);
        }
    }
}
