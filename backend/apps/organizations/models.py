"""
Organization and membership models for multi-tenant isolation.
"""
import uuid
from django.conf import settings
from django.db import models
from core.models import TimeStampedModel


class Organization(TimeStampedModel):
    """
    Represents a tenant/workspace in the multi-tenant system.
    All resources are scoped to an organization.
    """
    name = models.CharField(max_length=255)
    slug = models.SlugField(unique=True, max_length=255)
    logo = models.ImageField(upload_to='org_logos/', blank=True, null=True)
    address = models.TextField(blank=True, default='')
    city = models.CharField(max_length=100, blank=True, default='')
    state = models.CharField(max_length=100, blank=True, default='')
    zip_code = models.CharField(max_length=20, blank=True, default='')
    phone = models.CharField(max_length=20, blank=True, default='')
    email = models.EmailField(blank=True, default='')
    website = models.URLField(blank=True, default='')
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'organizations'
        ordering = ['name']

    def __str__(self):
        return self.name


class OrganizationMembership(TimeStampedModel):
    """
    Defines a user's role within an organization.
    A user can belong to multiple organizations with different roles.
    """
    ROLE_CHOICES = [
        ('super_admin', 'Super Admin'),
        ('owner', 'Property Owner'),
        ('manager', 'Property Manager'),
        ('tenant', 'Tenant'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='memberships',
    )
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name='memberships',
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='tenant')
    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'organization_memberships'
        unique_together = ('user', 'organization')
        ordering = ['-joined_at']

    def __str__(self):
        return f'{self.user.email} - {self.organization.name} ({self.role})'
