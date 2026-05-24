"""
Custom exception handler for consistent error responses.
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Custom exception handler that returns consistent error format.
    """
    response = exception_handler(exc, context)

    if response is not None:
        custom_response = {
            'success': False,
            'status_code': response.status_code,
            'errors': [],
        }

        if isinstance(response.data, dict):
            for field, value in response.data.items():
                if isinstance(value, list):
                    for item in value:
                        custom_response['errors'].append({
                            'field': field,
                            'message': str(item),
                        })
                else:
                    custom_response['errors'].append({
                        'field': field,
                        'message': str(value),
                    })
        elif isinstance(response.data, list):
            for item in response.data:
                custom_response['errors'].append({
                    'field': 'non_field_error',
                    'message': str(item),
                })

        response.data = custom_response

    return response


class OrganizationRequiredError(Exception):
    """Raised when an organization context is required but not provided."""
    pass
