from rest_framework import serializers

from .models import Budget, BudgetLine


class BudgetLineSerializer(serializers.ModelSerializer):
    property_name = serializers.CharField(
        source='linked_property.asset_name',
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = BudgetLine
        fields = '__all__'


class BudgetSerializer(serializers.ModelSerializer):
    lines = BudgetLineSerializer(source='budgetline_set', many=True, read_only=True)
    total_allocated = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()

    class Meta:
        model = Budget
        fields = [
            'id', 'year', 'total_budget', 'created_at',
            'lines', 'total_allocated', 'total_spent',
        ]

    def get_total_allocated(self, obj):
        return sum(line.allocated_amount for line in obj.budgetline_set.all())

    def get_total_spent(self, obj):
        return sum(line.spent_amount for line in obj.budgetline_set.all())


class BudgetWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Budget
        fields = ['id', 'year', 'total_budget', 'created_at']
