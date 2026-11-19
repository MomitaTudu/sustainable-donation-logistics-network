from django.contrib import admin

from .models import Donation


@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "donor", "quantity", "unit", "status", "created_at")
    list_filter = ("category", "status", "created_at")
    search_fields = ("title", "donor__username", "donor__email", "pickup_address")
