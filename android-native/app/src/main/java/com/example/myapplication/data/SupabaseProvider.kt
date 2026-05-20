package com.example.myapplication.data

import com.example.myapplication.SupabaseConfig
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.postgrest.Postgrest

object SupabaseProvider {
    lateinit var client: io.github.jan.supabase.SupabaseClient
        private set

    fun init() {
        client = createSupabaseClient(
            supabaseUrl = SupabaseConfig.URL,
            supabaseKey = SupabaseConfig.ANON_KEY,
        ) {
            install(Auth)
            install(Postgrest)
        }
    }
}
