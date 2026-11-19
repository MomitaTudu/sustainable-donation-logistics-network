from rest_framework import serializers

from donations.serializers import DonationSerializer
from .models import Delivery


class DeliverySerializer(serializers.ModelSerializer):
    donation = DonationSerializer(read_only=True)
    ngo_name = serializers.CharField(source="ngo.display_name", read_only=True)
    volunteer_name = serializers.CharField(
        source="volunteer.display_name", read_only=True, allow_null=True
    )

    class Meta:
        model = Delivery
        fields = (
            "id",
            "donation",
            "ngo",
            "ngo_name",
            "volunteer",
            "volunteer_name",
            "status",
            "picked_at",
            "delivered_at",
        )
        read_only_fields = fields

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        if (
            (request is None or request.user.role == request.user.Role.VOLUNTEER)
            and instance.volunteer_id is None
        ):
            data["donation"].pop("pickup_address", None)
        return data
