package com.example.myapplication.data

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class Profile(
    val id: String,
    val email: String,
    @SerialName("first_name") val firstName: String? = null,
    @SerialName("last_name") val lastName: String? = null,
    val role: String = "manager",
)

@Serializable
data class Tenant(
    val id: String,
    @SerialName("profile_id") val profileId: String? = null,
    @SerialName("first_name") val firstName: String,
    @SerialName("last_name") val lastName: String,
    val email: String,
    val phone: String? = null,
    @SerialName("unit_address") val unitAddress: String? = null,
    @SerialName("monthly_rent") val monthlyRent: Double = 0.0,
    val charges: Double = 0.0,
    @SerialName("payment_day") val paymentDay: Int = 5,
    val status: String = "active",
)

@Serializable
data class Payment(
    val id: String,
    @SerialName("tenant_id") val tenantId: String,
    @SerialName("amount_expected") val amountExpected: Double,
    @SerialName("amount_paid") val amountPaid: Double = 0.0,
    @SerialName("due_date") val dueDate: String,
    @SerialName("paid_date") val paidDate: String? = null,
    val status: String = "pending",
    val notes: String? = null,
    val tenants: TenantRef? = null,
)

@Serializable
data class TenantRef(
    @SerialName("first_name") val firstName: String? = null,
    @SerialName("last_name") val lastName: String? = null,
)

@Serializable
data class TenantRequest(
    val id: String,
    @SerialName("tenant_id") val tenantId: String,
    val subject: String,
    val message: String,
    val category: String = "other",
    val status: String = "open",
    @SerialName("staff_reply") val staffReply: String? = null,
    @SerialName("created_at") val createdAt: String? = null,
)

@Serializable
data class NewTenantRequest(
    @SerialName("tenant_id") val tenantId: String,
    val subject: String,
    val message: String,
    val category: String = "other",
)
