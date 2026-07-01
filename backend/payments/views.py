from decimal import Decimal

from django.db.models import Sum
from rest_framework import viewsets

from accounts.permission import IsAdminOrLeaseOfficer, IsAdminOrLeaseOrFinance
from invoices.models import Invoice
from .models import Payment
from .serializers import PaymentSerializer


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related('invoice__lease__tenant').all()
    serializer_class = PaymentSerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [IsAdminOrLeaseOrFinance()]
        return [IsAdminOrLeaseOfficer()]

    def perform_create(self, serializer):
        payment = serializer.save()
        self._sync_invoice_status(payment.invoice)

    def perform_update(self, serializer):
        old_invoice_id = self.get_object().invoice_id
        payment = serializer.save()
        self._sync_invoice_status(payment.invoice)
        if old_invoice_id != payment.invoice_id:
            old_invoice = Invoice.objects.filter(pk=old_invoice_id).first()
            if old_invoice:
                self._sync_invoice_status(old_invoice)

    def perform_destroy(self, instance):
        invoice = instance.invoice
        super().perform_destroy(instance)
        self._sync_invoice_status(invoice)

    def _sync_invoice_status(self, invoice):
        total_paid = invoice.payment_set.aggregate(
            total=Sum('amount_paid')
        )['total'] or Decimal('0')

        if total_paid >= invoice.amount:
            invoice.status = 'paid'
        elif invoice.status == 'paid':
            invoice.status = 'pending'
        invoice.save(update_fields=['status'])
