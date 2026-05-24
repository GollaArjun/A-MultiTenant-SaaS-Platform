"""
Maintenance ticket model.
"""
from django.conf import settings
from django.db import models
from core.models import OrganizationOwnedModel


def ticket_image_path(instance, filename):
    return f'maintenance/{instance.organization_id}/{instance.id}/{filename}'


class MaintenanceTicket(OrganizationOwnedModel):
    """Represents a maintenance request/ticket for a unit."""

    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]

    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
        ('closed', 'Closed'),
    ]

    CATEGORY_CHOICES = [
        ('plumbing', 'Plumbing'),
        ('electrical', 'Electrical'),
        ('hvac', 'HVAC'),
        ('appliance', 'Appliance'),
        ('structural', 'Structural'),
        ('pest_control', 'Pest Control'),
        ('cleaning', 'Cleaning'),
        ('other', 'Other'),
    ]

    title = models.CharField(max_length=255)
    description = models.TextField()
    unit = models.ForeignKey(
        'properties.Unit', on_delete=models.CASCADE, related_name='maintenance_tickets'
    )
    reported_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='reported_tickets',
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='assigned_tickets',
    )
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    image = models.ImageField(upload_to=ticket_image_path, blank=True, null=True)
    resolved_at = models.DateTimeField(blank=True, null=True)
    resolution_notes = models.TextField(blank=True, default='')

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'maintenance_tickets'

    def __str__(self):
        return f'{self.title} - {self.unit} ({self.status})'
