from pathlib import Path
from uuid import uuid4

from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.utils import timezone

phone_validator = RegexValidator(
    r"^\d{10}$", "Enter a valid 10-digit mobile number."
)

pan_validator = RegexValidator(
    r"^[A-Z]{5}[0-9]{4}[A-Z]$",
    "Enter a valid 10-character organisation PAN.",
)


def validate_registration_certificate(file):
    max_size = 5 * 1024 * 1024
    if file.size > max_size:
        raise ValidationError("The registration document must be 5 MB or smaller.")

    extension = Path(file.name).suffix.lower()
    signatures = {
        ".pdf": b"%PDF-",
        ".jpg": b"\xff\xd8\xff",
        ".jpeg": b"\xff\xd8\xff",
        ".png": b"\x89PNG\r\n\x1a\n",
    }
    if extension not in signatures:
        raise ValidationError("Upload a PDF, JPG, JPEG, or PNG registration document.")

    file.seek(0)
    signature = file.read(len(signatures[extension]))
    file.seek(0)
    if signature != signatures[extension]:
        raise ValidationError("The document content does not match its file type.")


def ngo_certificate_upload_path(instance, filename):
    extension = Path(filename).suffix.lower()
    return f"ngo-registration-documents/{uuid4().hex}{extension}"


def validate_profile_image(file):
    if file.size > 5 * 1024 * 1024:
        raise ValidationError("The profile photo must be 5 MB or smaller.")
    extension = Path(file.name).suffix.lower()
    if extension not in {".jpg", ".jpeg", ".png", ".webp"}:
        raise ValidationError("Upload a JPG, PNG, or WEBP image.")


def volunteer_profile_upload_path(instance, filename):
    extension = Path(filename).suffix.lower()
    return f"volunteer-profile-images/{uuid4().hex}{extension}"


# Create your models here.
class User(AbstractUser):

    class Role(models.TextChoices):
        DONOR = "donor", "Donor (home, hotel, shop, caterer)"
        NGO = "ngo", "NGO or community group"
        VOLUNTEER = "volunteer", "Volunteer"

    class DonorType(models.TextChoices):
        HOUSEHOLD = "household", "Household or individual"
        EVENT_HOST = "event_host", "Event host"
        INSTITUTION = "institution", "Institution"
        FOOD_BUSINESS = "food_business", "Food business"

    class OrganizationType(models.TextChoices):
        TRUST = "trust", "Public charitable trust"
        SOCIETY = "society", "Registered society"
        SECTION_8 = "section_8", "Section 8 company"
        OTHER = "other", "Other registered entity"

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.DONOR)
    donor_type = models.CharField(max_length=20, choices=DonorType.choices, blank=True, default="")
    email = models.EmailField("email address", unique=True)
    phone = models.CharField(
        max_length=16, unique=True, null=True, blank=True, validators=[phone_validator]
    )
    organization_name = models.CharField(max_length=150, blank=True)
    organization_type = models.CharField(
        max_length=20, choices=OrganizationType.choices, blank=True
    )
    registration_number = models.CharField(max_length=100, blank=True)
    registration_authority = models.CharField(max_length=150, blank=True)
    pan = models.CharField(max_length=10, blank=True, validators=[pan_validator])
    ngo_darpan_id = models.CharField(max_length=100, blank=True)
    fssai_number = models.CharField(
        max_length=14,
        blank=True,
        validators=[RegexValidator(r"^\d{14}$", "Enter a 14-digit FSSAI number.")],
    )
    registration_certificate = models.FileField(
        upload_to=ngo_certificate_upload_path,
        blank=True,
        validators=[validate_registration_certificate],
    )
    profile_image = models.ImageField(
        upload_to=volunteer_profile_upload_path,
        blank=True,
        validators=[validate_profile_image],
    )
    city = models.CharField(max_length=80, blank=True)
    address = models.TextField(blank=True)
    is_over_18 = models.BooleanField(default=False)
    code_of_conduct_accepted = models.BooleanField(default=False)
    # Filled later by geocoding; needed for "nearest NGO / volunteer" matching.
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    # An admin ticks this after checking an NGO's registration documents.
    is_verified = models.BooleanField(default=False)

    @property
    def display_name(self):
        return self.organization_name or self.get_full_name() or self.username


class Subscriber(models.Model):
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


class RevokedRefreshToken(models.Model):
    jti = models.CharField(max_length=255, unique=True)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return self.jti
