from django.contrib import admin
from .models import Payment

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('tenant', 'amount', 'due_date', 'payment_date', 'status', 'method')
    list_filter = ('status', 'method')
    search_fields = ('tenant__user__email', 'transaction_id')
