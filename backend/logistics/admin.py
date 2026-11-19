from django.contrib import admin

from .models import Delivery


@admin.register(Delivery)
class DeliveryAdmin(admin.ModelAdmin):
    list_display = ("donation", "ngo", "volunteer", "status", "picked_at", "delivered_at")
    list_filter = ("status",)
    search_fields = ("donation__title", "ngo__username", "volunteer__username")
