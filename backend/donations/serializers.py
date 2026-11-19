from rest_framework import serializers

from .models import Donation


class DonationSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(source="donor.display_name", read_only=True)

    def validate_pickup_address(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Enter a pickup address before posting the donation.")
        return value

    def validate(self, attrs):
        donor_type = attrs.get(
            "donor_type", getattr(self.instance, "donor_type", Donation.DonorType.HOUSEHOLD)
        )
        category = attrs.get(
            "category", getattr(self.instance, "category", None)
        )
        errors = {}

        if category == Donation.Category.FOOD:
            if not attrs.get(
                "food_safety_confirmed",
                getattr(self.instance, "food_safety_confirmed", False),
            ):
                errors["food_safety_confirmed"] = (
                    "Confirm that the food was prepared and stored safely."
                )
            cooked_at = attrs.get("cooked_at", getattr(self.instance, "cooked_at", None))
            expiry_time = attrs.get(
                "expiry_time", getattr(self.instance, "expiry_time", None)
            )
            if donor_type == Donation.DonorType.HOUSEHOLD:
                if not cooked_at:
                    errors["cooked_at"] = "Enter when the food was made."
                if not expiry_time:
                    errors["expiry_time"] = "Enter the use-before date and time."
            elif donor_type == Donation.DonorType.EVENT_HOST:
                if not cooked_at:
                    errors["cooked_at"] = "Enter when the food was cooked."
                if not attrs.get(
                    "packing_details", getattr(self.instance, "packing_details", "")
                ).strip():
                    errors["packing_details"] = "Describe how the food is packed."
        elif category == Donation.Category.CLOTHES:
            if not attrs.get(
                "clothes_clean_folded",
                getattr(self.instance, "clothes_clean_folded", False),
            ):
                errors["clothes_clean_folded"] = (
                    "Confirm that donated clothes are clean and folded."
                )

        if errors:
            raise serializers.ValidationError(errors)
        return attrs

    def create(self, validated_data):
        donor = validated_data.get("donor")
        if (
            validated_data.get("category") == Donation.Category.FOOD
            and donor
            and donor.donor_type == donor.DonorType.FOOD_BUSINESS
        ):
            validated_data["fssai_number"] = donor.fssai_number
        return super().create(validated_data)

    class Meta:
        model = Donation
        fields = (
            "id",
            "donor",
            "donor_name",
            "donor_type",
            "category",
            "title",
            "description",
            "quantity",
            "unit",
            "photo",
            "pickup_address",
            "expiry_time",
            "food_safety_confirmed",
            "cooked_at",
            "event_details",
            "packing_details",
            "institution_name",
            "contact_person",
            "fssai_number",
            "clothes_clean_folded",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "donor", "donor_name", "status", "created_at")
