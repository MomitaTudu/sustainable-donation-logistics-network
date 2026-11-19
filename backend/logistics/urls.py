from django.urls import path

from .views import ClaimDeliveryView, DeliveryListView, DeliveryStatusView

urlpatterns = [
    path("deliveries/", DeliveryListView.as_view(), name="delivery-list"),
    path("deliveries/<int:pk>/claim/", ClaimDeliveryView.as_view(), name="delivery-claim"),
    path(
        "deliveries/<int:pk>/status/",
        DeliveryStatusView.as_view(),
        name="delivery-status",
    ),
]
