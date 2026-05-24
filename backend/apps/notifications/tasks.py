"""
Celery tasks for notifications.
"""
from celery import shared_task
import logging

logger = logging.getLogger(__name__)


@shared_task
def create_notification(user_id, org_id, title, message, notification_type='info'):
    """Create an in-app notification. Called from other tasks/views."""
    from .models import Notification
    from apps.accounts.models import User
    from apps.organizations.models import Organization

    try:
        user = User.objects.get(id=user_id)
        org = Organization.objects.get(id=org_id)

        Notification.objects.create(
            user=user,
            organization=org,
            title=title,
            message=message,
            notification_type=notification_type,
        )
        logger.info(f'Notification created for user {user.email}: {title}')
    except Exception as e:
        logger.error(f'Failed to create notification: {e}')
