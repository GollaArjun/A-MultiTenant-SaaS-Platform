"""
Property and Unit models.
"""
from django.db import models
from core.models import OrganizationOwnedModel


def property_image_path(instance, filename):
    return f'properties/{instance.organization_id}/{instance.id}/{filename}'


class Property(OrganizationOwnedModel):
    """Represents a property (building/complex) owned by an organization."""

    PROPERTY_TYPE_CHOICES = [
        ('residential', 'Residential'),
        ('commercial', 'Commercial'),
        ('mixed', 'Mixed Use'),
    ]

    name = models.CharField(max_length=255)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    zip_code = models.CharField(max_length=20)
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPE_CHOICES, default='residential')
    total_units = models.PositiveIntegerField(default=0)
    description = models.TextField(blank=True, default='')
    image = models.ImageField(upload_to=property_image_path, blank=True, null=True)
    year_built = models.PositiveIntegerField(blank=True, null=True)

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'properties'
        verbose_name_plural = 'Properties'

    def __str__(self):
        return f'{self.name} - {self.city}, {self.state}'

    @property
    def occupied_units(self):
        return self.units.filter(status='occupied').count()

    @property
    def vacant_units(self):
        return self.units.filter(status='vacant').count()

    @property
    def occupancy_rate(self):
        total = self.units.count()
        if total == 0:
            return 0
        return round((self.occupied_units / total) * 100, 1)


class Unit(OrganizationOwnedModel):
    """Represents a unit/apartment within a property."""

    STATUS_CHOICES = [
        ('vacant', 'Vacant'),
        ('occupied', 'Occupied'),
        ('maintenance', 'Under Maintenance'),
    ]

    property = models.ForeignKey(
        Property, on_delete=models.CASCADE, related_name='units'
    )
    unit_number = models.CharField(max_length=50)
    bedrooms = models.PositiveIntegerField(default=1)
    bathrooms = models.DecimalField(max_digits=3, decimal_places=1, default=1.0)
    square_feet = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    rent_amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='vacant')
    floor = models.PositiveIntegerField(default=1)
    description = models.TextField(blank=True, default='')

    class Meta(OrganizationOwnedModel.Meta):
        db_table = 'units'
        unique_together = ('property', 'unit_number')

    def __str__(self):
        return f'{self.property.name} - Unit {self.unit_number}'
