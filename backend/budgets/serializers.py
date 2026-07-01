from decimal import Decimal

from rest_framework import serializers

from .models import Budget, BudgetLine
from .services import get_revenue_for_year


class BudgetLineSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(
        source='linked_property.asset_name',
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = BudgetLine
        fields = '__all__'

    def validate(self, attrs):
        budget = attrs.get('budget') or getattr(self.instance, 'budget', None)
        allocated = attrs.get('allocated_amount', getattr(self.instance, 'allocated_amount', None))

        if budget and allocated is not None:
            existing = BudgetLine.objects.filter(budget=budget)
            if self.instance:
                existing = existing.exclude(pk=self.instance.pk)
            current_total = sum(line.allocated_amount for line in existing)
            if current_total + allocated > budget.total_budget:
                raise serializers.ValidationError(
                    f'Total allocated ({current_total + allocated}) exceeds budget cap '
                    f'({budget.total_budget}).'
                )
        return attrs


class BudgetSerializer(serializers.ModelSerializer):
    lines = BudgetLineSerializer(source='budgetline_set', many=True, read_only=True)
    total_allocated = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()
    revenue_available = serializers.SerializerMethodField()
    remaining_budget = serializers.SerializerMethodField()
    opex_allocated = serializers.SerializerMethodField()
    capex_allocated = serializers.SerializerMethodField()

    class Meta:
        model = Budget
        fields = [
            'id', 'year', 'total_budget', 'created_at',
            'lines', 'total_allocated', 'total_spent',
            'revenue_available', 'remaining_budget',
            'opex_allocated', 'capex_allocated',
        ]

    def get_total_allocated(self, obj):
        return sum(line.allocated_amount for line in obj.budgetline_set.all())

    def get_total_spent(self, obj):
        return sum(line.spent_amount for line in obj.budgetline_set.all())

    def get_revenue_available(self, obj):
        return get_revenue_for_year(obj.year)

    def get_remaining_budget(self, obj):
        allocated = sum(line.allocated_amount for line in obj.budgetline_set.all())
        return obj.total_budget - allocated

    def get_opex_allocated(self, obj):
        return sum(
            line.allocated_amount for line in obj.budgetline_set.all() if line.category == 'opex'
        )

    def get_capex_allocated(self, obj):
        return sum(
            line.allocated_amount for line in obj.budgetline_set.all() if line.category == 'capex'
        )


class BudgetWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Budget
        fields = ['id', 'year', 'total_budget', 'created_at']

    def validate(self, attrs):
        year = attrs.get('year') or getattr(self.instance, 'year', None)
        total_budget = attrs.get('total_budget')

        if year and total_budget is not None:
            revenue = get_revenue_for_year(year)
            if total_budget > revenue and revenue > 0:
                raise serializers.ValidationError(
                    {'total_budget': f'Budget ({total_budget}) cannot exceed revenue ({revenue}) for {year}.'}
                )
            elif revenue == 0 and total_budget > 0:
                raise serializers.ValidationError(
                    {'total_budget': f'No revenue recorded for {year}. Record lease payments before planning budget.'}
                )
        return attrs
