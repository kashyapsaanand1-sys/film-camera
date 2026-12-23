package com.retroreel;
import android.app.Activity;import android.content.ContentValues;import android.net.Uri;import android.os.Bundle;
import android.provider.MediaStore;import android.util.Base64;import android.webkit.*;
import androidx.webkit.WebViewAssetLoader;import java.io.OutputStream;
public class MainActivity extends Activity {
  private WebView web; private OutputStream out;
  @Override protected void onCreate(Bundle b){
    super.onCreate(b); getWindow().addFlags(128); web=new WebView(this); setContentView(web);
    final WebViewAssetLoader l=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
    WebSettings s=web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    web.setWebViewClient(new WebViewClient(){@Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return l.shouldInterceptRequest(r.getUrl());}});
    web.setWebChromeClient(new WebChromeClient(){@Override public void onPermissionRequest(PermissionRequest r){r.grant(r.getResources());}});
    web.addJavascriptInterface(new Saver(),"Android");
    requestPermissions(new String[]{"android.permission.CAMERA","android.permission.RECORD_AUDIO"},1);
  }
  @Override public void onRequestPermissionsResult(int c,String[] p,int[] g){web.loadUrl("https://appassets.androidplatform.net/assets/index.html");}
  class Saver {
    @JavascriptInterface public void begin(String name,String mime){
      boolean vid=mime.startsWith("video"); ContentValues v=new ContentValues();
      v.put("_display_name",name); v.put("mime_type",mime); v.put("relative_path",vid?"Movies/RetroReel":"Pictures/RetroReel");
      Uri u=getContentResolver().insert(vid?MediaStore.Video.Media.EXTERNAL_CONTENT_URI:MediaStore.Images.Media.EXTERNAL_CONTENT_URI,v);
      try{out=getContentResolver().openOutputStream(u);}catch(Exception e){out=null;}
    }
    @JavascriptInterface public void chunk(String s){try{if(out!=null)out.write(Base64.decode(s,0));}catch(Exception e){}}
    @JavascriptInterface public void end(){try{if(out!=null)out.close();}catch(Exception e){}out=null;}
  }
}
