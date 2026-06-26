from rest_framework import serializers

from .models import Invoice, InvoiceBankDetail


class InvoiceBankDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvoiceBankDetail
        fields = '__all__'


class InvoiceSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source='lease.tenant.full_name', read_only=True)
    property_name = serializers.CharField(source='lease.property.asset_name', read_only=True)

    class Meta:
        model = Invoice
        fields = '__all__'
