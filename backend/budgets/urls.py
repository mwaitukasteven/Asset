from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import BudgetViewSet, BudgetLineViewSet, FinancialReportView

router = DefaultRouter()
router.register(r'budgets', BudgetViewSet)
router.register(r'lines', BudgetLineViewSet)

urlpatterns = router.urls + [
    path('reports/financial/', FinancialReportView.as_view(), name='financial-report'),
]
