package com.example.myapplication.ui.login

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.example.myapplication.MainActivity
import com.example.myapplication.data.KbsRepository
import com.example.myapplication.databinding.FragmentLoginBinding
import kotlinx.coroutines.launch

class LoginFragment : Fragment() {

    private var _binding: FragmentLoginBinding? = null
    private val binding get() = _binding!!
    private val repository = KbsRepository()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?,
    ): View {
        _binding = FragmentLoginBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        binding.btnLogin.setOnClickListener { signIn() }
    }

    private fun signIn() {
        val email = binding.inputEmail.text?.toString().orEmpty()
        val password = binding.inputPassword.text?.toString().orEmpty()
        if (email.isBlank() || password.isBlank()) {
            binding.textError.text = "Email et mot de passe requis."
            binding.textError.visibility = View.VISIBLE
            return
        }

        binding.btnLogin.isEnabled = false
        binding.textError.visibility = View.GONE

        viewLifecycleOwner.lifecycleScope.launch {
            try {
                repository.signIn(email, password)
                (activity as? MainActivity)?.openMainShell()
            } catch (e: Exception) {
                binding.textError.text = e.message ?: "Connexion impossible"
                binding.textError.visibility = View.VISIBLE
            } finally {
                binding.btnLogin.isEnabled = true
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
