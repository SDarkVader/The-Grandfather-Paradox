package works.meridian.paradox;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import java.nio.file.*;
import java.security.MessageDigest;
import org.json.JSONObject;

public class Game extends Activity {
    static final String HOME="https://appassets.androidplatform.net/";
    static final String SITE="https://raw.githubusercontent.com/SDarkVader/The-Grandfather-Paradox/test/trilogy/";
    WebView view;
    volatile boolean checking;
    long lastCheck;
    File cached;

    public void onCreate(Bundle state){
        super.onCreate(state);
        // A prior Pages download must never mask the new APK's built-in game.
        cached=new File(getFilesDir(),"trilogy-0110.html");
        setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);
        getWindow().setFlags(1024,1024);
        immersive();
        open();
    }
    void open(){
        view=new WebView(this);
        view.setKeepScreenOn(true);
        setContentView(view);
        WebSettings settings=view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        view.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                String url=r.getUrl().toString();
                if(url.equals(HOME+"check"))check(true);
                if(url.equals(HOME+"exit")&&r.isForMainFrame())confirmExit();
                return r.isForMainFrame()&&!url.equals(HOME);
            }
            public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                if(!HOME.equals(r.getUrl().toString()))return null;
                try{
                    InputStream page=cached.exists()?new FileInputStream(cached):getAssets().open("index.html");
                    return new WebResourceResponse("text/html","UTF-8",page);
                }catch(IOException e){return null;}
            }
            public void onPageFinished(WebView v,String url){
                if(HOME.equals(url))check(false);
            }
            public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){
                setContentView(new android.view.View(Game.this));
                v.destroy();
                view=null;
                if(d.didCrash())finish();
                else open();
                return true;
            }
        });
        view.loadUrl(HOME);
    }
    void immersive(){
        if(android.os.Build.VERSION.SDK_INT>=30){
            android.view.WindowInsetsController bars=getWindow().getInsetsController();
            if(bars!=null){
                bars.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(android.view.WindowInsets.Type.systemBars());
            }
        }else getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    android.app.AlertDialog exit;
    void confirmExit(){
        if(view==null||isFinishing()||exit!=null&&exit.isShowing())return;
        view.evaluateJavascript("window.pauseForExit?.()",null);
        exit=new android.app.AlertDialog.Builder(this)
            .setTitle("Leave Meridian Works?")
            .setMessage("Save this journey on this device and close the game?")
            .setNegativeButton("Stay",null)
            .setPositiveButton("Save and exit",(dialog,which)->{
                if(view!=null)view.evaluateJavascript("window.saveForExit?.()",ok->{
                    if("true".equals(ok))finishAndRemoveTask();
                    else message("Save failed. The game is still open.");
                });
            }).show();
    }
    public void onBackPressed(){confirmExit();}
    public void onWindowFocusChanged(boolean focused){
        super.onWindowFocusChanged(focused);
        if(focused)immersive();
    }
    protected void onPause(){if(view!=null){view.evaluateJavascript("window.saveForExit?.()",null);view.onPause();}super.onPause();}
    protected void onResume(){
        super.onResume();
        immersive();
        if(view!=null){
            view.onResume();
            if(lastCheck!=0)check(false);
        }
    }
    protected void onDestroy(){
        if(view!=null){view.destroy();view=null;}
        super.onDestroy();
    }
    byte[] fetch(String path,int limit)throws Exception{
        HttpURLConnection c=(HttpURLConnection)new URL(SITE+path).openConnection();
        c.setConnectTimeout(6000);
        c.setReadTimeout(12000);
        c.setUseCaches(false);
        c.setInstanceFollowRedirects(false);
        try{
            if(c.getResponseCode()!=200)throw new IOException();
            try(InputStream in=c.getInputStream()){
                ByteArrayOutputStream out=new ByteArrayOutputStream();
                byte[] buf=new byte[16384];
                int n;
                while((n=in.read(buf))!=-1){
                    if(out.size()+n>limit)throw new IOException();
                    out.write(buf,0,n);
                }
                return out.toByteArray();
            }
        }finally{c.disconnect();}
    }
    void check(final boolean manual){
        if(checking||view==null||(!manual&&System.currentTimeMillis()-lastCheck<60000))return;
        checking=true;
        lastCheck=System.currentTimeMillis();
        view.evaluateJavascript("document.documentElement.dataset.release", current->{
            new Thread(()->{
                try{
                    JSONObject meta=new JSONObject(new String(fetch("game-update.json?t="+lastCheck,4096),"UTF-8"));
                    String build=meta.getString("build");
                    if(!build.matches("[a-f0-9]{12}"))throw new IOException();
                    if(current.equals("\""+build+"\"")){
                        if(manual)message("Game is up to date");
                        return;
                    }
                    byte[] data=fetch("index.html?build="+build,64000000);
                    StringBuilder hash=new StringBuilder();
                    for(byte b:MessageDigest.getInstance("SHA-256").digest(data))hash.append(String.format("%02x",b&255));
                    if(!hash.toString().equals(meta.getString("sha256"))||
                       !new String(data,"UTF-8").contains("data-release=\""+build+"\""))throw new IOException();
                    Path temp=Files.createTempFile(getFilesDir().toPath(),"update",".tmp");
                    try{
                        Files.write(temp,data);
                        Files.move(temp,cached.toPath(),StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);
                    }finally{Files.deleteIfExists(temp);}
                    runOnUiThread(()->{if(view!=null)view.evaluateJavascript("window.gameUpdateReady?.()",null);});
                }catch(Exception e){if(manual)message("Update unavailable. Keeping the installed game.");}
                finally{checking=false;}
            }).start();
        });
    }
    void message(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_SHORT).show());}
}
