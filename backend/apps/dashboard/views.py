"""
Dashboard analytics views.
"""
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Sum, Count, Q
from django.db.models.functions import TruncMonth
from django.utils import timezone
from datetime import timedelta
from drf_spectacular.utils import extend_schema

from core.permissions import IsOrganizationMember
from apps.properties.models import Property, Unit
from apps.payments.models import Payment
from apps.maintenance.models import MaintenanceTicket
from apps.leases.models import Lease
from apps.tenants.models import TenantProfile


class DashboardAnalyticsView(APIView):
    """
    Aggregated analytics for the organization dashboard.
    Returns revenue, occupancy, maintenance, and collection data.
    """
    permission_classes = [IsAuthenticated, IsOrganizationMember]

    @extend_schema(
        summary="Get dashboard analytics",
        description="Returns aggregated analytics data for the organization dashboard.",
    )
    def get(self, request):
        org = request.organization
        if not org:
            return Response({'error': 'Organization context required.'}, status=400)

        today = timezone.now().date()
        current_month_start = today.replace(day=1)
        last_12_months = today - timedelta(days=365)

        # ─── Property & Unit Stats ────────────────────────────────
        total_properties = Property.objects.filter(organization=org).count()
        total_units = Unit.objects.filter(organization=org).count()
        occupied_units = Unit.objects.filter(organization=org, status='occupied').count()
        vacant_units = Unit.objects.filter(organization=org, status='vacant').count()
        maintenance_units = Unit.objects.filter(organization=org, status='maintenance').count()

        occupancy_rate = round((occupied_units / total_units * 100), 1) if total_units > 0 else 0

        # ─── Revenue Stats ────────────────────────────────────────
        total_revenue = Payment.objects.filter(
            organization=org, status='paid'
        ).aggregate(total=Sum('amount'))['total'] or 0

        current_month_revenue = Payment.objects.filter(
            organization=org, status='paid',
            payment_date__gte=current_month_start,
        ).aggregate(total=Sum('amount'))['total'] or 0

        pending_payments = Payment.objects.filter(
            organization=org, status='pending'
        ).aggregate(total=Sum('amount'))['total'] or 0

        overdue_payments = Payment.objects.filter(
            organization=org,
            status__in=['pending', 'overdue'],
            due_date__lt=today,
        ).aggregate(total=Sum('amount'))['total'] or 0

        # ─── Monthly Revenue (last 12 months) ────────────────────
        monthly_revenue = (
            Payment.objects.filter(
                organization=org,
                status='paid',
                payment_date__gte=last_12_months,
            )
            .annotate(month=TruncMonth('payment_date'))
            .values('month')
            .annotate(total=Sum('amount'), count=Count('id'))
            .order_by('month')
        )

        # ─── Maintenance Stats ────────────────────────────────────
        open_tickets = MaintenanceTicket.objects.filter(
            organization=org, status='open'
        ).count()
        in_progress_tickets = MaintenanceTicket.objects.filter(
            organization=org, status='in_progress'
        ).count()
        resolved_tickets = MaintenanceTicket.objects.filter(
            organization=org, status='resolved'
        ).count()

        # Priority breakdown
        urgent_tickets = MaintenanceTicket.objects.filter(
            organization=org, status__in=['open', 'in_progress'], priority='urgent'
        ).count()

        # ─── Lease Stats ──────────────────────────────────────────
        active_leases = Lease.objects.filter(
            organization=org, status='active'
        ).count()
        expiring_soon = Lease.objects.filter(
            organization=org, status='active',
            end_date__lte=today + timedelta(days=30),
            end_date__gte=today,
        ).count()

        # ─── Tenant Stats ────────────────────────────────────────
        total_tenants = TenantProfile.objects.filter(
            organization=org, is_active=True
        ).count()

        # ─── Recent Activity ─────────────────────────────────────
        recent_payments = list(
            Payment.objects.filter(organization=org)
            .order_by('-created_at')[:5]
            .values('id', 'amount', 'status', 'created_at')
        )
        recent_tickets = list(
            MaintenanceTicket.objects.filter(organization=org)
            .order_by('-created_at')[:5]
            .values('id', 'title', 'status', 'priority', 'created_at')
        )

        # ─── Payment Status Distribution ─────────────────────────
        payment_distribution = (
            Payment.objects.filter(organization=org)
            .values('status')
            .annotate(count=Count('id'), total=Sum('amount'))
        )

        return Response({
            'properties': {
                'total': total_properties,
                'total_units': total_units,
                'occupied_units': occupied_units,
                'vacant_units': vacant_units,
                'maintenance_units': maintenance_units,
                'occupancy_rate': occupancy_rate,
            },
            'revenue': {
                'total': float(total_revenue),
                'current_month': float(current_month_revenue),
                'pending': float(pending_payments),
                'overdue': float(overdue_payments),
            },
            'monthly_revenue': [
                {
                    'month': item['month'].strftime('%Y-%m'),
                    'total': float(item['total']),
                    'count': item['count'],
                }
                for item in monthly_revenue
            ],
            'maintenance': {
                'open': open_tickets,
                'in_progress': in_progress_tickets,
                'resolved': resolved_tickets,
                'urgent': urgent_tickets,
            },
            'leases': {
                'active': active_leases,
                'expiring_soon': expiring_soon,
            },
            'tenants': {
                'total': total_tenants,
            },
            'recent_activity': {
                'payments': recent_payments,
                'tickets': recent_tickets,
            },
            'payment_distribution': list(payment_distribution),
        })
