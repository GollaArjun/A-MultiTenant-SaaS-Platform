"""
Celery tasks for payment processing.
"""
from celery import shared_task
from django.utils import timezone
from django.db.models import Q
import logging

logger = logging.getLogger(__name__)


@shared_task
def check_overdue_payments():
    """Check for overdue payments and update their status. Runs daily."""
    from .models import Payment
    from apps.notifications.models import Notification

    today = timezone.now().date()
    overdue_payments = Payment.objects.filter(
        status='pending',
        due_date__lt=today,
    )

    count = 0
    for payment in overdue_payments:
        payment.status = 'overdue'
        payment.save()

        # Create notification for the tenant
        Notification.objects.create(
            user=payment.tenant.user,
            organization=payment.organization,
            title='Payment Overdue',
            message=f'Your payment of ${payment.amount} was due on {payment.due_date}. Please make your payment as soon as possible.',
            notification_type='payment',
        )
        count += 1

    logger.info(f'Marked {count} payments as overdue.')
    return f'{count} payments marked as overdue'


@shared_task
def send_rent_reminders():
    """Send rent reminders 5 days before due date. Runs on 25th of each month."""
    from apps.leases.models import Lease
    from apps.notifications.models import Notification

    active_leases = Lease.objects.filter(status='active')

    count = 0
    for lease in active_leases:
        Notification.objects.create(
            user=lease.tenant.user,
            organization=lease.organization,
            title='Rent Reminder',
            message=f'Your monthly rent of ${lease.monthly_rent} for {lease.unit} is due on the 1st. Please ensure timely payment.',
            notification_type='payment',
        )
        count += 1

    logger.info(f'Sent {count} rent reminders.')
    return f'{count} rent reminders sent'
