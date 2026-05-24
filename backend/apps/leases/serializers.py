"""
Serializers for lease management.
"""
from rest_framework import serializers
from apps.tenants.serializers import TenantProfileSerializer
from apps.properties.serializers import UnitSerializer
from .models import Lease


class LeaseSerializer(serializers.ModelSerializer):
    """Serializer for lease details."""
    unit_details = UnitSerializer(source='unit', read_only=True)
    tenant_details = TenantProfileSerializer(source='tenant', read_only=True)
    is_expired = serializers.ReadOnlyField()

    class Meta:
        model = Lease
        fields = (
            'id', 'unit', 'unit_details', 'tenant', 'tenant_details',
            'start_date', 'end_date', 'monthly_rent', 'security_deposit',
            'status', 'terms', 'is_auto_renew', 'is_expired',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


class LeaseCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating leases."""

    class Meta:
        model = Lease
        fields = (
            'unit', 'tenant', 'start_date', 'end_date',
            'monthly_rent', 'security_deposit', 'status',
            'terms', 'is_auto_renew',
        )

    def validate(self, attrs):
        if attrs.get('start_date') and attrs.get('end_date'):
            if attrs['start_date'] >= attrs['end_date']:
                raise serializers.ValidationError(
                    {'end_date': 'End date must be after start date.'}
                )
        return attrs
