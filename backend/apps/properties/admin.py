from django.contrib import admin
from .models import Property, Unit


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'state', 'property_type', 'total_units', 'organization')
    list_filter = ('property_type', 'state', 'organization')
    search_fields = ('name', 'address', 'city')


@admin.register(Unit)
class UnitAdmin(admin.ModelAdmin):
    list_display = ('unit_number', 'property', 'bedrooms', 'rent_amount', 'status')
    list_filter = ('status', 'bedrooms')
    search_fields = ('unit_number', 'property__name')
