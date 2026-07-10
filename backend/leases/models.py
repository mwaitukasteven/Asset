from django.conf import settings
from django.db import models
from tenants.models import Tenant
from properties.models import (
    Property,
    PropertyUnit
)

class LeaseAgreement(models.Model):

    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE
    )

    property = models.ForeignKey(
    Property,
    on_delete=models.CASCADE)

    unit = models.ForeignKey(
    PropertyUnit,
    on_delete=models.SET_NULL,
    null=True,
    blank=True)

    lease_manager = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='managed_leases'
    )

    unit_description = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        help_text='Free-text description for a leased portion when no actual unit exists.'
    )

    start_date = models.DateField()

    end_date = models.DateField()

    monthly_rent = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=(
            ('active', 'Active'),
            ('expired', 'Expired'),
            ('terminated', 'Terminated'),
        ),
        default='active',
    )

    lease_number = models.CharField(
        max_length=50,
        unique=True,
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True, null=True)