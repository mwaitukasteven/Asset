from decimal import Decimal

from django.db.models import Q, Sum
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permission import IsAdminOrLeaseOfficer
from budgets.models import Budget, BudgetLine
from budgets.serializers import BudgetSerializer
from invoices.models import Invoice
from invoices.serializers import InvoiceSerializer
from leases.models import LeaseAgreement
from leases.serializers import LeaseAgreementSerializer
from payments.models import Payment
from payments.serializers import PaymentSerializer
from properties.models import AssetCategory, Property
from properties.serializers import PropertySerializer

from .permissions import HasIntegrationAPIKey
from .services import AssetService, DepreciationService


class ExternalAssetListView(APIView):
    """Proxy to Developer 1 asset registry for lease creation."""

    permission_classes = [IsAuthenticated, IsAdminOrLeaseOfficer]

    def get(self, request):
        try:
            data = AssetService.get_assets()
        except Exception as exc:
            return Response(
                {'detail': f'Unable to reach asset valuation service: {exc}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response(data)


class ExternalAssetDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrLeaseOfficer]

    def get(self, request, asset_id):
        try:
            data = AssetService.get_asset(asset_id)
        except Exception as exc:
            return Response(
                {'detail': f'Unable to reach asset valuation service: {exc}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response(data)


class ExternalDepreciationView(APIView):
    permission_classes = [IsAuthenticated, IsAdminOrLeaseOfficer]

    def get(self, request):
        year = request.query_params.get('year')
        if not year:
            return Response(
                {'detail': 'year query parameter is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            data = DepreciationService.get_depreciation(year)
        except Exception as exc:
            return Response(
                {'detail': f'Unable to reach depreciation service: {exc}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response(data)


class SyncExternalAssetsView(APIView):
    """Import registered assets from Developer 1 into local Property table."""

    permission_classes = [IsAuthenticated, IsAdminOrLeaseOfficer]

    def post(self, request):
        try:
            external_assets = AssetService.get_assets()
        except Exception as exc:
            return Response(
                {'detail': f'Unable to reach asset valuation service: {exc}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        items = external_assets if isinstance(external_assets, list) else external_assets.get('results', [])
        default_category, _ = AssetCategory.objects.get_or_create(
            name='Imported Assets',
            defaults={'description': 'Synced from asset valuation module'},
        )

        created = 0
        updated = 0
        for item in items:
            asset_code = item.get('asset_code') or item.get('code') or str(item.get('id', ''))
            asset_name = item.get('asset_name') or item.get('name') or asset_code
            if not asset_code:
                continue

            _, was_created = Property.objects.update_or_create(
                asset_code=asset_code,
                defaults={
                    'category': default_category,
                    'asset_name': asset_name,
                    'description': item.get('description', ''),
                    'location': item.get('location', ''),
                    'available_for_lease': item.get('available_for_lease', True),
                },
            )
            if was_created:
                created += 1
            else:
                updated += 1

        return Response({
            'created': created,
            'updated': updated,
            'total_synced': created + updated,
        })


class ExportLeasesView(APIView):
    """Report module pulls lease data (requires X-Integration-Key header)."""

    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        leases = LeaseAgreement.objects.select_related('tenant', 'property', 'unit').all()
        serializer = LeaseAgreementSerializer(leases, many=True)
        return Response(serializer.data)


class ExportBudgetsView(APIView):
    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        year = request.query_params.get('year')
        budgets = Budget.objects.prefetch_related('budgetline_set__linked_property').all()
        if year:
            budgets = budgets.filter(year=year)
        serializer = BudgetSerializer(budgets, many=True)
        return Response(serializer.data)


class ExportInvoicesView(APIView):
    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        invoices = Invoice.objects.select_related('lease__tenant', 'lease__property').all()
        serializer = InvoiceSerializer(invoices, many=True)
        return Response(serializer.data)


class ExportPaymentsView(APIView):
    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        payments = Payment.objects.select_related('invoice').all()
        serializer = PaymentSerializer(payments, many=True)
        return Response(serializer.data)


class ExportFinancialSummaryView(APIView):
    """Aggregated data for report preparation module."""

    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        year = request.query_params.get('year')

        leases = LeaseAgreement.objects.all()
        if year:
            leases = leases.filter(start_date__year__lte=year, end_date__year__gte=year)

        active_leases = leases.filter(status='active').count()
        total_monthly_rent = leases.filter(status='active').aggregate(
            total=Sum('monthly_rent')
        )['total'] or Decimal('0')

        invoice_totals = Invoice.objects.aggregate(
            pending=Sum('amount', filter=Q(status='pending')),
            paid=Sum('amount', filter=Q(status='paid')),
            overdue=Sum('amount', filter=Q(status='overdue')),
        )

        budget_qs = Budget.objects.all()
        if year:
            budget_qs = budget_qs.filter(year=year)

        budget_summary = budget_qs.aggregate(
            total_budget=Sum('total_budget'),
        )
        line_summary = BudgetLine.objects.filter(budget__in=budget_qs).aggregate(
            total_allocated=Sum('allocated_amount'),
            total_spent=Sum('spent_amount'),
        )

        return Response({
            'year': year,
            'leases': {
                'active_count': active_leases,
                'total_monthly_rent': str(total_monthly_rent),
            },
            'invoices': {
                'pending_amount': str(invoice_totals['pending'] or 0),
                'paid_amount': str(invoice_totals['paid'] or 0),
                'overdue_amount': str(invoice_totals['overdue'] or 0),
            },
            'budgets': {
                'total_budget': str(budget_summary['total_budget'] or 0),
                'total_allocated': str(line_summary['total_allocated'] or 0),
                'total_spent': str(line_summary['total_spent'] or 0),
            },
        })


class ExportAssetsView(APIView):
    """Asset report for Patrick's report module."""

    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        properties = Property.objects.select_related('category').prefetch_related('units').all()
        return Response(PropertySerializer(properties, many=True).data)


class ExportLeaseReportView(APIView):
    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        year = request.query_params.get('year')
        leases = LeaseAgreement.objects.select_related('tenant', 'property', 'unit').all()
        if year:
            leases = leases.filter(start_date__year__lte=int(year), end_date__year__gte=int(year))
        data = LeaseAgreementSerializer(leases, many=True).data
        return Response({
            'report_type': 'lease_report',
            'year': year,
            'total_leases': len(data),
            'active': sum(1 for l in data if l.get('status') == 'active'),
            'leases': data,
        })


class ExportBudgetReportView(APIView):
    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        year = request.query_params.get('year')
        budgets = Budget.objects.prefetch_related('budgetline_set__linked_property').all()
        if year:
            budgets = budgets.filter(year=year)
        serialized = BudgetSerializer(budgets, many=True).data
        from budgets.services import get_revenue_for_year
        revenue = get_revenue_for_year(year)
        return Response({
            'report_type': 'budget_report',
            'year': year,
            'total_revenue': str(revenue),
            'budgets': serialized,
        })


class ExportAssetReportView(APIView):
    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        properties = Property.objects.select_related('category').all()
        leases = LeaseAgreement.objects.filter(status='active').select_related('property')
        leased_ids = set(leases.values_list('property_id', flat=True))
        assets = []
        for p in properties:
            assets.append({
                'asset_code': p.asset_code,
                'asset_name': p.asset_name,
                'category': p.category.name,
                'location': p.location,
                'available_for_lease': p.available_for_lease,
                'currently_leased': p.id in leased_ids,
            })
        return Response({
            'report_type': 'asset_report',
            'total_assets': len(assets),
            'assets': assets,
        })


class ExportOverallReportView(APIView):
    """Combined report for Student & Patrick financial report modules."""

    permission_classes = [HasIntegrationAPIKey]

    def get(self, request):
        year = request.query_params.get('year')
        from budgets.services import get_revenue_for_year

        revenue = get_revenue_for_year(year)
        leases = LeaseAgreement.objects.select_related('tenant', 'property').all()
        if year:
            leases = leases.filter(start_date__year__lte=int(year), end_date__year__gte=int(year))

        payments = Payment.objects.all()
        budgets = Budget.objects.all()
        if year:
            payments = payments.filter(payment_date__year=int(year))
            budgets = budgets.filter(year=int(year))

        line_qs = BudgetLine.objects.filter(budget__in=budgets)
        properties = Property.objects.count()

        return Response({
            'report_type': 'overall_report',
            'year': year,
            'summary': {
                'total_revenue': str(revenue),
                'total_payments': payments.count(),
                'total_leases': leases.count(),
                'active_leases': leases.filter(status='active').count(),
                'total_assets': properties,
                'total_budget': str(budgets.aggregate(t=Sum('total_budget'))['t'] or 0),
                'opex_spent': str(line_qs.filter(category='opex').aggregate(t=Sum('spent_amount'))['t'] or 0),
                'capex_spent': str(line_qs.filter(category='capex').aggregate(t=Sum('spent_amount'))['t'] or 0),
            },
            'lease_report': LeaseAgreementSerializer(leases, many=True).data,
            'payment_report': PaymentSerializer(payments.select_related('invoice')[:100], many=True).data,
            'budget_report': BudgetSerializer(budgets.prefetch_related('budgetline_set'), many=True).data,
        })
