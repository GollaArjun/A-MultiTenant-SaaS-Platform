from django.contrib import admin
from .models import Document

@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'doc_type', 'uploaded_by', 'file_size', 'created_at')
    list_filter = ('doc_type',)
    search_fields = ('title', 'description')
