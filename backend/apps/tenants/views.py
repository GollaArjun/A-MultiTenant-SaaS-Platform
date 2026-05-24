"""
Views for tenant management.
"""
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema_view, extend_schema

from apps.organizations.mixins import OrganizationQuerySetMixin, OrganizationCreateMixin
from core.permissions import IsManagerOrReadOnly
from .models import TenantProfile
from .serializers import TenantProfileSerializer, TenantProfileCreateSerializer


@extend_schema_view(
    list=extend_schema(summary="List all tenant profiles"),
    create=extend_schema(summary="Create a tenant profile"),
    retrieve=extend_schema(summary="Get tenant profile details"),
    update=extend_schema(summary="Update a tenant profile"),
    destroy=extend_schema(summary="Delete a tenant profile"),
)
class TenantProfileViewSet(OrganizationQuerySetMixin, OrganizationCreateMixin, viewsets.ModelViewSet):
    """CRUD operations for tenant profiles."""
    queryset = TenantProfile.objects.select_related('user', 'unit', 'unit__property').all()
    permission_classes = [IsAuthenticated, IsManagerOrReadOnly]
    search_fields = ['user__first_name', 'user__last_name', 'user__email', 'unit__unit_number']
    ordering_fields = ['user__last_name', 'move_in_date', 'created_at']
    filterset_fields = ['is_active', 'unit__property']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return TenantProfileCreateSerializer
        return TenantProfileSerializer
