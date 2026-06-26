from django.conf import settings
from rest_framework.permissions import BasePermission


class HasIntegrationAPIKey(BasePermission):
    """Allows report module (Developer 1) to pull lease/budget exports."""

    def has_permission(self, request, view):
        key = request.headers.get('X-Integration-Key', '')
        return key == settings.INTEGRATION_API_KEY
