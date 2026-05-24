"""
Core abstract models for the Property Management SaaS.
"""
import uuid
from django.db import models


class TimeStampedModel(models.Model):
    """
    Abstract base model with UUID primary key and timestamp fields.
    All models in the project should inherit from this.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True
        ordering = ['-created_at']


class OrganizationOwnedModel(TimeStampedModel):
    """
    Abstract base model for models that belong to an organization.
    Provides automatic tenant isolation via the organization FK.
    """
    organization = models.ForeignKey(
        'organizations.Organization',
        on_delete=models.CASCADE,
        related_name='%(class)s_set',
        db_index=True,
    )

    class Meta(TimeStampedModel.Meta):
        abstract = True
