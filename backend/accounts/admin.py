# from django.contrib import admin
# from .models import User

# # accounts/admin.py

# @admin.register(User)
# class UserAdmin(admin.ModelAdmin):
#     list_display = (
#         'username',
#         'email',
#         'role',
#         'phone_number',
#         'created_at',  
#     )

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):

    list_display = (
        'username',
        'email',
        'role',
        'phone_number',
        'is_staff',
        'created_at',
    )

    fieldsets = BaseUserAdmin.fieldsets + (
        (
            'Additional Information',
            {
                'fields': (
                    'role',
                    'phone_number',
                    'must_change_password',
                    'created_at',
                )
            },
        ),
    )

    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        (
            'Additional Information',
            {
                'fields': (
                    'email',
                    'role',
                    'phone_number',
                )
            },
        ),
    )

    readonly_fields = (
        'created_at',
    )