"""
Views for property and unit management.
"""
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from drf_spectacular.utils import extend_schema_view, extend_schema

from apps.organizations.mixins import OrganizationQuerySetMixin, OrganizationCreateMixin
from core.permissions import IsManagerOrReadOnly
from .models import Property, Unit
from .serializers import (
    PropertySerializer,
    PropertyDetailSerializer,
    UnitSerializer,
    UnitCreateSerializer,
)
from .filters import PropertyFilter, UnitFilter


@extend_schema_view(
    list=extend_schema(summary="List all properties"),
    create=extend_schema(summary="Create a new property"),
    retrieve=extend_schema(summary="Get property details"),
    update=extend_schema(summary="Update a property"),
    destroy=extend_schema(summary="Delete a property"),
)
class PropertyViewSet(OrganizationQuerySetMixin, OrganizationCreateMixin, viewsets.ModelViewSet):
    """
    CRUD operations for properties.
    Managers+ can create/edit. Tenants can view.
    """
    queryset = Property.objects.all()
    permission_classes = [IsAuthenticated, IsManagerOrReadOnly]
    filterset_class = PropertyFilter
    search_fields = ['name', 'address', 'city', 'state']
    ordering_fields = ['name', 'city', 'created_at', 'total_units']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PropertyDetailSerializer
        return PropertySerializer


@extend_schema_view(
    list=extend_schema(summary="List all units"),
    create=extend_schema(summary="Create a new unit"),
    retrieve=extend_schema(summary="Get unit details"),
    update=extend_schema(summary="Update a unit"),
    destroy=extend_schema(summary="Delete a unit"),
)
class UnitViewSet(OrganizationQuerySetMixin, OrganizationCreateMixin, viewsets.ModelViewSet):
    """
    CRUD operations for units.
    Managers+ can create/edit. Tenants can view.
    """
    queryset = Unit.objects.select_related('property').all()
    permission_classes = [IsAuthenticated, IsManagerOrReadOnly]
    filterset_class = UnitFilter
    search_fields = ['unit_number', 'property__name']
    ordering_fields = ['unit_number', 'rent_amount', 'status', 'floor']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return UnitCreateSerializer
        return UnitSerializer
