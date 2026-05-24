"""
Mixins for automatic organization-scoped queries and creation.
"""
from rest_framework.exceptions import PermissionDenied


class OrganizationQuerySetMixin:
    """
    Mixin that automatically filters querysets by the current organization.
    Use this in all ViewSets for organization-owned models.
    """

    def get_queryset(self):
        queryset = super().get_queryset()
        organization = getattr(self.request, 'organization', None)

        if not organization:
            # If no organization context, return empty queryset
            return queryset.none()

        return queryset.filter(organization=organization)


class OrganizationCreateMixin:
    """
    Mixin that automatically sets the organization on object creation.
    """

    def perform_create(self, serializer):
        organization = getattr(self.request, 'organization', None)
        if not organization:
            raise PermissionDenied('Organization context is required.')
        serializer.save(organization=organization)
