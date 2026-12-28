package io.github.firstutm.slovko;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;
import org.json.JSONObject;

public class MainActivity extends Activity {
    static final String HOST="appassets.androidplatform.net";
    WebView view;
    TextToSpeech tts;
    boolean ready;
    int phrase;
    PermissionRequest pending;
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        view=new WebView(this);
        view.setBackgroundColor(Color.rgb(245,248,254));
        getWindow().setStatusBarColor(Color.rgb(39,99,234));
        if(android.os.Build.VERSION.SDK_INT>=35){
            getWindow().getDecorView().setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets a=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout()|android.view.WindowInsets.Type.ime());
                v.setPadding(a.left,a.top,a.right,a.bottom);return insets;
            });
        }
        setContentView(view);
        WebSettings settings=view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        tts=new TextToSpeech(this,status->ready=status==TextToSpeech.SUCCESS);
        view.addJavascriptInterface(new Speech(),"SlovkoAndroid");
        view.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                Uri uri=req.getUrl();
                String file=uri.getLastPathSegment();
                if(HOST.equals(uri.getHost())&&file!=null&&file.matches("[A-Za-z0-9]+[.](html|js|css|png|txt)")){
                    String mime=file.endsWith(".js")?"application/javascript":file.endsWith(".css")?"text/css":file.endsWith(".png")?"image/png":file.endsWith(".txt")?"text/plain":"text/html";
                    try{return new WebResourceResponse(mime,"UTF-8",getAssets().open(file));}catch(IOException ignored){}
                }
                if(uri.toString().startsWith("https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/version.json?"))return null;
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
                Uri uri=req.getUrl();
                if(req.isForMainFrame()&&"https".equals(uri.getScheme())&&req.hasGesture()){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}catch(ActivityNotFoundException e){message("Нет приложения для открытия ссылки");}
                }
                return true;
            }
        });
        view.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r){
                if(!HOST.equals(r.getOrigin().getHost())||!Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)||pending!=null){r.deny();return;}
                if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else{pending=r;requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},10);}
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r){if(pending==r)pending=null;}
        });
        view.loadUrl("https://"+HOST+"/index.html");
    }
    @Override public void onRequestPermissionsResult(int code,String[] perms,int[] results){
        super.onRequestPermissionsResult(code,perms,results);
        if(code==10&&pending!=null){
            if(results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED)pending.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else pending.deny();
            pending=null;
        }
    }
    void message(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
    public final class Speech {
        @JavascriptInterface public void speak(String word,String lang){runOnUiThread(()->{
            if(!ready||tts.setLanguage(Locale.forLanguageTag(lang))<0){message("Для озвучки слов установи голос "+lang);return;}
            tts.speak(word,TextToSpeech.QUEUE_FLUSH,null,"lex");
        });}
        @JavascriptInterface public void listen(int id,String lang){runOnUiThread(()->{
            phrase=id;
            Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE,lang);
            try{startActivityForResult(i,11);}catch(ActivityNotFoundException e){message("Распознавание речи недоступно");}
        });}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=11)return;
        List<String> words=result==RESULT_OK&&data!=null?data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS):null;
        String t=words!=null&&!words.isEmpty()?words.get(0):"";
        view.evaluateJavascript("transcript("+phrase+","+JSONObject.quote(t)+")",null);
    }
    @Override public void onBackPressed(){view.evaluateJavascript("document.body.classList.contains('setup') ? (s.user?(theme(s.user.theme),go(0),true):false) : (document.querySelector('.hero')?false:(go(0),true))",v->{if("false".equals(v))moveTaskToBack(true);});}
    @Override protected void onPause(){view.evaluateJavascript("silence()",null);view.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();view.onResume();}
    @Override protected void onDestroy(){tts.shutdown();view.destroy();super.onDestroy();}
}
