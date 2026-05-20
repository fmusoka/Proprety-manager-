package com.example.myapplication.ui.shell

import android.os.Bundle
import android.view.LayoutInflater
import android.view.Menu
import android.view.MenuInflater
import android.view.MenuItem
import android.view.View
import android.view.ViewGroup
import androidx.core.view.MenuProvider
import androidx.fragment.app.Fragment
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import com.example.myapplication.MainActivity
import com.example.myapplication.R
import com.example.myapplication.data.KbsRepository
import com.example.myapplication.databinding.FragmentMainShellBinding
import com.example.myapplication.ui.manager.ManagerPaymentsFragment
import com.example.myapplication.ui.manager.ManagerRequestsFragment
import com.example.myapplication.ui.manager.ManagerTenantsFragment
import com.example.myapplication.ui.tenant.TenantHousingFragment
import com.example.myapplication.ui.tenant.TenantPaymentsFragment
import com.example.myapplication.ui.tenant.TenantRequestsFragment
import kotlinx.coroutines.launch

class MainShellFragment : Fragment() {

    private var _binding: FragmentMainShellBinding? = null
    private val binding get() = _binding!!
    private val repository = KbsRepository()
    private var isTenant = false

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?,
    ): View {
        _binding = FragmentMainShellBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        requireActivity().addMenuProvider(menuProvider, viewLifecycleOwner, Lifecycle.State.RESUMED)

        viewLifecycleOwner.lifecycleScope.launch {
            isTenant = repository.isTenantRole()
            setupBottomNav()
            if (savedInstanceState == null) {
                showFirstTab()
            }
        }
    }

    private val menuProvider = object : MenuProvider {
        override fun onCreateMenu(menu: Menu, menuInflater: MenuInflater) {
            menuInflater.inflate(R.menu.menu_shell, menu)
        }

        override fun onMenuItemSelected(item: MenuItem): Boolean {
            if (item.itemId == R.id.action_logout) {
                viewLifecycleOwner.lifecycleScope.launch {
                    repository.signOut()
                    (activity as? MainActivity)?.openLogin()
                }
                return true
            }
            return false
        }
    }

    private fun setupBottomNav() {
        val menu = binding.bottomNav.menu
        menu.clear()
        if (isTenant) {
            binding.bottomNav.inflateMenu(R.menu.bottom_nav_tenant)
            binding.textRole.text = "Espace locataire"
        } else {
            binding.bottomNav.inflateMenu(R.menu.bottom_nav_manager)
            binding.textRole.text = "Espace gestionnaire"
        }

        binding.bottomNav.setOnItemSelectedListener { item ->
            val fragment: Fragment = when (item.itemId) {
                R.id.nav_tenant_housing -> TenantHousingFragment()
                R.id.nav_tenant_payments -> TenantPaymentsFragment()
                R.id.nav_tenant_requests -> TenantRequestsFragment()
                R.id.nav_manager_tenants -> ManagerTenantsFragment()
                R.id.nav_manager_payments -> ManagerPaymentsFragment()
                R.id.nav_manager_requests -> ManagerRequestsFragment()
                else -> return@setOnItemSelectedListener false
            }
            childFragmentManager.beginTransaction()
                .replace(R.id.shell_content, fragment)
                .commit()
            true
        }
    }

    private fun showFirstTab() {
        val firstId = if (isTenant) R.id.nav_tenant_housing else R.id.nav_manager_tenants
        binding.bottomNav.selectedItemId = firstId
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
