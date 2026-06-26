from django.urls import path

from .views import (
    ExternalAssetListView,
    ExternalAssetDetailView,
    ExternalDepreciationView,
    SyncExternalAssetsView,
    ExportLeasesView,
    ExportBudgetsView,
    ExportInvoicesView,
    ExportPaymentsView,
    ExportFinancialSummaryView,
)

urlpatterns = [
    # Outbound: connect to Developer 1 (asset valuation & depreciation)
    path('external/assets/', ExternalAssetListView.as_view(), name='integration-external-assets'),
    path('external/assets/<str:asset_id>/', ExternalAssetDetailView.as_view(), name='integration-external-asset-detail'),
    path('external/depreciation/', ExternalDepreciationView.as_view(), name='integration-external-depreciation'),
    path('sync/assets/', SyncExternalAssetsView.as_view(), name='integration-sync-assets'),
    # Inbound: Developer 1 report module pulls lease & budget data
    path('exports/leases/', ExportLeasesView.as_view(), name='integration-export-leases'),
    path('exports/budgets/', ExportBudgetsView.as_view(), name='integration-export-budgets'),
    path('exports/invoices/', ExportInvoicesView.as_view(), name='integration-export-invoices'),
    path('exports/payments/', ExportPaymentsView.as_view(), name='integration-export-payments'),
    path('exports/financial-summary/', ExportFinancialSummaryView.as_view(), name='integration-export-summary'),
]
