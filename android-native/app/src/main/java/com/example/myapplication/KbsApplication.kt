package com.example.myapplication

import android.app.Application
import com.example.myapplication.data.SupabaseProvider

class KbsApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        SupabaseProvider.init()
    }
}
