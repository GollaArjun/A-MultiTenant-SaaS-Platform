"""
Core utility functions.
"""
from django.utils.text import slugify as django_slugify
import re


def generate_unique_slug(model_class, value, slug_field='slug'):
    """Generate a unique slug for a model instance."""
    slug = django_slugify(value)
    unique_slug = slug
    counter = 1
    while model_class.objects.filter(**{slug_field: unique_slug}).exists():
        unique_slug = f"{slug}-{counter}"
        counter += 1
    return unique_slug


def format_currency(amount):
    """Format a decimal amount as currency string."""
    return f"${amount:,.2f}"


def sanitize_filename(filename):
    """Sanitize a filename to prevent path traversal."""
    filename = re.sub(r'[^\w\s\-.]', '', filename)
    filename = filename.strip()
    return filename
