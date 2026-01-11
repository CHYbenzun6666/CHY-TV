package com.chytv.mobile;

import android.app.Application;
import com.getcapacitor.core.CapacitorConfig;
import com.getcapacitor.CoreConfig;
import com.getcapacitor.android.R;

public class MainApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        
        // Initialize Capacitor
        CapacitorConfig config = CapacitorConfig.Builder.create()
            .setAppId("com.chytv.mobile")
            .setAppName("CHY-TV")
            .setWebAssets(getWebDir())
            .build();
            
        CoreConfig.init(this, config);
    }
    
    private String getWebDir() {
        return "public";
    }
}
