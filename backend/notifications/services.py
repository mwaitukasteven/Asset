from django.conf import settings
from django.core.mail import send_mail

from notifications.models import Notification


def send_lease_contract_email(lease):
    tenant = lease.tenant
    subject = f'Lease Agreement {lease.lease_number} — {lease.property.asset_name}'
    message = (
        f'Dear {tenant.full_name},\n\n'
        f'A lease agreement has been created for you.\n\n'
        f'Contract: {lease.lease_number}\n'
        f'Property: {lease.property.asset_name}\n'
        f'Unit: {lease.unit.unit_number if lease.unit else "Whole property"}\n'
        f'Period: {lease.start_date} to {lease.end_date}\n'
        f'Monthly rent: {lease.monthly_rent}\n'
        f'Status: {lease.status}\n\n'
        f'Please log in to your tenant dashboard to view and download your contract.\n\n'
        f'Regards,\nLease Management Team'
    )
    send_mail(
        subject,
        message,
        settings.DEFAULT_FROM_EMAIL,
        [tenant.email],
        fail_silently=not settings.DEBUG,
    )


def notify_lease_created(lease):
    user = lease.tenant.user
    title = f'New lease agreement — {lease.lease_number}'
    message = (
        f'Your lease for {lease.property.asset_name} is active from '
        f'{lease.start_date} to {lease.end_date}. Monthly rent: {lease.monthly_rent}. '
        f'View and download your contract from your tenant dashboard.'
    )
    Notification.objects.create(user=user, title=title, message=message)
    send_lease_contract_email(lease)


def send_tenant_notification(tenant, title, message, send_email=True):
    """Create in-app notification and optionally email the tenant."""
    Notification.objects.create(user=tenant.user, title=title, message=message)
    if send_email:
        send_mail(
            title,
            f'Dear {tenant.full_name},\n\n{message}\n\nRegards,\nLease Management Team',
            settings.DEFAULT_FROM_EMAIL,
            [tenant.email],
            fail_silently=not settings.DEBUG,
        )


def send_password_reset_email(user, reset_link):
    send_mail(
        'Password reset request',
        f'Hi {user.first_name},\n\nUse this link to reset your password:\n{reset_link}\n\n'
        f'If you did not request this, ignore this email.',
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        fail_silently=not settings.DEBUG,
    )
