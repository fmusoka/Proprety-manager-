package com.example.myapplication.ui.tenant

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.example.myapplication.data.KbsRepository
import com.example.myapplication.databinding.FragmentTenantHousingBinding
import kotlinx.coroutines.launch

class TenantHousingFragment : Fragment() {

    private var _binding: FragmentTenantHousingBinding? = null
    private val binding get() = _binding!!
    private val repository = KbsRepository()

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?,
    ): View {
        _binding = FragmentTenantHousingBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        load()
    }

    private fun load() {
        binding.progress.visibility = View.VISIBLE
        binding.contentCard.visibility = View.GONE
        viewLifecycleOwner.lifecycleScope.launch {
            try {
                val tenant = repository.getMyTenant()
                if (tenant == null) {
                    binding.textBody.text =
                        "Aucune fiche locataire liée à votre compte.\n" +
                            "Vérifiez que votre email correspond à un locataire dans Supabase."
                } else {
                    binding.textTitle.text = "${tenant.firstName} ${tenant.lastName}"
                    binding.textBody.text = buildString {
                        append("Adresse : ${tenant.unitAddress ?: "—"}\n")
                        append("Loyer : ${tenant.monthlyRent} € / mois\n")
                        append("Charges : ${tenant.charges} €\n")
                        append("Jour de paiement : le ${tenant.paymentDay} du mois\n")
                        append("Statut : ${tenant.status}")
                    }
                    binding.contentCard.visibility = View.VISIBLE
                }
            } catch (e: Exception) {
                binding.textBody.text = e.message ?: "Erreur de chargement"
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
