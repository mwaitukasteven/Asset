from accounts.models import User


def default_password_from_last_name(last_name):
    """Default first-login password: surname in uppercase."""
    return (last_name or '').strip().upper() or 'TENANT'


def find_user_by_login(login_id):
    login_id = (login_id or '').strip()
    if not login_id:
        return None
    user = User.objects.filter(username__iexact=login_id).first()
    if user:
        return user
    return User.objects.filter(email__iexact=login_id).first()


def authenticate_login(login_id, password):
    """Authenticate by username or email; tolerate uppercase surname passwords."""
    login_id = (login_id or '').strip()
    password = password or ''

    user = find_user_by_login(login_id)
    if not user:
        return None

    authenticated = User.objects.get(pk=user.pk)
    if authenticated.check_password(password):
        return authenticated

    upper_password = password.strip().upper()
    if upper_password != password and authenticated.check_password(upper_password):
        return authenticated

    # Default tenant password is surname uppercase
    if authenticated.role == 'tenant':
        default_pwd = default_password_from_last_name(authenticated.last_name)
        if upper_password == default_pwd and authenticated.check_password(default_pwd):
            return authenticated

    return None
