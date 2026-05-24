"""
Views for payment management.
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Sum, Q
from django.utils import timezone
from drf_spectacular.utils import extend_schema_view, extend_schema

from apps.organizations.mixins import OrganizationQuerySetMixin, OrganizationCreateMixin
from core.permissions import IsManagerOrReadOnly
from .models import Payment
from .serializers import PaymentSerializer, PaymentCreateSerializer, PaymentSummarySerializer


@extend_schema_view(
    list=extend_schema(summary="List all payments"),
    create=extend_schema(summary="Record a new payment"),
    retrieve=extend_schema(summary="Get payment details"),
    update=extend_schema(summary="Update a payment"),
    destroy=extend_schema(summary="Delete a payment"),
)
class PaymentViewSet(OrganizationQuerySetMixin, OrganizationCreateMixin, viewsets.ModelViewSet):
    """CRUD operations for payments with summary endpoint."""
    queryset = Payment.objects.select_related(
        'lease', 'lease__unit', 'tenant', 'tenant__user'
    ).all()
    permission_classes = [IsAuthenticated, IsManagerOrReadOnly]
    filterset_fields = ['status', 'method', 'lease', 'tenant']
    search_fields = ['tenant__user__first_name', 'tenant__user__last_name', 'transaction_id']
    ordering_fields = ['due_date', 'payment_date', 'amount', 'status']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return PaymentCreateSerializer
        return PaymentSerializer

    @extend_schema(summary="Get payment summary statistics")
    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get payment summary for the organization."""
        queryset = self.get_queryset()
        today = timezone.now().date()

        total_collected = queryset.filter(status='paid').aggregate(
            total=Sum('amount')
        )['total'] or 0

        total_pending = queryset.filter(status='pending').aggregate(
            total=Sum('amount')
        )['total'] or 0

        total_overdue = queryset.filter(
            Q(status='pending') | Q(status='overdue'),
            due_date__lt=today
        ).aggregate(total=Sum('amount'))['total'] or 0

        data = {
            'total_collected': total_collected,
            'total_pending': total_pending,
            'total_overdue': total_overdue,
            'payment_count': queryset.count(),
        }

        return Response(data)
