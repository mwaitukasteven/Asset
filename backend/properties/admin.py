from django.contrib import admin
from .models import Property, PropertyUnit, AssetCategory

# Register your models here.
admin.site.register(Property)
admin.site.register(PropertyUnit)
admin.site.register(AssetCategory)
