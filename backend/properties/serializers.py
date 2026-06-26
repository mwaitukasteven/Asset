from rest_framework import serializers

from .models import (
    AssetCategory,
    Property,
    PropertyUnit
)


class AssetCategorySerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = AssetCategory
        fields = '__all__'


class PropertySerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = Property
        fields = '__all__'


class PropertyUnitSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = PropertyUnit
        fields = '__all__'