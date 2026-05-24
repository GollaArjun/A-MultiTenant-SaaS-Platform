"""
Middleware for resolving the current organization (tenant) context.
"""
from django.utils.deprecation import MiddlewareMixin
from .models import Organization


class OrganizationMiddleware(MiddlewareMixin):
    """
    Resolves the current organization from the X-Organization header.
    Sets request.organization for use in views and permissions.
    
    Skips organization resolution for auth endpoints and admin.
    """
    EXEMPT_PATHS = [
        '/api/auth/',
        '/api/docs/',
        '/api/schema/',
        '/api/redoc/',
        '/admin/',
    ]

    def process_request(self, request):
        request.organization = None

        # Skip for exempt paths
        for path in self.EXEMPT_PATHS:
            if request.path.startswith(path):
                return None

        # Try to get organization from header
        org_id = request.headers.get('X-Organization')
        if org_id:
            try:
                request.organization = Organization.objects.get(
                    id=org_id,
                    is_active=True,
                )
            except (Organization.DoesNotExist, ValueError):
                pass

        return None
