"""
Filters for properties and units.
"""
import django_filters
from .models import Property, Unit


class PropertyFilter(django_filters.FilterSet):
    """Filter set for properties."""
    city = django_filters.CharFilter(lookup_expr='icontains')
    state = django_filters.CharFilter(lookup_expr='icontains')
    property_type = django_filters.ChoiceFilter(choices=Property.PROPERTY_TYPE_CHOICES)
    min_units = django_filters.NumberFilter(field_name='total_units', lookup_expr='gte')
    max_units = django_filters.NumberFilter(field_name='total_units', lookup_expr='lte')

    class Meta:
        model = Property
        fields = ['city', 'state', 'property_type']


class UnitFilter(django_filters.FilterSet):
    """Filter set for units."""
    property = django_filters.UUIDFilter(field_name='property_id')
    status = django_filters.ChoiceFilter(choices=Unit.STATUS_CHOICES)
    min_bedrooms = django_filters.NumberFilter(field_name='bedrooms', lookup_expr='gte')
    max_bedrooms = django_filters.NumberFilter(field_name='bedrooms', lookup_expr='lte')
    min_rent = django_filters.NumberFilter(field_name='rent_amount', lookup_expr='gte')
    max_rent = django_filters.NumberFilter(field_name='rent_amount', lookup_expr='lte')
    floor = django_filters.NumberFilter()

    class Meta:
        model = Unit
        fields = ['property', 'status', 'floor']
