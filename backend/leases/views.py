from datetime import date, timedelta

from django.http import HttpResponse
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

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


def build_lease_contract_html(lease):
    unit = lease.unit.unit_number if lease.unit else 'Whole property'
    return f"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Lease {lease.lease_number}</title>
<style>
body {{ font-family: Georgia, serif; max-width: 720px; margin: 40px auto; padding: 24px; color: #1e293b; }}
h1 {{ text-align: center; border-bottom: 2px solid #2563eb; padding-bottom: 12px; }}
.section {{ margin: 20px 0; }}
.label {{ font-weight: bold; color: #475569; }}
.signature {{ margin-top: 48px; display: flex; justify-content: space-between; }}
.sig-line {{ border-top: 1px solid #000; width: 200px; margin-top: 40px; text-align: center; font-size: 12px; }}
</style></head><body>
<h1>LEASE AGREEMENT</h1>
<p style="text-align:center"><strong>Financial Management System</strong></p>
<div class="section"><span class="label">Contract No:</span> {lease.lease_number}</div>
<div class="section"><span class="label">Tenant:</span> {lease.tenant.full_name}</div>
<div class="section"><span class="label">Email:</span> {lease.tenant.email}</div>
<div class="section"><span class="label">Property:</span> {lease.property.asset_name} ({lease.property.asset_code})</div>
<div class="section"><span class="label">Unit:</span> {unit}</div>
<div class="section"><span class="label">Location:</span> {lease.property.location or 'N/A'}</div>
<div class="section"><span class="label">Lease Period:</span> {lease.start_date} to {lease.end_date}</div>
<div class="section"><span class="label">Monthly Rent:</span> {lease.monthly_rent}</div>
<div class="section"><span class="label">Status:</span> {lease.status.upper()}</div>
<p>This agreement is issued under the Financial Management System lease module.
The tenant agrees to pay rent on time and comply with property usage terms.</p>
<div class="signature">
<div><div class="sig-line">Lease Manager</div></div>
<div><div class="sig-line">Tenant Signature</div></div>
</div>
<p style="font-size:11px;color:#64748b;margin-top:32px">Generated on {date.today()}</p>
</body></html>"""


class LeaseAgreementViewSet(viewsets.ModelViewSet):
    queryset = LeaseAgreement.objects.select_related('tenant', 'property', 'unit').all()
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

    @action(detail=True, methods=['get'], url_path='download-contract')
    def download_contract(self, request, pk=None):
        lease = self.get_object()
        html = build_lease_contract_html(lease)
        response = HttpResponse(html, content_type='text/html')
        filename = f'lease_{lease.lease_number or lease.id}.html'
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response


class MyLeaseViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LeaseAgreementSerializer
    permission_classes = [IsAuthenticated, IsTenant]

    def get_queryset(self):
        return LeaseAgreement.objects.select_related(
            'tenant', 'property', 'unit',
        ).filter(tenant__user=self.request.user)

    @action(detail=True, methods=['get'], url_path='download-contract')
    def download_contract(self, request, pk=None):
        lease = self.get_object()
        html = build_lease_contract_html(lease)
        response = HttpResponse(html, content_type='text/html')
        filename = f'lease_{lease.lease_number or lease.id}.html'
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response
