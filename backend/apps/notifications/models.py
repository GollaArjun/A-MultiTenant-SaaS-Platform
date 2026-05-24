"""
Notification model for in-app notifications.
"""
from django.conf import settings
from django.db import models
from core.models import OrganizationOwnedModel


class Notification(OrganizationOwnedModel):
    """In-app notification for users within an organization."""

    TYPE_CHOICES = [
        ('info', 'Information'),
        ('warning', 'Warning'),
        ('success', 'Success'),
        ('payment', 'Payment'),
        ('maintenance', 'Maintenance'),
        ('lease', 'Lease'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='info')
    is_read = models.BooleanField(default=False)
    link = models.CharField(max_length=500, blank=True, default='')

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'notifications'

    def __str__(self):
        return f'{self.title} - {self.user.email}'
