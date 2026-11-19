from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend
from django.db.models import Q

from .utils import normalize_phone


class UsernameEmailPhoneBackend(ModelBackend):
    """Lets website users sign in with an email address or phone number."""

    def authenticate(self, request, username=None, password=None, **kwargs):
        if not username or not password:
            return None
        User = get_user_model()
        identifier = username.strip()
        query = Q(email__iexact=identifier)
        phone = normalize_phone(identifier)
        if phone:
            query |= Q(phone=phone)

        for user in User.objects.filter(query):
            if user.check_password(password) and self.user_can_authenticate(user):
                return user
        # Burn the same time as a real check so attackers cannot tell
        # "no such account" from "wrong password".
        User().set_password(password)
        return None
