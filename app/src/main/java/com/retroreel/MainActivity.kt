package com.retroreel
import android.Manifest
import android.app.Activity
import android.content.ContentValues
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.util.Base64
import android.view.WindowManager
import android.webkit.*
import androidx.webkit.WebViewAssetLoader
import java.io.OutputStream

class MainActivity : Activity() {
  private lateinit var web: WebView
  private var out: OutputStream? = null
  private var uri: Uri? = null
  override fun onCreate(b: Bundle?) {
    super.onCreate(b)
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    web = WebView(this)
    setContentView(web)
    val loader = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()
    web.settings.javaScriptEnabled = true
    web.settings.mediaPlaybackRequiresUserGesture = false
    web.webViewClient = object : WebViewClient() {
      override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest) = loader.shouldInterceptRequest(r.url)
    }
    web.webChromeClient = object : WebChromeClient() {
      override fun onPermissionRequest(r: PermissionRequest) = r.grant(r.resources)
    }
    web.addJavascriptInterface(Saver(), "Android")
    requestPermissions(arrayOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO), 1)
  }
  override fun onRequestPermissionsResult(c: Int, p: Array<String>, g: IntArray) {
    web.loadUrl("https://appassets.androidplatform.net/assets/index.html")
  }
  inner class Saver {
    @JavascriptInterface fun begin(name: String, mime: String) {
      val video = mime.startsWith("video")
      val v = ContentValues().apply {
        put(MediaStore.MediaColumns.DISPLAY_NAME, name)
        put(MediaStore.MediaColumns.MIME_TYPE, mime)
        put(MediaStore.MediaColumns.RELATIVE_PATH, if (video) "Movies/RetroReel" else "Pictures/RetroReel")
      }
      val base = if (video) MediaStore.Video.Media.EXTERNAL_CONTENT_URI else MediaStore.Images.Media.EXTERNAL_CONTENT_URI
      uri = contentResolver.insert(base, v)
      out = uri?.let { contentResolver.openOutputStream(it) }
    }
    @JavascriptInterface fun chunk(s: String) { out?.write(Base64.decode(s, Base64.DEFAULT)) }
    @JavascriptInterface fun end() { out?.close(); out = null }
  }
}
