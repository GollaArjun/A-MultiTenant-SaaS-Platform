from django.contrib import admin
from .models import TenantProfile

@admin.register(TenantProfile)
class TenantProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'unit', 'move_in_date', 'is_active', 'organization')
    list_filter = ('is_active',)
    search_fields = ('user__email', 'user__first_name', 'user__last_name')
