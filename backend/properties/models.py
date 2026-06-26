from django.db import models


class AssetCategory(models.Model):

    name = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    def __str__(self):
        return self.name


class Property(models.Model):

    category = models.ForeignKey(
        AssetCategory,
        on_delete=models.CASCADE,
        related_name='properties'
    )

    asset_code = models.CharField(
        max_length=50,
        unique=True
    )

    asset_name = models.CharField(
        max_length=255
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    location = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    available_for_lease = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.asset_name


class PropertyUnit(models.Model):

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name='units'
    )

    unit_number = models.CharField(
        max_length=50
    )

    floor = models.CharField(
        max_length=50,
        blank=True,
        null=True
    )

    is_occupied = models.BooleanField(
        default=False
    )

    def __str__(self):
        return f"{self.property.asset_name} - {self.unit_number}"