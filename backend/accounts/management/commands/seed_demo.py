from django.core.management.base import BaseCommand

from accounts.models import User
from properties.models import AssetCategory, Property


class Command(BaseCommand):
    help = 'Create demo users and sample assets for development'

    def handle(self, *args, **options):
        users = [
            ('lease_officer', 'lease_officer', 'Lease', 'Officer', 'lease_officer'),
            ('finance_officer', 'finance_officer', 'Finance', 'Officer', 'finance_officer'),
            ('admin', 'admin', 'System', 'Admin', 'admin'),
        ]

        for username, password, first, last, role in users:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'first_name': first,
                    'last_name': last,
                    'email': f'{username}@asset.local',
                    'role': role,
                    'must_change_password': False,
                },
            )
            if created:
                user.set_password(password)
                user.save()
                self.stdout.write(self.style.SUCCESS(f'Created user {username} / {password}'))
            else:
                if user.role != role:
                    user.role = role
                    user.save(update_fields=['role'])
                self.stdout.write(f'User {username} already exists')

        User.objects.filter(is_superuser=True, role='').update(role='admin')
        User.objects.filter(username='admin').exclude(role='admin').update(role='admin')

        category, _ = AssetCategory.objects.get_or_create(
            name='Buildings',
            defaults={'description': 'Leasable building assets'},
        )
        Property.objects.get_or_create(
            asset_code='BLD-001',
            defaults={
                'category': category,
                'asset_name': 'Main Office Block',
                'description': 'Central office building',
                'location': 'Dar es Salaam',
                'available_for_lease': True,
            },
        )
        self.stdout.write(self.style.SUCCESS('Sample property BLD-001 ready for leases'))
