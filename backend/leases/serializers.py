from decimal import Decimal
from rest_framework import serializers
from .models import LeaseAgreement


def calculate_lease_total_rent(lease):
    """Calculate total rent based on lease period and monthly rent."""
    from datetime import date
    
    rent_amount = Decimal(str(lease.monthly_rent))
    start_date = lease.start_date
    end_date = lease.end_date
    
    # Calculate number of months: (year difference * 12) + month difference
    months = (end_date.year - start_date.year) * 12 + (end_date.month - start_date.month)
    
    # If end day is greater than start day, add one more month
    if end_date.day > start_date.day:
        month_count = months + 1
    else:
        month_count = max(months, 1)
    
    return (rent_amount * Decimal(month_count)).quantize(Decimal('0.01'))


class LeaseAgreementSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source='tenant.full_name', read_only=True)
    property_name = serializers.CharField(source='property.asset_name', read_only=True)
    unit_number = serializers.CharField(source='unit.unit_number', read_only=True, allow_null=True)
    lease_manager_name = serializers.CharField(source='lease_manager.get_full_name', read_only=True)
    total_rent = serializers.SerializerMethodField()

    class Meta:
        model = LeaseAgreement
        fields = '__all__'

    def get_total_rent(self, obj):
        return calculate_lease_total_rent(obj)

    def validate(self, attrs):
        unit = attrs.get('unit')
        property_obj = attrs.get('property') or getattr(self.instance, 'property', None)

        if unit and property_obj and unit.property_id != property_obj.id:
            raise serializers.ValidationError(
                {'unit': 'Unit does not belong to the selected property.'}
            )

        if unit and unit.is_occupied:
            if not self.instance or self.instance.unit_id != unit.id:
                raise serializers.ValidationError({'unit': 'Room already occupied.'})

        property_obj = attrs.get('property') or getattr(self.instance, 'property', None)
        if property_obj and not property_obj.available_for_lease:
            raise serializers.ValidationError(
                {'property': 'This asset is not available for lease.'}
            )

        start_date = attrs.get('start_date') or getattr(self.instance, 'start_date', None)
        end_date = attrs.get('end_date') or getattr(self.instance, 'end_date', None)
        if start_date and end_date and end_date <= start_date:
            raise serializers.ValidationError(
                {'end_date': 'End date must be after start date.'}
            )

        return attrs
