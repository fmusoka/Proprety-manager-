package com.example.myapplication.ui.manager

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.myapplication.data.KbsRepository
import com.example.myapplication.data.TenantRequest
import com.example.myapplication.databinding.FragmentListBinding
import com.example.myapplication.ui.common.SimpleListAdapter
import kotlinx.coroutines.launch

class ManagerRequestsFragment : Fragment() {

    private var _binding: FragmentListBinding? = null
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
        _binding = FragmentListBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        binding.recycler.layoutManager = LinearLayoutManager(requireContext())
        binding.recycler.adapter = adapter
        binding.textHeader.text = "Demandes locataires"
        load()
    }

    private fun load() {
        binding.progress.visibility = View.VISIBLE
        viewLifecycleOwner.lifecycleScope.launch {
            try {
                adapter.items = repository.listAllRequests()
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

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
