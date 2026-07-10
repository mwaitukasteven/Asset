from datetime import date
from decimal import Decimal

from django.test import TestCase

from accounts.models import User
from invoices.models import Invoice
from leases.models import LeaseAgreement
from leases.views import create_or_update_lease_invoice
from properties.models import AssetCategory, Property, PropertyUnit
from tenants.models import Tenant


class LeaseInvoiceTests(TestCase):
    def setUp(self):
        self.manager = User.objects.create_user(username='manager', email='manager@example.com', password='pass1234', role='lease_officer')
        self.tenant_user = User.objects.create_user(username='tenant', email='tenant@example.com', password='pass1234', role='tenant')
        self.tenant = Tenant.objects.create(
            user=self.tenant_user,
            full_name='Test Tenant',
            email='tenant@example.com',
            phone_number='0712345678',
            address='Test address',
        )
        self.category = AssetCategory.objects.create(name='Residential')
        self.property = Property.objects.create(
            category=self.category,
            asset_code='PROP-001',
            asset_name='Test Property',
            location='Nairobi',
            available_for_lease=True,
        )
        self.unit = PropertyUnit.objects.create(property=self.property, unit_number='A1', is_occupied=False)
        self.lease = LeaseAgreement.objects.create(
            tenant=self.tenant,
            property=self.property,
            unit=self.unit,
            lease_manager=self.manager,
            start_date=date(2024, 1, 1),
            end_date=date(2024, 3, 31),
            monthly_rent=Decimal('100000.00'),
            lease_number='LSA-001',
            status='active',
        )

    def test_create_or_update_lease_invoice_keeps_one_invoice_per_lease(self):
        Invoice.objects.create(
            lease=self.lease,
            invoice_number='INV-000001',
            amount=Decimal('50000.00'),
            issue_date=date(2024, 1, 1),
            due_date=date(2024, 1, 8),
        )

        create_or_update_lease_invoice(self.lease, bank_name='KCB', bank_account_number='123456')

        invoices = Invoice.objects.filter(lease=self.lease)
        self.assertEqual(invoices.count(), 1)
        self.assertEqual(invoices.first().amount, Decimal('300000.00'))
        self.assertEqual(invoices.first().bank_name, 'KCB')
