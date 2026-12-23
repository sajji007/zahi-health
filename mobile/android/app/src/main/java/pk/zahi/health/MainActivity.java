package pk.zahi.health;
import android.Manifest;import android.app.*;import android.content.*;import android.content.pm.PackageManager;import android.graphics.*;import android.net.Uri;import android.os.*;import android.print.*;import android.util.*;import android.view.*;import android.webkit.*;import android.widget.*;import java.io.*;import java.util.*;

/** Shows Zahi Health in a WebView: either the on-phone demo (bundled files) or a Zahi Health server the user typed in. */
public class MainActivity extends Activity {
  static final String LOCAL="https://zahi.local";
  WebView w;SharedPreferences prefs;ValueCallback<Uri[]> picker;GeolocationPermissions.Callback geo;String geoOrigin;volatile boolean onLocal=true;

  @Override protected void onCreate(Bundle b){super.onCreate(b);prefs=getSharedPreferences("app",MODE_PRIVATE);
    File[] old=Files.dir(this).listFiles();if(old!=null)for(File f:old)f.delete();
    w=new WebView(this);w.setBackgroundColor(0xFFEEF3F0);FrameLayout root=new FrameLayout(this);root.setBackgroundColor(0xFF0B5A45);root.addView(w);setContentView(root);
    // Android 15 draws apps edge to edge; keep the page clear of the bars and the keyboard.
    if(Build.VERSION.SDK_INT>=30)root.setOnApplyWindowInsetsListener((v,i)->{Insets s=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(s.left,s.top,s.right,s.bottom);return WindowInsets.CONSUMED;});
    WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setGeolocationEnabled(true);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setTextZoom(100);
    CookieManager.getInstance().setAcceptThirdPartyCookies(w,false);
    WebView.setWebContentsDebuggingEnabled(false);
    w.addJavascriptInterface(new Bridge(),"ZahiApp");w.setWebViewClient(new Client());w.setWebChromeClient(new Chrome());
    if(b==null||w.restoreState(b)==null)open();}
  @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);w.saveState(b);}
  void open(){String m=prefs.getString("mode","");load(m.equals("demo")?LOCAL+"/demo.html":m.equals("server")?prefs.getString("server",LOCAL+"/start.html"):LOCAL+"/start.html");}
  void load(String u){onLocal=u.startsWith(LOCAL+"/");w.loadUrl(u);}
  @Override public void onBackPressed(){String u=String.valueOf(w.getUrl());if(w.canGoBack()&&!u.contains("/start.html"))w.goBack();else finish();}
  @Override protected void onPause(){super.onPause();CookieManager.getInstance().flush();}

  static String origin(String u){Uri x=Uri.parse(u);return x.getScheme()+"://"+x.getHost()+(x.getPort()>0?":"+x.getPort():"");}
  boolean ours(String u){String o=origin(u);return o.equals(LOCAL)||(prefs.getString("mode","").equals("server")&&o.equals(origin(prefs.getString("server","https://zahi.local"))));}
  static boolean privateHost(String h){return h!=null&&h.matches("(10\\.\\d+\\.\\d+\\.\\d+|192\\.168\\.\\d+\\.\\d+|172\\.(1[6-9]|2\\d|3[01])\\.\\d+\\.\\d+|127\\.0\\.0\\.1|localhost)");}
  void outside(Intent i){try{startActivity(i);}catch(ActivityNotFoundException|SecurityException e){Toast.makeText(this,"اس کے لیے فون میں کوئی ایپ نہیں ملی۔",Toast.LENGTH_LONG).show();}}

  class Bridge {
    @JavascriptInterface public String server(){return onLocal?prefs.getString("server",""):"";}
    @JavascriptInterface public void home(){runOnUiThread(()->{prefs.edit().putString("mode","").apply();load(LOCAL+"/start.html");});}
    @JavascriptInterface public void demo(boolean reset){if(onLocal)runOnUiThread(()->{prefs.edit().putString("mode","demo").apply();load(LOCAL+"/demo.html"+(reset?"?reset":""));});}
    @JavascriptInterface public boolean connect(String url){if(!onLocal||url==null)return false;Uri u=Uri.parse(url);String sc=u.getScheme(),h=u.getHost();if(h==null||h.isEmpty()||u.getUserInfo()!=null||!("https".equals(sc)||("http".equals(sc)&&privateHost(h))))return false;String o=origin(url);runOnUiThread(()->{prefs.edit().putString("server",o).putString("mode","server").apply();load(o+"/");});return true;}
    @JavascriptInterface public void share(String text){runOnUiThread(()->outside(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,text),null)));}
    @JavascriptInterface public void print(){runOnUiThread(()->{try{((PrintManager)getSystemService(PRINT_SERVICE)).print("Zahi Health",w.createPrintDocumentAdapter("Zahi Health"),new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());}catch(RuntimeException e){Toast.makeText(MainActivity.this,"پرنٹ نہیں کھل سکا۔",Toast.LENGTH_LONG).show();}});}
    @JavascriptInterface public void openFile(String b64,String mime){String ext="application/pdf".equals(mime)?"pdf":"image/png".equals(mime)?"png":"image/jpeg".equals(mime)?"jpg":null;if(ext==null)return;File f=new File(Files.dir(MainActivity.this),UUID.randomUUID()+"."+ext);
      try(FileOutputStream o=new FileOutputStream(f)){o.write(android.util.Base64.decode(b64,android.util.Base64.DEFAULT));}catch(IOException|IllegalArgumentException e){return;}
      runOnUiThread(()->outside(new Intent(Intent.ACTION_VIEW).setDataAndType(Uri.parse("content://pk.zahi.health.files/"+f.getName()),mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)));}
  }

  class Client extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(!"zahi.local".equals(u.getHost()))return null;String p=String.valueOf(u.getPath());
      try{if(p.contains(".."))throw new IOException();InputStream in=getAssets().open("www"+p);return new WebResourceResponse(type(p),p.matches(".*\\.(html|js|css|svg)")?"utf-8":null,200,"OK",Collections.singletonMap("Cache-Control","no-cache"),in);}
      catch(IOException e){return new WebResourceResponse("text/plain","utf-8",404,"Not Found",new HashMap<>(),new ByteArrayInputStream(new byte[0]));}}
    String type(String p){String x=p.substring(p.lastIndexOf('.')+1);switch(x){case "html":return "text/html";case "js":return "text/javascript";case "css":return "text/css";case "svg":return "image/svg+xml";case "png":return "image/png";case "woff2":return "font/woff2";case "wasm":return "application/wasm";default:return "application/octet-stream";}}
    @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(ours(u))return false;String s=r.getUrl().getScheme();if("tel".equals(s))outside(new Intent(Intent.ACTION_DIAL,r.getUrl()));else if("https".equals(s)||"http".equals(s))outside(new Intent(Intent.ACTION_VIEW,r.getUrl()));return true;}
    @Override public void onPageStarted(WebView v,String u,Bitmap f){onLocal=u.startsWith(LOCAL+"/");}
    @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame()&&!LOCAL.equals(origin(r.getUrl().toString()))){prefs.edit().putString("mode","").apply();load(LOCAL+"/start.html?down");}}
    @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){recreate();return true;}
  }
  class Chrome extends WebChromeClient {
    @Override public boolean onConsoleMessage(ConsoleMessage m){if(m.messageLevel()==ConsoleMessage.MessageLevel.ERROR)Log.e("ZahiHealth",m.message()+" "+m.sourceId()+":"+m.lineNumber());return true;}
    @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){if(picker!=null)picker.onReceiveValue(null);picker=cb;Intent i=new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/pdf","image/jpeg","image/png"});try{startActivityForResult(i,1);}catch(ActivityNotFoundException e){picker=null;return false;}return true;}
    @Override public void onGeolocationPermissionsShowPrompt(String o,GeolocationPermissions.Callback cb){if(!ours(o)){cb.invoke(o,false,false);return;}if(checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED)cb.invoke(o,true,false);else{geo=cb;geoOrigin=o;requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION},2);}}
  }
  @Override protected void onActivityResult(int q,int r,Intent d){super.onActivityResult(q,r,d);if(q==1&&picker!=null){picker.onReceiveValue(r==RESULT_OK&&d!=null&&d.getData()!=null?new Uri[]{d.getData()}:null);picker=null;}}
  @Override public void onRequestPermissionsResult(int q,String[] p,int[] g){super.onRequestPermissionsResult(q,p,g);if(q==2&&geo!=null){geo.invoke(geoOrigin,checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)==PackageManager.PERMISSION_GRANTED,false);geo=null;}}
}
