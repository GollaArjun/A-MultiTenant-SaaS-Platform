"""
Serializers for tenant management.
"""
from rest_framework import serializers
from apps.accounts.serializers import UserSerializer
from apps.properties.serializers import UnitSerializer
from .models import TenantProfile


class TenantProfileSerializer(serializers.ModelSerializer):
    """Serializer for tenant profile details."""
    user = UserSerializer(read_only=True)
    unit = UnitSerializer(read_only=True)

    class Meta:
        model = TenantProfile
        fields = (
            'id', 'user', 'unit', 'emergency_contact_name',
            'emergency_contact_phone', 'emergency_contact_relation',
            'move_in_date', 'move_out_date', 'notes', 'is_active',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


class TenantProfileCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating tenant profiles."""

    class Meta:
        model = TenantProfile
        fields = (
            'user', 'unit', 'emergency_contact_name',
            'emergency_contact_phone', 'emergency_contact_relation',
            'move_in_date', 'move_out_date', 'notes', 'is_active',
        )
