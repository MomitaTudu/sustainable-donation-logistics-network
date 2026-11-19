from django.db import transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from donations.models import Donation
from .models import Delivery
from .serializers import DeliverySerializer


class DeliveryListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        deliveries = Delivery.objects.select_related(
            "donation", "donation__donor", "ngo", "volunteer"
        ).order_by("-id")
        if request.user.is_staff:
            pass
        elif request.user.role == request.user.Role.NGO:
            deliveries = deliveries.filter(ngo=request.user)
        elif request.user.role == request.user.Role.VOLUNTEER:
            deliveries = deliveries.filter(
                volunteer=request.user
            ) | deliveries.filter(volunteer__isnull=True)
        elif request.user.role == request.user.Role.DONOR:
            deliveries = deliveries.filter(donation__donor=request.user)
        else:
            return Response([], status=status.HTTP_200_OK)
        return Response(
            DeliverySerializer(
                deliveries.distinct(),
                many=True,
                context={"request": request},
            ).data
        )


class ClaimDeliveryView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != request.user.Role.VOLUNTEER:
            return Response(
                {"detail": "Only volunteers can accept deliveries."},
                status=status.HTTP_403_FORBIDDEN,
            )
        with transaction.atomic():
            try:
                delivery = (
                    Delivery.objects.select_for_update()
                    .select_related("donation", "ngo")
                    .get(pk=pk)
                )
            except Delivery.DoesNotExist:
                return Response(
                    {"detail": "Delivery not found."}, status=status.HTTP_404_NOT_FOUND
                )
            if delivery.volunteer_id is not None:
                return Response(
                    {"detail": "This delivery has already been accepted."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if delivery.status != Delivery.Status.ASSIGNED:
                return Response(
                    {"detail": "This delivery is not available."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            delivery.volunteer = request.user
            delivery.save(update_fields=["volunteer"])
        return Response(DeliverySerializer(delivery).data)


class DeliveryStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != request.user.Role.VOLUNTEER:
            return Response(
                {"detail": "Only volunteers can update delivery status."},
                status=status.HTTP_403_FORBIDDEN,
            )
        new_status = request.data.get("status")
        transitions = {
            Delivery.Status.ASSIGNED: Delivery.Status.PICKED_UP,
            Delivery.Status.PICKED_UP: Delivery.Status.DELIVERED,
        }

        with transaction.atomic():
            try:
                delivery = (
                    Delivery.objects.select_for_update()
                    .select_related("donation", "ngo")
                    .get(pk=pk)
                )
            except Delivery.DoesNotExist:
                return Response(
                    {"detail": "Delivery not found."}, status=status.HTTP_404_NOT_FOUND
                )
            if delivery.volunteer_id != request.user.id:
                return Response(
                    {"detail": "This delivery is assigned to another volunteer."},
                    status=status.HTTP_403_FORBIDDEN,
                )
            if transitions.get(delivery.status) != new_status:
                return Response(
                    {"detail": "Invalid delivery status transition."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            delivery.status = new_status
            update_fields = ["status"]
            if new_status == Delivery.Status.PICKED_UP:
                delivery.picked_at = timezone.now()
                delivery.donation.status = Donation.Status.PICKED_UP
                delivery.donation.save(update_fields=["status"])
                update_fields.append("picked_at")
            else:
                delivery.delivered_at = timezone.now()
                delivery.donation.status = Donation.Status.DELIVERED
                delivery.donation.save(update_fields=["status"])
                update_fields.append("delivered_at")
            delivery.save(update_fields=update_fields)
        return Response(DeliverySerializer(delivery).data)
