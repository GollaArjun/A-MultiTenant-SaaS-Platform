"""
Serializers for payment management.
"""
from rest_framework import serializers
from apps.tenants.serializers import TenantProfileSerializer
from apps.leases.serializers import LeaseSerializer
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer for payment details."""
    lease_details = LeaseSerializer(source='lease', read_only=True)
    tenant_details = TenantProfileSerializer(source='tenant', read_only=True)
    total_amount = serializers.ReadOnlyField()

    class Meta:
        model = Payment
        fields = (
            'id', 'lease', 'lease_details', 'tenant', 'tenant_details',
            'amount', 'due_date', 'payment_date', 'status', 'method',
            'transaction_id', 'notes', 'late_fee', 'total_amount',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


class PaymentCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating payments."""

    class Meta:
        model = Payment
        fields = (
            'lease', 'tenant', 'amount', 'due_date', 'payment_date',
            'status', 'method', 'transaction_id', 'notes', 'late_fee',
        )


class PaymentSummarySerializer(serializers.Serializer):
    """Serializer for payment summary/analytics."""
    total_collected = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_pending = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_overdue = serializers.DecimalField(max_digits=12, decimal_places=2)
    payment_count = serializers.IntegerField()
