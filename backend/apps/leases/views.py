"""
Views for lease management.
"""
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema_view, extend_schema

from apps.organizations.mixins import OrganizationQuerySetMixin, OrganizationCreateMixin
from core.permissions import IsManagerOrReadOnly
from .models import Lease
from .serializers import LeaseSerializer, LeaseCreateSerializer


@extend_schema_view(
    list=extend_schema(summary="List all leases"),
    create=extend_schema(summary="Create a new lease"),
    retrieve=extend_schema(summary="Get lease details"),
    update=extend_schema(summary="Update a lease"),
    destroy=extend_schema(summary="Delete a lease"),
)
class LeaseViewSet(OrganizationQuerySetMixin, OrganizationCreateMixin, viewsets.ModelViewSet):
    """CRUD operations for leases."""
    queryset = Lease.objects.select_related(
        'unit', 'unit__property', 'tenant', 'tenant__user'
    ).all()
    permission_classes = [IsAuthenticated, IsManagerOrReadOnly]
    filterset_fields = ['status', 'unit', 'tenant', 'unit__property']
    search_fields = ['tenant__user__first_name', 'tenant__user__last_name', 'unit__unit_number']
    ordering_fields = ['start_date', 'end_date', 'monthly_rent', 'status']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return LeaseCreateSerializer
        return LeaseSerializer
