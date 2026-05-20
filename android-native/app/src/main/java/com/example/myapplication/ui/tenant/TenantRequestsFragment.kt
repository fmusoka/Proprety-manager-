package com.example.myapplication.ui.tenant

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ArrayAdapter
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.myapplication.data.KbsRepository
import com.example.myapplication.data.TenantRequest
import com.example.myapplication.databinding.FragmentTenantRequestsBinding
import com.example.myapplication.ui.common.SimpleListAdapter
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import kotlinx.coroutines.launch

class TenantRequestsFragment : Fragment() {

    private var _binding: FragmentTenantRequestsBinding? = null
    private val binding get() = _binding!!
    private val repository = KbsRepository()
    private val adapter = SimpleListAdapter { holder, position ->
        val req = adapter.items[position] as TenantRequest
        holder.title.text = req.subject
        holder.subtitle.text = "${req.category} — ${req.status}"
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?,
    ): View {
        _binding = FragmentTenantRequestsBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        binding.recycler.layoutManager = LinearLayoutManager(requireContext())
        binding.recycler.adapter = adapter
        binding.fabAdd.setOnClickListener { showNewRequestDialog() }
        load()
    }

    private fun load() {
        binding.progress.visibility = View.VISIBLE
        viewLifecycleOwner.lifecycleScope.launch {
            try {
                adapter.items = repository.listMyRequests()
                binding.textEmpty.visibility =
                    if (adapter.items.isEmpty()) View.VISIBLE else View.GONE
            } catch (e: Exception) {
                binding.textEmpty.text = e.message
                binding.textEmpty.visibility = View.VISIBLE
            } finally {
                binding.progress.visibility = View.GONE
            }
        }
    }

    private fun showNewRequestDialog() {
        val dialogView = layoutInflater.inflate(
            com.example.myapplication.R.layout.dialog_new_request,
            null,
            false,
        )
        val subject = dialogView.findViewById<com.google.android.material.textfield.TextInputEditText>(
            com.example.myapplication.R.id.input_subject,
        )
        val message = dialogView.findViewById<com.google.android.material.textfield.TextInputEditText>(
            com.example.myapplication.R.id.input_message,
        )
        val category = dialogView.findViewById<android.widget.Spinner>(
            com.example.myapplication.R.id.spinner_category,
        )
        val categories = listOf("plumbing", "electricity", "heating", "other")
        category.adapter = ArrayAdapter(
            requireContext(),
            android.R.layout.simple_spinner_dropdown_item,
            listOf("Plomberie", "Électricité", "Chauffage", "Autre"),
        )

        MaterialAlertDialogBuilder(requireContext())
            .setTitle("Nouvelle demande")
            .setView(dialogView)
            .setPositiveButton("Envoyer") { _, _ ->
                viewLifecycleOwner.lifecycleScope.launch {
                    try {
                        val tenant = repository.getMyTenant()
                            ?: throw IllegalStateException("Fiche locataire introuvable")
                        val cat = categories.getOrElse(category.selectedItemPosition) { "other" }
                        repository.createRequest(
                            tenantId = tenant.id,
                            subject = subject.text?.toString().orEmpty(),
                            message = message.text?.toString().orEmpty(),
                            category = cat,
                        )
                        load()
                    } catch (e: Exception) {
                        MaterialAlertDialogBuilder(requireContext())
                            .setMessage(e.message ?: "Erreur")
                            .show()
                    }
                }
            }
            .setNegativeButton("Annuler", null)
            .show()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
