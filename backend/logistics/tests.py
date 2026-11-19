from rest_framework.test import APITestCase

from accounts.models import User
from donations.models import Donation
from .models import Delivery
from .serializers import DeliverySerializer


class DeliveryApiTests(APITestCase):
    def setUp(self):
        self.donor = User.objects.create_user(
            username="donor",
            email="donor@example.org",
            password="StrongPass123!",
            role=User.Role.DONOR,
        )
        self.ngo = User.objects.create_user(
            username="ngo",
            email="ngo@example.org",
            password="StrongPass123!",
            role=User.Role.NGO,
            is_verified=True,
        )
        self.volunteer = User.objects.create_user(
            username="volunteer",
            email="volunteer@example.org",
            password="StrongPass123!",
            role=User.Role.VOLUNTEER,
        )
        self.other_volunteer = User.objects.create_user(
            username="other-volunteer",
            email="other@example.org",
            password="StrongPass123!",
            role=User.Role.VOLUNTEER,
        )
        self.donation = Donation.objects.create(
            donor=self.donor,
            category=Donation.Category.FOOD,
            title="Fresh meals",
            quantity=10,
            pickup_address="10 Main Street",
            status=Donation.Status.ACCEPTED,
        )
        self.delivery = Delivery.objects.create(
            donation=self.donation,
            ngo=self.ngo,
        )

    def test_volunteer_claims_and_completes_delivery_in_order(self):
        self.client.force_authenticate(self.volunteer)
        response = self.client.post(
            f"/api/logistics/deliveries/{self.delivery.pk}/claim/"
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["volunteer"], self.volunteer.pk)
        self.assertEqual(
            response.data["donation"]["pickup_address"], "10 Main Street"
        )

        response = self.client.post(
            f"/api/logistics/deliveries/{self.delivery.pk}/status/",
            {"status": Delivery.Status.DELIVERED},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

        response = self.client.post(
            f"/api/logistics/deliveries/{self.delivery.pk}/status/",
            {"status": Delivery.Status.PICKED_UP},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.data["picked_at"])
        self.donation.refresh_from_db()
        self.assertEqual(self.donation.status, Donation.Status.PICKED_UP)

        response = self.client.post(
            f"/api/logistics/deliveries/{self.delivery.pk}/status/",
            {"status": Delivery.Status.DELIVERED},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIsNotNone(response.data["delivered_at"])
        self.donation.refresh_from_db()
        self.assertEqual(self.donation.status, Donation.Status.DELIVERED)

    def test_delivery_visibility_is_role_scoped(self):
        self.client.force_authenticate(self.volunteer)
        open_delivery = self.client.get("/api/logistics/deliveries/").data[0]
        self.assertNotIn("pickup_address", open_delivery["donation"])
        self.assertNotIn(
            "pickup_address", DeliverySerializer(self.delivery).data["donation"]
        )
        self.assertEqual(
            self.client.post(
                f"/api/logistics/deliveries/{self.delivery.pk}/claim/"
            ).status_code,
            200,
        )

        self.client.force_authenticate(self.other_volunteer)
        self.assertEqual(len(self.client.get("/api/logistics/deliveries/").data), 0)
        self.assertEqual(
            self.client.post(
                f"/api/logistics/deliveries/{self.delivery.pk}/claim/"
            ).status_code,
            400,
        )

        self.client.force_authenticate(self.ngo)
        ngo_delivery = self.client.get("/api/logistics/deliveries/").data[0]
        self.assertEqual(ngo_delivery["donation"]["pickup_address"], "10 Main Street")

        self.client.force_authenticate(self.donor)
        donor_delivery = self.client.get("/api/logistics/deliveries/").data[0]
        self.assertEqual(donor_delivery["donation"]["pickup_address"], "10 Main Street")

    def test_assigned_volunteer_receives_pickup_address(self):
        self.delivery.volunteer = self.volunteer
        self.delivery.save(update_fields=["volunteer"])
        self.client.force_authenticate(self.volunteer)

        response = self.client.get("/api/logistics/deliveries/")

        self.assertEqual(
            response.data[0]["donation"]["pickup_address"], "10 Main Street"
        )
