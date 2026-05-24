"""
Views for document management.
"""
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from drf_spectacular.utils import extend_schema_view, extend_schema

from apps.organizations.mixins import OrganizationQuerySetMixin
from core.permissions import IsManagerOrReadOnly
from .models import Document
from .serializers import DocumentSerializer, DocumentCreateSerializer


@extend_schema_view(
    list=extend_schema(summary="List all documents"),
    create=extend_schema(summary="Upload a new document"),
    retrieve=extend_schema(summary="Get document details"),
    destroy=extend_schema(summary="Delete a document"),
)
class DocumentViewSet(OrganizationQuerySetMixin, viewsets.ModelViewSet):
    """CRUD operations for documents with file upload support."""
    queryset = Document.objects.select_related('uploaded_by').all()
    permission_classes = [IsAuthenticated, IsManagerOrReadOnly]
    parser_classes = [MultiPartParser, FormParser]
    filterset_fields = ['doc_type', 'related_property', 'related_unit']
    search_fields = ['title', 'description']
    ordering_fields = ['title', 'created_at', 'doc_type']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return DocumentCreateSerializer
        return DocumentSerializer

    def perform_create(self, serializer):
        organization = getattr(self.request, 'organization', None)
        serializer.save(
            organization=organization,
            uploaded_by=self.request.user,
        )
