package com.nicolah22.voley3d;

import android.view.View;
import com.getcapacitor.BridgeActivity;

// Pantalla completa (sin barra de estado ni botones) para jugar
public class MainActivity extends BridgeActivity {
  // al minimizar la app: silenciar y pausar el juego; al volver: reanudar el sonido
  @Override
  public void onPause() {
    super.onPause();
    try { getBridge().getWebView().evaluateJavascript("window.appPause&&appPause()", null); } catch (Exception e) {}
  }
  @Override
  public void onResume() {
    super.onResume();
    try { getBridge().getWebView().evaluateJavascript("window.appResume&&appResume()", null); } catch (Exception e) {}
  }

  @Override
  public void onWindowFocusChanged(boolean hasFocus) {
    super.onWindowFocusChanged(hasFocus);
    if (hasFocus) {
      getWindow().getDecorView().setSystemUiVisibility(
        View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }
  }
}
