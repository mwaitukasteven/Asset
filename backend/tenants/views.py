from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permission import IsAdminOrLeaseOfficer, IsTenant
from .models import Tenant
from .serializers import TenantSerializer, CreateTenantSerializer


class TenantViewSet(viewsets.ModelViewSet):
    queryset = Tenant.objects.select_related('user').all()
    permission_classes = [IsAdminOrLeaseOfficer]

    def get_serializer_class(self):
        if self.action == 'create':
            return CreateTenantSerializer
        return TenantSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tenant = serializer.save()
        read_serializer = TenantSerializer(tenant)
        return Response(read_serializer.data, status=201)


class MyTenantProfileViewSet(viewsets.ReadOnlyModelViewSet):
    """Tenant views their own profile."""

    serializer_class = TenantSerializer
    permission_classes = [IsAuthenticated, IsTenant]

    def get_queryset(self):
        return Tenant.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def me(self, request):
        tenant = Tenant.objects.filter(user=request.user).first()
        if not tenant:
            return Response({'detail': 'Tenant profile not found.'}, status=404)
        return Response(TenantSerializer(tenant).data)
