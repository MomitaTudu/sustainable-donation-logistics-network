# from django.shortcuts import render

from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Donation
from .serializers import DonationSerializer


class DonationListCreateView(generics.ListCreateAPIView):
    serializer_class = DonationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        donations = Donation.objects.select_related("donor").order_by("-created_at")

        if user.role == user.Role.DONOR:
            return donations.filter(donor=user)
        if user.role == user.Role.NGO:
            if not user.is_verified:
                return donations.none()
            return donations.filter(
                Q(status=Donation.Status.AVAILABLE, expiry_time__isnull=True)
                | Q(status=Donation.Status.AVAILABLE, expiry_time__gt=timezone.now())
                | Q(delivery__ngo=user)
            ).distinct()
        if user.role == user.Role.VOLUNTEER:
            return donations.filter(delivery__volunteer=user)
        return donations.none()

    def create(self, request, *args, **kwargs):
        if request.user.role != request.user.Role.DONOR:
            return Response(
                {"detail": "Only donors can create donations."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if not request.user.is_verified:
            return Response(
                {"detail": "Your donor account must be verified by an administrator before you can post donations."},
                status=status.HTTP_403_FORBIDDEN,
            )
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(donor=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class DonationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DonationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == user.Role.DONOR:
            return Donation.objects.filter(donor=user)
        if user.role == user.Role.NGO and user.is_verified:
            return Donation.objects.filter(
                (
                    Q(status=Donation.Status.AVAILABLE, expiry_time__isnull=True)
                    | Q(
                        status=Donation.Status.AVAILABLE,
                        expiry_time__gt=timezone.now(),
                    )
                )
                | Q(delivery__ngo=user)
            ).distinct()
        if user.role == user.Role.VOLUNTEER:
            return Donation.objects.filter(delivery__volunteer=user)
        return Donation.objects.none()

    def update(self, request, *args, **kwargs):
        donation = self.get_object()
        if (
            request.user.role != request.user.Role.DONOR
            or donation.donor_id != request.user.id
        ):
            return Response(
                {"detail": "Only the donor can edit this donation."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if donation.status != Donation.Status.AVAILABLE:
            return Response(
                {"detail": "Only available donations can be edited."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        donation = self.get_object()
        if (
            request.user.role != request.user.Role.DONOR
            or donation.donor_id != request.user.id
        ):
            return Response(
                {"detail": "Only the donor can remove this donation."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if donation.status != Donation.Status.AVAILABLE:
            return Response(
                {"detail": "Only available donations can be removed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().destroy(request, *args, **kwargs)


class ClaimDonationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != request.user.Role.NGO or not request.user.is_verified:
            return Response(
                {"detail": "Only verified NGOs can claim donations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        with transaction.atomic():
            try:
                donation = Donation.objects.select_for_update().get(pk=pk)
            except Donation.DoesNotExist:
                return Response(
                    {"detail": "Donation not found."}, status=status.HTTP_404_NOT_FOUND
                )

            if donation.status != Donation.Status.AVAILABLE:
                return Response(
                    {"detail": "This donation is no longer available."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if donation.expiry_time and donation.expiry_time <= timezone.now():
                donation.status = Donation.Status.EXPIRED
                donation.save(update_fields=["status"])
                return Response(
                    {"detail": "This donation has expired."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            from logistics.models import Delivery

            donation.status = Donation.Status.ACCEPTED
            donation.save(update_fields=["status"])
            Delivery.objects.create(donation=donation, ngo=request.user)

        return Response(DonationSerializer(donation).data, status=status.HTTP_200_OK)
