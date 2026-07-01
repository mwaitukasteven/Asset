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
    ExportAssetsView,
    ExportLeaseReportView,
    ExportBudgetReportView,
    ExportAssetReportView,
    ExportOverallReportView,
)

urlpatterns = [
    path('external/assets/', ExternalAssetListView.as_view()),
    path('external/assets/<str:asset_id>/', ExternalAssetDetailView.as_view()),
    path('external/depreciation/', ExternalDepreciationView.as_view()),
    path('sync/assets/', SyncExternalAssetsView.as_view()),
    path('exports/leases/', ExportLeasesView.as_view()),
    path('exports/budgets/', ExportBudgetsView.as_view()),
    path('exports/invoices/', ExportInvoicesView.as_view()),
    path('exports/payments/', ExportPaymentsView.as_view()),
    path('exports/financial-summary/', ExportFinancialSummaryView.as_view()),
    path('exports/assets/', ExportAssetsView.as_view()),
    path('reports/leases/', ExportLeaseReportView.as_view()),
    path('reports/assets/', ExportAssetReportView.as_view()),
    path('reports/budgets/', ExportBudgetReportView.as_view()),
    path('reports/overall/', ExportOverallReportView.as_view()),
]
