"""
Serializers for maintenance tickets.
"""
from rest_framework import serializers
from apps.accounts.serializers import UserSerializer
from apps.properties.serializers import UnitSerializer
from .models import MaintenanceTicket


class MaintenanceTicketSerializer(serializers.ModelSerializer):
    """Serializer for maintenance ticket details."""
    unit_details = UnitSerializer(source='unit', read_only=True)
    reported_by_details = UserSerializer(source='reported_by', read_only=True)
    assigned_to_details = UserSerializer(source='assigned_to', read_only=True)

    class Meta:
        model = MaintenanceTicket
        fields = (
            'id', 'title', 'description', 'unit', 'unit_details',
            'reported_by', 'reported_by_details', 'assigned_to',
            'assigned_to_details', 'priority', 'status', 'category',
            'image', 'resolved_at', 'resolution_notes',
            'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'reported_by', 'created_at', 'updated_at')


class MaintenanceTicketCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating maintenance tickets."""

    class Meta:
        model = MaintenanceTicket
        fields = (
            'title', 'description', 'unit', 'assigned_to',
            'priority', 'status', 'category', 'image',
            'resolution_notes',
        )
