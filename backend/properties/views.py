from rest_framework import viewsets

from accounts.permission import IsAdminOrLeaseOfficer, IsAdminOrReadOnly
from .models import AssetCategory, Property, PropertyUnit
from .serializers import (
    AssetCategorySerializer,
    PropertySerializer,
    PropertyUnitSerializer,
)


class AssetCategoryViewSet(viewsets.ModelViewSet):
    queryset = AssetCategory.objects.all()
    serializer_class = AssetCategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class PropertyViewSet(viewsets.ModelViewSet):
    queryset = Property.objects.select_related('category').prefetch_related('units').all()
    serializer_class = PropertySerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        available = self.request.query_params.get('available_for_lease')
        if available == 'true':
            qs = qs.filter(available_for_lease=True)
        return qs


class PropertyUnitViewSet(viewsets.ModelViewSet):
    queryset = PropertyUnit.objects.select_related('property').all()
    serializer_class = PropertyUnitSerializer
    permission_classes = [IsAdminOrLeaseOfficer]

    def get_queryset(self):
        qs = super().get_queryset()
        property_id = self.request.query_params.get('property')
        if property_id:
            qs = qs.filter(property_id=property_id)
        available = self.request.query_params.get('available')
        if available == 'true':
            qs = qs.filter(is_occupied=False)
        return qs
