"""
Views for maintenance ticket management.
"""
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from drf_spectacular.utils import extend_schema_view, extend_schema

from apps.organizations.mixins import OrganizationQuerySetMixin, OrganizationCreateMixin
from core.permissions import IsTenantUser
from .models import MaintenanceTicket
from .serializers import MaintenanceTicketSerializer, MaintenanceTicketCreateSerializer


@extend_schema_view(
    list=extend_schema(summary="List all maintenance tickets"),
    create=extend_schema(summary="Create a maintenance ticket"),
    retrieve=extend_schema(summary="Get maintenance ticket details"),
    update=extend_schema(summary="Update a maintenance ticket"),
    destroy=extend_schema(summary="Delete a maintenance ticket"),
)
class MaintenanceTicketViewSet(OrganizationQuerySetMixin, OrganizationCreateMixin, viewsets.ModelViewSet):
    """CRUD operations for maintenance tickets."""
    queryset = MaintenanceTicket.objects.select_related(
        'unit', 'unit__property', 'reported_by', 'assigned_to'
    ).all()
    permission_classes = [IsAuthenticated, IsTenantUser]
    filterset_fields = ['status', 'priority', 'category', 'unit', 'assigned_to']
    search_fields = ['title', 'description', 'unit__unit_number']
    ordering_fields = ['priority', 'status', 'created_at']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return MaintenanceTicketCreateSerializer
        return MaintenanceTicketSerializer

    def perform_create(self, serializer):
        organization = getattr(self.request, 'organization', None)
        serializer.save(
            organization=organization,
            reported_by=self.request.user,
        )

    def perform_update(self, serializer):
        instance = serializer.save()
        # Auto-set resolved_at when status changes to resolved
        if instance.status == 'resolved' and not instance.resolved_at:
            instance.resolved_at = timezone.now()
            instance.save()
