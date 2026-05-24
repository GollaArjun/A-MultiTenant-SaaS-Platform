"""
Custom permission classes for role-based access control.
"""
from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):
    """Allows access only to super admin users."""
    message = 'Super admin access required.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if not hasattr(request, 'organization') or not request.organization:
            return request.user.is_superuser
        membership = request.user.memberships.filter(
            organization=request.organization,
            is_active=True
        ).first()
        return membership and membership.role == 'super_admin'


class IsPropertyOwner(BasePermission):
    """Allows access to property owners and above."""
    message = 'Property owner access required.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        if not hasattr(request, 'organization') or not request.organization:
            return False
        membership = request.user.memberships.filter(
            organization=request.organization,
            is_active=True
        ).first()
        return membership and membership.role in ('super_admin', 'owner')


class IsPropertyManager(BasePermission):
    """Allows access to property managers and above."""
    message = 'Property manager access required.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        if not hasattr(request, 'organization') or not request.organization:
            return False
        membership = request.user.memberships.filter(
            organization=request.organization,
            is_active=True
        ).first()
        return membership and membership.role in ('super_admin', 'owner', 'manager')


class IsTenantUser(BasePermission):
    """Allows access to tenant users."""
    message = 'Tenant access required.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        if not hasattr(request, 'organization') or not request.organization:
            return False
        membership = request.user.memberships.filter(
            organization=request.organization,
            is_active=True
        ).first()
        return membership is not None


class IsOrganizationMember(BasePermission):
    """Ensures the user belongs to the current organization."""
    message = 'You are not a member of this organization.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        if not hasattr(request, 'organization') or not request.organization:
            return False
        return request.user.memberships.filter(
            organization=request.organization,
            is_active=True
        ).exists()


class IsManagerOrReadOnly(BasePermission):
    """
    Managers and above can perform any action.
    Tenants get read-only access.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        if not hasattr(request, 'organization') or not request.organization:
            return False
        membership = request.user.memberships.filter(
            organization=request.organization,
            is_active=True
        ).first()
        if not membership:
            return False
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True
        return membership.role in ('super_admin', 'owner', 'manager')
