from django.db import models
from django.conf import settings
from donations.models import Donation

class Delivery(models.Model):
    class Status(models.TextChoices):
        ASSIGNED = "assigned", "Assigned"
        PICKED_UP = "picked_up", "Picked up"
        DELIVERED = "delivered", "Delivered"

    donation = models.OneToOneField(Donation, on_delete=models.CASCADE)
    ngo = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="received")
    volunteer = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, blank=True,
                                  on_delete=models.SET_NULL, related_name="deliveries")
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.ASSIGNED)
    picked_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
