import os
from celery import Celery
from celery.schedules import crontab

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

app = Celery('propmanager')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

# Periodic tasks
app.conf.beat_schedule = {
    'check-overdue-payments': {
        'task': 'apps.payments.tasks.check_overdue_payments',
        'schedule': crontab(hour=0, minute=0),  # Daily at midnight
    },
    'send-rent-reminders': {
        'task': 'apps.payments.tasks.send_rent_reminders',
        'schedule': crontab(hour=9, minute=0, day_of_month='25'),  # 25th of each month
    },
}
