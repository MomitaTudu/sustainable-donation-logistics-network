import logging
from pathlib import Path

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.http import FileResponse, Http404
from django.urls import path, reverse
from django.utils.html import format_html

from .models import Subscriber, User

# Register your models here.

log = logging.getLogger(__name__)


@admin.action(description="Verify selected NGOs")
def verify_ngos(modeladmin, request, queryset):
    queryset.filter(role=User.Role.NGO).update(is_verified=True)


@admin.action(description="Verify selected donors")
def verify_donors(modeladmin, request, queryset):
    queryset.filter(role=User.Role.DONOR).update(is_verified=True)

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ("username", "email", "account_type", "organization_name", "city", "is_verified", "is_active")
    list_filter = ("role", "is_verified", "is_active", "city")
    search_fields = ("username", "email", "phone", "organization_name")
    actions = [verify_ngos, verify_donors]
    fieldsets = UserAdmin.fieldsets + (
        ("Donation network", {"fields": ("role", "donor_type", "phone", "organization_name", "city",
                                         "address", "latitude", "longitude", "is_verified")}),
        ("Organisation application", {"fields": (
            "organization_type", "registration_number", "registration_authority",
            "pan", "ngo_darpan_id", "fssai_number", "registration_certificate_link",
        )}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {"fields": ("email", "role", "phone")}),
    )
    readonly_fields = ("registration_certificate_link",)

    @admin.display(description="Account type")
    def account_type(self, obj):
        if obj.is_superuser:
            return "Django superuser"
        if obj.is_staff:
            return "Django admin staff"
        return obj.get_role_display()

    def get_urls(self):
        custom_urls = [
            path(
                "<path:object_id>/registration-certificate/",
                self.admin_site.admin_view(self.download_registration_certificate),
                name="accounts_user_registration_certificate",
            )
        ]
        return custom_urls + super().get_urls()

    @admin.display(description="Registration certificate")
    def registration_certificate_link(self, obj):
        if not obj or not obj.registration_certificate:
            return "No document submitted"
        url = reverse(
            "admin:accounts_user_registration_certificate", args=[obj.pk]
        )
        return format_html('<a href="{}">Download private document</a>', url)

    def download_registration_certificate(self, request, object_id):
        user = self.get_object(request, object_id)
        if not user or user.role != User.Role.NGO or not user.registration_certificate:
            raise Http404("Registration document not found.")
        try:
            document = user.registration_certificate.open("rb")
        except OSError:
            log.exception("Unable to open registration document for NGO user %s", user.pk)
            raise Http404("Registration document is unavailable.")
        return FileResponse(
            document,
            as_attachment=True,
            filename=Path(user.registration_certificate.name).name,
            content_type="application/octet-stream",
        )


admin.site.register(Subscriber)
