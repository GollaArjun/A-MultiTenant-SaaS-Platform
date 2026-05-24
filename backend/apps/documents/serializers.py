"""
Serializers for document management.
"""
from rest_framework import serializers
from apps.accounts.serializers import UserSerializer
from .models import Document


class DocumentSerializer(serializers.ModelSerializer):
    """Serializer for document details."""
    uploaded_by_details = UserSerializer(source='uploaded_by', read_only=True)

    class Meta:
        model = Document
        fields = (
            'id', 'title', 'file', 'doc_type', 'description',
            'uploaded_by', 'uploaded_by_details', 'related_property',
            'related_unit', 'file_size', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'uploaded_by', 'file_size', 'created_at', 'updated_at')


class DocumentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = (
            'title', 'file', 'doc_type', 'description',
            'related_property', 'related_unit',
        )
