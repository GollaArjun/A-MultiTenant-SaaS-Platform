"""
Payment tracking model.
"""
import uuid
from django.db import models
from core.models import OrganizationOwnedModel


class Payment(OrganizationOwnedModel):
    """Tracks rent payments made by tenants."""

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('overdue', 'Overdue'),
        ('partial', 'Partial'),
        ('refunded', 'Refunded'),
    ]

    METHOD_CHOICES = [
        ('bank_transfer', 'Bank Transfer'),
        ('credit_card', 'Credit Card'),
        ('cash', 'Cash'),
        ('check', 'Check'),
        ('online', 'Online Payment'),
    ]

    lease = models.ForeignKey(
        'leases.Lease', on_delete=models.CASCADE, related_name='payments'
    )
    tenant = models.ForeignKey(
        'tenants.TenantProfile', on_delete=models.CASCADE, related_name='payments'
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    due_date = models.DateField()
    payment_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    method = models.CharField(max_length=20, choices=METHOD_CHOICES, blank=True, default='')
    transaction_id = models.CharField(max_length=255, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    late_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'payments'

    def __str__(self):
        return f'Payment: {self.tenant} - ${self.amount} ({self.status})'

    @property
    def total_amount(self):
        return self.amount + self.late_fee
