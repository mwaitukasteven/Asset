from decimal import Decimal

from django.db.models import Sum
from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permission import IsAdminOrFinanceOfficer, IsAdminOrLeaseOrFinance
from payments.models import Payment
from invoices.models import Invoice
from .models import Budget, BudgetLine
from .serializers import (
    BudgetSerializer,
    BudgetWriteSerializer,
    BudgetLineSerializer,
)


class BudgetViewSet(viewsets.ModelViewSet):
    queryset = Budget.objects.prefetch_related('budgetline_set__linked_property').all()
    permission_classes = [IsAdminOrFinanceOfficer]

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return BudgetWriteSerializer
        return BudgetSerializer


class BudgetLineViewSet(viewsets.ModelViewSet):
    queryset = BudgetLine.objects.select_related('linked_property', 'budget').all()
    serializer_class = BudgetLineSerializer
    permission_classes = [IsAdminOrFinanceOfficer]

    def get_queryset(self):
        qs = super().get_queryset()
        budget_id = self.request.query_params.get('budget')
        if budget_id:
            qs = qs.filter(budget_id=budget_id)
        return qs


class FinancialReportView(APIView):
    """Total receipts and OPEX/CAPEX budget breakdown for reporting."""

    permission_classes = [IsAdminOrLeaseOrFinance]

    def get(self, request):
        year = request.query_params.get('year')
        payment_qs = Payment.objects.all()
        invoice_qs = Invoice.objects.filter(status='paid')

        if year:
            payment_qs = payment_qs.filter(payment_date__year=year)
            invoice_qs = invoice_qs.filter(issue_date__year=year)

        total_received = payment_qs.aggregate(
            total=Sum('amount_paid')
        )['total'] or Decimal('0')

        budget_qs = Budget.objects.all()
        if year:
            budget_qs = budget_qs.filter(year=year)

        line_qs = BudgetLine.objects.filter(budget__in=budget_qs)

        capex = line_qs.filter(category='capex').aggregate(
            allocated=Sum('allocated_amount'),
            spent=Sum('spent_amount'),
        )
        opex = line_qs.filter(category='opex').aggregate(
            allocated=Sum('allocated_amount'),
            spent=Sum('spent_amount'),
        )

        asset_breakdown = []
        for line in line_qs.select_related('linked_property'):
            asset_breakdown.append({
                'asset': line.linked_property.asset_name if line.linked_property else 'General',
                'asset_code': line.linked_property.asset_code if line.linked_property else None,
                'category': line.category,
                'description': line.description,
                'allocated': str(line.allocated_amount),
                'spent': str(line.spent_amount),
            })

        return Response({
            'year': year,
            'total_money_received': str(total_received),
            'paid_invoices_count': invoice_qs.count(),
            'capex': {
                'allocated': str(capex['allocated'] or 0),
                'spent': str(capex['spent'] or 0),
            },
            'opex': {
                'allocated': str(opex['allocated'] or 0),
                'spent': str(opex['spent'] or 0),
            },
            'asset_breakdown': asset_breakdown,
        })
