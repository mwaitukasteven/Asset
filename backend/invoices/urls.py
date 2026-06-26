from rest_framework.routers import DefaultRouter

from .views import InvoiceViewSet, InvoiceBankDetailViewSet

router = DefaultRouter()
router.register(r'invoices', InvoiceViewSet)
router.register(r'bank-details', InvoiceBankDetailViewSet)

urlpatterns = router.urls
