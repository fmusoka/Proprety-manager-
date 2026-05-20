package com.example.myapplication.data

import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.query.Order

class KbsRepository {
    private val client get() = SupabaseProvider.client
    private val auth get() = client.auth

    fun currentUserId(): String? = auth.currentUserOrNull()?.id

    suspend fun signIn(email: String, password: String) {
        auth.signInWith(Email) {
            this.email = email.trim()
            this.password = password
        }
    }

    suspend fun signOut() {
        auth.signOut()
    }

    suspend fun getMyProfile(): Profile? {
        val uid = currentUserId() ?: return null
        return client.from("profiles").select {
            filter { eq("id", uid) }
        }.decodeSingleOrNull<Profile>()
    }

    suspend fun isTenantRole(): Boolean {
        return getMyProfile()?.role == "tenant"
    }

    suspend fun getMyTenant(): Tenant? {
        val uid = currentUserId() ?: return null
        return client.from("tenants").select {
            filter { eq("profile_id", uid) }
        }.decodeSingleOrNull<Tenant>()
    }

    suspend fun listTenants(): List<Tenant> {
        return client.from("tenants").select {
            order("last_name", Order.ASCENDING)
        }.decodeList<Tenant>()
    }

    suspend fun listPayments(): List<Payment> {
        return client.from("payments").select {
            order("due_date", Order.DESCENDING)
        }.decodeList<Payment>()
    }

    suspend fun listMyPayments(): List<Payment> {
        return client.from("payments").select {
            order("due_date", Order.DESCENDING)
        }.decodeList<Payment>()
    }

    suspend fun listAllRequests(): List<TenantRequest> {
        return client.from("tenant_requests").select {
            order("created_at", Order.DESCENDING)
        }.decodeList<TenantRequest>()
    }

    suspend fun listMyRequests(): List<TenantRequest> {
        return client.from("tenant_requests").select {
            order("created_at", Order.DESCENDING)
        }.decodeList<TenantRequest>()
    }

    suspend fun createRequest(tenantId: String, subject: String, message: String, category: String) {
        client.from("tenant_requests").insert(
            NewTenantRequest(
                tenantId = tenantId,
                subject = subject,
                message = message,
                category = category,
            ),
        )
    }
}
