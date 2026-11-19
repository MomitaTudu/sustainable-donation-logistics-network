from django.urls import path

from .views import ClaimDonationView, DonationDetailView, DonationListCreateView

urlpatterns = [
    path("", DonationListCreateView.as_view(), name="donation-list"),
    path("<int:pk>/", DonationDetailView.as_view(), name="donation-detail"),
    path("<int:pk>/claim/", ClaimDonationView.as_view(), name="donation-claim"),
]
