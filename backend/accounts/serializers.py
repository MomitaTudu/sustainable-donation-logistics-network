from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.text import slugify
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from uuid import uuid4

from .backends import UsernameEmailPhoneBackend
from .models import phone_validator, validate_registration_certificate
from .utils import normalize_phone

User = get_user_model()


def run_password_validators(password, user=None):
    try:
        validate_password(password, user)
    except DjangoValidationError as exc:
        raise serializers.ValidationError(list(exc.messages))


def ensure_username(data):
    if data.get("username", "").strip():
        return
    base = slugify(data.get("email", "").split("@", 1)[0])[:130] or "member"
    candidate = f"{base}-{uuid4().hex[:8]}"
    while User.objects.filter(username__iexact=candidate).exists():
        candidate = f"{base[:130]}-{uuid4().hex[:8]}"
    data["username"] = candidate


class EmailPhoneMixin:
    """Shared, case-insensitive uniqueness checks for email and phone."""

    def validate_email(self, value):
        value = value.strip().lower()
        pk = getattr(self.instance, "pk", None)
        if User.objects.filter(email__iexact=value).exclude(pk=pk).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate_phone(self, value):
        phone = normalize_phone(value)
        if not phone:
            return None
        try:
            phone_validator(phone)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages)
        pk = getattr(self.instance, "pk", None)
        if User.objects.filter(phone=phone).exclude(pk=pk).exists():
            raise serializers.ValidationError("An account with this phone number already exists.")
        return phone


class UserSerializer(EmailPhoneMixin, serializers.ModelSerializer):
    """What the frontend sees about a user. `role` is read-only: nobody can promote themselves."""

    role = serializers.SerializerMethodField()
    has_registration_certificate = serializers.SerializerMethodField()
    email = serializers.EmailField()
    phone = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=20)

    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name", "phone", "role",
                  "donor_type", "organization_name", "organization_type", "registration_number",
                  "registration_authority", "pan", "ngo_darpan_id", "fssai_number",
                  "city", "address", "is_over_18", "code_of_conduct_accepted",
                  "has_registration_certificate", "is_verified", "display_name")
        read_only_fields = ("id", "username", "is_verified", "display_name")

    def get_role(self, obj):
        return "admin" if obj.is_staff else obj.role

    def get_has_registration_certificate(self, obj):
        return bool(obj.registration_certificate)


