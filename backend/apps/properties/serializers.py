"""
Serializers for properties and units.
"""
from rest_framework import serializers
from .models import Property, Unit


class UnitSerializer(serializers.ModelSerializer):
    """Serializer for unit details."""
    property_name = serializers.CharField(source='property.name', read_only=True)

    class Meta:
        model = Unit
        fields = (
            'id', 'property', 'property_name', 'unit_number', 'bedrooms',
            'bathrooms', 'square_feet', 'rent_amount', 'status', 'floor',
            'description', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')


class UnitCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating/updating units."""

    class Meta:
        model = Unit
        fields = (
            'property', 'unit_number', 'bedrooms', 'bathrooms',
            'square_feet', 'rent_amount', 'status', 'floor', 'description',
        )


class PropertySerializer(serializers.ModelSerializer):
    """Serializer for property details."""
    occupied_units = serializers.ReadOnlyField()
    vacant_units = serializers.ReadOnlyField()
    occupancy_rate = serializers.ReadOnlyField()
    unit_count = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = (
            'id', 'name', 'address', 'city', 'state', 'zip_code',
            'property_type', 'total_units', 'description', 'image',
            'year_built', 'occupied_units', 'vacant_units', 'occupancy_rate',
            'unit_count', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_unit_count(self, obj):
        return obj.units.count()


class PropertyDetailSerializer(PropertySerializer):
    """Serializer for property details with nested units."""
    units = UnitSerializer(many=True, read_only=True)

    class Meta(PropertySerializer.Meta):
        fields = PropertySerializer.Meta.fields + ('units',)
