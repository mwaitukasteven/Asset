from rest_framework.routers import DefaultRouter

from .views import (
    AssetCategoryViewSet,
    PropertyViewSet,
    PropertyUnitViewSet
)

router = DefaultRouter()

router.register(
    r'categories',
    AssetCategoryViewSet
)

router.register(
    r'properties',
    PropertyViewSet
)

router.register(
    r'units',
    PropertyUnitViewSet
)

urlpatterns = router.urls