from django.contrib import admin
from .models import MaintenanceTicket

@admin.register(MaintenanceTicket)
class MaintenanceTicketAdmin(admin.ModelAdmin):
    list_display = ('title', 'unit', 'priority', 'status', 'category', 'reported_by', 'created_at')
    list_filter = ('status', 'priority', 'category')
    search_fields = ('title', 'description')
