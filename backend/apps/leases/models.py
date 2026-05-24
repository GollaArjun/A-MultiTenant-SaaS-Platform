"""
Lease agreement model.
"""
from django.db import models
from core.models import OrganizationOwnedModel


class Lease(OrganizationOwnedModel):
    """Represents a lease agreement between a tenant and a unit."""

    STATUS_CHOICES = [
        ('active', 'Active'),
        ('expired', 'Expired'),
        ('terminated', 'Terminated'),
        ('pending', 'Pending'),
    ]

    unit = models.ForeignKey(
        'properties.Unit', on_delete=models.CASCADE, related_name='leases'
    )
    tenant = models.ForeignKey(
        'tenants.TenantProfile', on_delete=models.CASCADE, related_name='leases'
    )
    start_date = models.DateField()
    end_date = models.DateField()
    monthly_rent = models.DecimalField(max_digits=10, decimal_places=2)
    security_deposit = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    terms = models.TextField(blank=True, default='')
    is_auto_renew = models.BooleanField(default=False)

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'leases'

    def __str__(self):
        return f'Lease: {self.tenant} - {self.unit} ({self.status})'

    @property
    def is_expired(self):
        from django.utils import timezone
        return self.end_date < timezone.now().date()