class RegisterSerializer(EmailPhoneMixin, serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    username = serializers.CharField(required=False, allow_blank=True, max_length=150)
    role = serializers.ChoiceField(choices=User.Role.choices)
    donor_type = serializers.ChoiceField(choices=User.DonorType.choices, required=False, allow_blank=True)
    email = serializers.EmailField()
    phone = serializers.CharField(required=False, allow_blank=True, allow_null=True, max_length=20)
    first_name = serializers.CharField(required=False, allow_blank=True, max_length=150)
    last_name = serializers.CharField(required=False, allow_blank=True, max_length=150)
    address = serializers.CharField(required=False, allow_blank=True)
    is_over_18 = serializers.BooleanField(required=False)
    code_of_conduct_accepted = serializers.BooleanField(required=False)
    profile_image = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = User
        fields = ("username", "first_name", "last_name", "email", "phone", "role", "donor_type",
                  "organization_name", "fssai_number", "city", "address", "is_over_18",
                  "code_of_conduct_accepted", "profile_image", "password")

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("This username is taken.")
        return value

    def validate(self, data):
        ensure_username(data)
        if data["role"] == User.Role.NGO:
            raise serializers.ValidationError(
                {"role": "NGOs must use the dedicated organisation application."}
            )
        if data.get("profile_image") and data["role"] != User.Role.VOLUNTEER:
            raise serializers.ValidationError(
                {"profile_image": "Profile photos are currently available for volunteers."}
            )
        if data["role"] == User.Role.VOLUNTEER:
            missing = {}
            for field in ("first_name", "last_name", "phone", "address"):
                if not data.get(field):
                    missing[field] = "This field is required for volunteer registration."
            if not data.get("code_of_conduct_accepted"):
                missing["code_of_conduct_accepted"] = (
                    "You must agree to the volunteer code of conduct."
                )
            if missing:
                raise serializers.ValidationError(missing)
        elif data["role"] == User.Role.DONOR:
            missing = {}
            donor_type = data.get("donor_type")
            if not donor_type:
                missing["donor_type"] = "Please choose what kind of donor you are."
            elif donor_type in (User.DonorType.HOUSEHOLD, User.DonorType.EVENT_HOST):
                if not data.get("first_name"):
                    missing["first_name"] = "Enter your name."
            elif donor_type == User.DonorType.INSTITUTION:
                if not data.get("organization_name"):
                    missing["organization_name"] = "Enter the organisation name."
            elif donor_type == User.DonorType.FOOD_BUSINESS:
                if not data.get("fssai_number"):
                    missing["fssai_number"] = "Enter a 14-digit FSSAI number."
            if not data.get("phone"):
                missing["phone"] = "A working phone number is required for donors."
            if donor_type == User.DonorType.HOUSEHOLD and not data.get("is_over_18"):
                missing["is_over_18"] = "You must confirm that you are 18 or older."
            if missing:
                raise serializers.ValidationError(missing)
        validate_registration_password(data)
        return data

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


def validate_registration_password(data):
    candidate = User(
        username=data["username"],
        email=data["email"],
        first_name=data.get("first_name", ""),
    )
    try:
        run_password_validators(data["password"], candidate)
    except serializers.ValidationError as exc:
        raise serializers.ValidationError({"password": exc.detail})


class NgoRegisterSerializer(RegisterSerializer):
    role = serializers.HiddenField(default=User.Role.NGO)
    organization_type = serializers.ChoiceField(choices=User.OrganizationType.choices)
    registration_number = serializers.CharField(max_length=100)
    registration_authority = serializers.CharField(max_length=150)
    pan = serializers.CharField(max_length=10)
    ngo_darpan_id = serializers.CharField(required=False, allow_blank=True, max_length=100)
    fssai_number = serializers.CharField(required=False, allow_blank=True, max_length=14)
    phone = serializers.CharField(max_length=20, allow_blank=False)
    city = serializers.CharField(max_length=80)
    address = serializers.CharField()
    registration_certificate = serializers.FileField(
        write_only=True, validators=[validate_registration_certificate]
    )

    class Meta(RegisterSerializer.Meta):
        fields = (
            "username", "first_name", "email", "phone", "role",
            "organization_name", "organization_type", "registration_number",
            "registration_authority", "pan", "ngo_darpan_id", "fssai_number",
            "registration_certificate", "city", "address", "password",
        )

    def validate_pan(self, value):
        value = value.strip().upper()
        if len(value) != 10 or not value[:5].isalpha() or not value[5:9].isdigit() or not value[9].isalpha():
            raise serializers.ValidationError("Enter a valid 10-character organisation PAN.")
        if not value.isascii():
            raise serializers.ValidationError("Enter a valid 10-character organisation PAN.")
        return value

    def validate_fssai_number(self, value):
        if value and (len(value) != 14 or not value.isdigit()):
            raise serializers.ValidationError("Enter a 14-digit FSSAI number.")
        return value

    def validate(self, data):
        ensure_username(data)
        if not data.get("organization_name", "").strip():
            raise serializers.ValidationError(
                {"organization_name": "Enter the registered organisation name."}
            )
        validate_registration_password(data)
        return data


class LoginSerializer(TokenObtainPairSerializer):
    """The username API field accepts an email address or phone number."""

    def validate(self, attrs):
        self.user = UsernameEmailPhoneBackend().authenticate(
            self.context.get("request"),
            username=attrs.get(self.username_field),
            password=attrs.get("password"),
        )
        if self.user is None:
            raise AuthenticationFailed(
                self.error_messages["no_active_account"],
                code="no_active_account",
            )

        refresh = self.get_token(self.user)
        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": UserSerializer(self.user, context=self.context).data,
        }


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(trim_whitespace=False)


class PasswordChangeSerializer(serializers.Serializer):
    old_password = serializers.CharField(trim_whitespace=False)
    new_password = serializers.CharField(trim_whitespace=False)


class SubscribeSerializer(serializers.Serializer):
    email = serializers.EmailField()
