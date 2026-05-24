"""
Document/file upload model.
"""
from django.conf import settings
from django.db import models
from core.models import OrganizationOwnedModel


def document_upload_path(instance, filename):
    return f'documents/{instance.organization_id}/{filename}'


class Document(OrganizationOwnedModel):
    """Represents an uploaded document/file within an organization."""

    DOC_TYPE_CHOICES = [
        ('lease', 'Lease Agreement'),
        ('id', 'ID Document'),
        ('insurance', 'Insurance'),
        ('inspection', 'Inspection Report'),
        ('receipt', 'Receipt'),
        ('other', 'Other'),
    ]

    title = models.CharField(max_length=255)
    file = models.FileField(upload_to=document_upload_path)
    doc_type = models.CharField(max_length=20, choices=DOC_TYPE_CHOICES, default='other')
    description = models.TextField(blank=True, default='')
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='uploaded_documents',
    )
    related_property = models.ForeignKey(
        'properties.Property',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='documents',
    )
    related_unit = models.ForeignKey(
        'properties.Unit',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='documents',
    )
    file_size = models.PositiveIntegerField(default=0)

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'documents'

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if self.file:
            self.file_size = self.file.size
        super().save(*args, **kwargs)
