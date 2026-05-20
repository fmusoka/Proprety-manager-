package com.example.myapplication

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.lifecycleScope
import com.example.myapplication.data.KbsRepository
import com.example.myapplication.databinding.ActivityMainBinding
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private val repository = KbsRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        ViewCompat.setOnApplyWindowInsetsListener(binding.main) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        setSupportActionBar(binding.toolbar)
        binding.fab.hide()

        if (savedInstanceState == null) {
            routeAfterAuth()
        }
    }

    fun routeAfterAuth() {
        lifecycleScope.launch {
            val loggedIn = repository.currentUserId() != null
            val fragment = if (loggedIn) {
                com.example.myapplication.ui.shell.MainShellFragment()
            } else {
                com.example.myapplication.ui.login.LoginFragment()
            }
            supportFragmentManager.beginTransaction()
                .replace(R.id.nav_host_fragment_content_main, fragment)
                .commit()
        }
    }

    fun openLogin() {
        supportFragmentManager.beginTransaction()
            .replace(R.id.nav_host_fragment_content_main, com.example.myapplication.ui.login.LoginFragment())
            .commit()
    }

    fun openMainShell() {
        supportFragmentManager.beginTransaction()
            .replace(R.id.nav_host_fragment_content_main, com.example.myapplication.ui.shell.MainShellFragment())
            .commit()
    }
}
