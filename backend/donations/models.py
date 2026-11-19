from django.db import models
from django.conf import settings

# Create your models here.

class Donation(models.Model):
    class DonorType(models.TextChoices):
        HOUSEHOLD = "household", "Household or individual"
        EVENT_HOST = "event_host", "Event host"
        INSTITUTION = "institution", "Institution"
        FOOD_BUSINESS = "food_business", "Food business"

    class Category(models.TextChoices):
        FOOD = "food", "Food"
        CLOTHES = "clothes", "Clothes"

    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        REQUESTED = "requested", "Requested"
        ACCEPTED = "accepted", "Accepted"
        PICKED_UP = "picked_up", "Picked up"
        DELIVERED = "delivered", "Delivered"
        EXPIRED = "expired", "Expired"

    donor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="donations")
    donor_type = models.CharField(
        max_length=20, choices=DonorType.choices, default=DonorType.HOUSEHOLD
    )
    category = models.CharField(max_length=10, choices=Category.choices)
    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    quantity = models.PositiveIntegerField()
    unit = models.CharField(max_length=20, default="items")  # kg, plates, pieces
    photo = models.ImageField(upload_to="donations/", blank=True, null=True)
    pickup_address = models.TextField()
    expiry_time = models.DateTimeField(null=True, blank=True)  # important for food
    food_safety_confirmed = models.BooleanField(default=False)
    cooked_at = models.DateTimeField(null=True, blank=True)
    event_details = models.TextField(blank=True)
    packing_details = models.TextField(blank=True)
    institution_name = models.CharField(max_length=150, blank=True)
    contact_person = models.CharField(max_length=150, blank=True)
    fssai_number = models.CharField(max_length=14, blank=True)
    clothes_clean_folded = models.BooleanField(default=False)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.AVAILABLE)
    created_at = models.DateTimeField(auto_now_add=True)
