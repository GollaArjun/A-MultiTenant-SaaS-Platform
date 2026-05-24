"""
Tenant profile model for property residents.
"""
from django.conf import settings
from django.db import models
from core.models import OrganizationOwnedModel


class TenantProfile(OrganizationOwnedModel):
    """
    Represents a tenant (resident) profile linked to a user account.
    Tracks unit assignment, emergency contacts, and move-in/out dates.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='tenant_profiles',
    )
    unit = models.ForeignKey(
        'properties.Unit',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tenant_profiles',
    )
    emergency_contact_name = models.CharField(max_length=255, blank=True, default='')
    emergency_contact_phone = models.CharField(max_length=20, blank=True, default='')
    emergency_contact_relation = models.CharField(max_length=100, blank=True, default='')
    move_in_date = models.DateField(blank=True, null=True)
    move_out_date = models.DateField(blank=True, null=True)
    notes = models.TextField(blank=True, default='')
    is_active = models.BooleanField(default=True)

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'tenant_profiles'

    def __str__(self):
        return f'{self.user.full_name} - {self.unit or "Unassigned"}'
