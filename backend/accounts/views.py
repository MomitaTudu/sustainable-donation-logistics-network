# from django.shortcuts import render

import logging
from datetime import datetime, timezone as datetime_timezone

from django.conf import settings
from django.contrib.auth import login as establish_session
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import PasswordResetForm
from django.contrib.auth.tokens import default_token_generator
from django.db import transaction
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from rest_framework import generics, status
from rest_framework.parsers import JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import RevokedRefreshToken, Subscriber
from .serializers import (LoginSerializer, PasswordChangeSerializer,
                          PasswordResetConfirmSerializer, PasswordResetRequestSerializer,
                          NgoRegisterSerializer, RegisterSerializer, SubscribeSerializer, UserSerializer,
                          run_password_validators)

# Create your views here.

User = get_user_model()
log = logging.getLogger(__name__)


# ---------- accounts ----------

class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    serializer_class = RegisterSerializer
    parser_classes = [JSONParser, MultiPartParser]
    throttle_scope = "auth"

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({"user": UserSerializer(user, context=self.get_serializer_context()).data,
                         "access": str(refresh.access_token),
                         "refresh": str(refresh)}, status=status.HTTP_201_CREATED)


class RegisterNgoView(RegisterView):
    parser_classes = [MultiPartParser]
    serializer_class = NgoRegisterSerializer


class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
    throttle_scope = "auth"


class LogoutView(APIView):
    """Revoke a refresh token so it cannot be used again."""
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        try:
            token = RefreshToken(request.data.get("refresh", ""))
        except TokenError:
            return Response({"detail": "Logged out."})
        RevokedRefreshToken.objects.get_or_create(
            jti=token["jti"],
            defaults={
                "expires_at": datetime.fromtimestamp(
                    token["exp"], tz=datetime_timezone.utc
                )
            },
        )
        return Response({"detail": "Logged out."})


class RefreshView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        try:
            token = RefreshToken(request.data.get("refresh", ""))
        except TokenError:
            return Response(
                {"detail": "Token is invalid or expired."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        with transaction.atomic():
            if RevokedRefreshToken.objects.filter(jti=token["jti"]).exists():
                return Response(
                    {"detail": "Token is invalid or expired."},
                    status=status.HTTP_401_UNAUTHORIZED,
                )
            try:
                user = User.objects.get(pk=token["user_id"], is_active=True)
            except (User.DoesNotExist, KeyError, TypeError, ValueError):
                return Response(
                    {"detail": "Token is invalid or expired."},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

            _, created = RevokedRefreshToken.objects.get_or_create(
                jti=token["jti"],
                defaults={
                    "expires_at": datetime.fromtimestamp(
                        token["exp"], tz=datetime_timezone.utc
                    )
                },
            )
            if not created:
                return Response(
                    {"detail": "Token is invalid or expired."},
                    status=status.HTTP_401_UNAUTHORIZED,
                )
            refresh = RefreshToken.for_user(user)

        return Response({"access": str(refresh.access_token), "refresh": str(refresh)})


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        return self.request.user


class PasswordChangeView(APIView):
    def post(self, request):
        s = PasswordChangeSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(s.validated_data["old_password"]):
            return Response({"old_password": ["Your current password is not right."]}, status=400)
        try:
            run_password_validators(s.validated_data["new_password"], user)
        except Exception as exc:
            return Response({"new_password": getattr(exc, "detail", [str(exc)])}, status=400)
        user.set_password(s.validated_data["new_password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Password updated."})


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_scope = "auth"

    def post(self, request):
        s = PasswordResetRequestSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        form = PasswordResetForm({"email": s.validated_data["email"]})
        if form.is_valid():
            try:
                form.save(
                    domain_override="localhost",  # unused: the link is built from frontend_url
                    subject_template_name="users/emails/password_reset_subject.txt",
                    email_template_name="users/emails/password_reset_email.txt",
                    extra_email_context={
                        "frontend_url": getattr(
                            settings, "FRONTEND_URL", "http://localhost:5173"
                        ).rstrip("/")
                    },
                )
            except Exception:  # SMTP down etc.: log it, but never reveal which emails exist
                log.exception("Password reset email failed")
        # Same answer whether or not the email exists, so accounts cannot be probed.
        return Response({"detail": "If that email belongs to an account, a reset link is on its way."})


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_scope = "auth"

    def post(self, request):
        s = PasswordResetConfirmSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d = s.validated_data
        try:
            user = User.objects.get(pk=force_str(urlsafe_base64_decode(d["uid"])))
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            user = None
        if user is None or not default_token_generator.check_token(user, d["token"]):
            return Response({"detail": "This reset link is invalid or has already been used."}, status=400)
        try:
            run_password_validators(d["new_password"], user)
        except Exception as exc:
            return Response({"new_password": getattr(exc, "detail", [str(exc)])}, status=400)
        user.set_password(d["new_password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Password changed. You can sign in now."})


# ---------- public ----------

class StatsView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({
            "ngo_count": User.objects.filter(role=User.Role.NGO, is_verified=True).count(),
            "volunteer_count": User.objects.filter(role=User.Role.VOLUNTEER, is_active=True).count(),
            # meals_saved / clothes_given arrive with the donations app
        })


class SubscribeView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_scope = "auth"

    def post(self, request):
        s = SubscribeSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        _, created = Subscriber.objects.get_or_create(email=s.validated_data["email"].lower())
        return Response({"detail": "You are on the list." if created else "That email is already subscribed."})


# ---------- admin dashboard ----------

class AdminOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        active = User.objects.filter(is_active=True, is_staff=False)
        pending = active.filter(role=User.Role.NGO, is_verified=False).order_by("date_joined")
        return Response({
            "counts": {
                "donors": active.filter(role=User.Role.DONOR).count(),
                "ngos": active.filter(role=User.Role.NGO, is_verified=True).count(),
                "volunteers": active.filter(role=User.Role.VOLUNTEER).count(),
                "pending_ngos": pending.count(),
            },
            "pending_ngos": UserSerializer(pending[:50], many=True).data,
        })


class VerifyNgoView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        try:
            ngo = User.objects.get(pk=pk, role=User.Role.NGO)
        except User.DoesNotExist:
            return Response({"detail": "NGO not found."}, status=404)
        ngo.is_verified = True
        ngo.save(update_fields=["is_verified"])
        return Response(UserSerializer(ngo).data)


class AdminSessionView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        establish_session(
            request,
            request.user,
            backend="django.contrib.auth.backends.ModelBackend",
        )
        return Response({"detail": "Admin session established."})
