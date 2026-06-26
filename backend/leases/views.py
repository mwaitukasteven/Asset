from datetime import date, timedelta

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from accounts.permission import IsAdminOrLeaseOfficer, IsTenant
from invoices.models import Invoice, InvoiceBankDetail
from notifications.services import notify_lease_created
from .models import LeaseAgreement
from .serializers import LeaseAgreementSerializer


def generate_invoice_number():
    last_invoice = Invoice.objects.order_by('-id').first()
    if not last_invoice:
        return 'INV-000001'
    return f'INV-{last_invoice.id + 1:06d}'


def generate_lease_number():
    last_lease = LeaseAgreement.objects.order_by('-id').first()
    if not last_lease:
        return 'LSA-000001'
    return f'LSA-{last_lease.id + 1:06d}'


class LeaseAgreementViewSet(viewsets.ModelViewSet):
    queryset = LeaseAgreement.objects.select_related(
        'tenant', 'property', 'unit'
    ).all()
    serializer_class = LeaseAgreementSerializer
    permission_classes = [IsAdminOrLeaseOfficer]

    def perform_create(self, serializer):
        lease = serializer.save(lease_number=generate_lease_number())

        if lease.unit:
            lease.unit.is_occupied = True
            lease.unit.save(update_fields=['is_occupied'])

        active_bank = InvoiceBankDetail.objects.filter(is_active=True).first()
        Invoice.objects.create(
            lease=lease,
            invoice_number=generate_invoice_number(),
            amount=lease.monthly_rent,
            issue_date=date.today(),
            due_date=date.today() + timedelta(days=7),
            bank_detail=active_bank,
        )

        notify_lease_created(lease)

    def perform_destroy(self, instance):
        unit = instance.unit
        super().perform_destroy(instance)
        if unit:
            unit.is_occupied = False
            unit.save(update_fields=['is_occupied'])

    def perform_update(self, serializer):
        old_unit = self.get_object().unit
        lease = serializer.save()
        new_unit = lease.unit

        if old_unit and old_unit.id != (new_unit.id if new_unit else None):
            old_unit.is_occupied = False
            old_unit.save(update_fields=['is_occupied'])

        if new_unit and not new_unit.is_occupied:
            new_unit.is_occupied = True
            new_unit.save(update_fields=['is_occupied'])


class MyLeaseViewSet(viewsets.ReadOnlyModelViewSet):
    """Tenants view their own lease contracts."""

    serializer_class = LeaseAgreementSerializer
    permission_classes = [IsAuthenticated, IsTenant]

    def get_queryset(self):
        return LeaseAgreement.objects.select_related(
            'tenant', 'property', 'unit'
        ).filter(tenant__user=self.request.user)
