from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from logistics.models import Delivery
from .models import Donation


class DonationApiTests(APITestCase):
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
        self.unverified_ngo = User.objects.create_user(
            username="pending-ngo",
            email="pending@example.org",
            password="StrongPass123!",
            role=User.Role.NGO,
        )
        self.volunteer = User.objects.create_user(
            username="volunteer",
            email="volunteer@example.org",
            password="StrongPass123!",
            role=User.Role.VOLUNTEER,
        )
        self.donation = Donation.objects.create(
            donor=self.donor,
            category=Donation.Category.FOOD,
            title="Fresh meals",
            quantity=10,
            unit="plates",
            pickup_address="10 Main Street",
            expiry_time=timezone.now() + timedelta(days=1),
        )

    def test_donor_can_create_and_only_sees_own_donations(self):
        self.client.force_authenticate(self.donor)
        response = self.client.post(
            "/api/donations/",
            {
                "category": "clothes",
                "title": "Warm coats",
                "quantity": 3,
                "pickup_address": "20 Main Street",
                "clothes_clean_folded": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["donor"], self.donor.pk)
        self.assertEqual(response.data["status"], Donation.Status.AVAILABLE)
        self.assertEqual(len(self.client.get("/api/donations/").data), 2)

    def test_food_and_clothing_require_their_safety_details(self):
        self.client.force_authenticate(self.donor)
        base_payload = {
            "category": "food",
            "title": "Fresh meals",
            "quantity": 10,
            "pickup_address": "20 Main Street",
        }
        response = self.client.post("/api/donations/", base_payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("food_safety_confirmed", response.data)
        self.assertIn("cooked_at", response.data)
        self.assertIn("expiry_time", response.data)

        response = self.client.post(
            "/api/donations/",
            {
                **base_payload,
                "food_safety_confirmed": True,
                "cooked_at": timezone.now().isoformat(),
                "expiry_time": (timezone.now() + timedelta(days=1)).isoformat(),
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)

    def test_fssai_is_only_required_for_food_business_food_donations(self):
        self.client.force_authenticate(self.donor)
        payload = {
            "donor_type": "food_business",
            "category": "food",
            "title": "Bakery surplus",
            "quantity": 5,
            "pickup_address": "20 Main Street",
        }
        response = self.client.post("/api/donations/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("fssai_number", response.data)

        response = self.client.post(
            "/api/donations/",
            {**payload, "fssai_number": "12345678901234"},
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)

        response = self.client.post(
            "/api/donations/",
            {
                **payload,
                "category": "clothes",
                "clothes_clean_folded": True,
            },
            format="json",
        )
        self.assertEqual(response.status_code, 201, response.data)

    def test_event_and_institution_donations_require_documented_details(self):
        self.client.force_authenticate(self.donor)
        event_payload = {
            "donor_type": "event_host",
            "category": "food",
            "title": "Event leftovers",
            "quantity": 20,
            "pickup_address": "20 Main Street",
        }
        response = self.client.post("/api/donations/", event_payload, format="json")
        self.assertEqual(response.status_code, 400)
        for field in ("cooked_at", "event_details", "packing_details"):
            self.assertIn(field, response.data)

        institution_payload = {
            **event_payload,
            "donor_type": "institution",
            "institution_name": "Community School",
            "contact_person": "Asha",
        }
        response = self.client.post(
            "/api/donations/", institution_payload, format="json"
        )
        self.assertEqual(response.status_code, 201, response.data)

    def test_verified_ngo_claim_creates_delivery_and_unverified_ngo_cannot(self):
        self.client.force_authenticate(self.unverified_ngo)
        self.assertEqual(len(self.client.get("/api/donations/").data), 0)
        self.assertEqual(
            self.client.post(f"/api/donations/{self.donation.pk}/claim/").status_code,
            403,
        )

        self.client.force_authenticate(self.ngo)
        response = self.client.post(f"/api/donations/{self.donation.pk}/claim/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], Donation.Status.ACCEPTED)
        self.assertEqual(
            Delivery.objects.get(donation=self.donation).ngo_id, self.ngo.pk
        )
        self.assertEqual(
            self.client.post(f"/api/donations/{self.donation.pk}/claim/").status_code,
            400,
        )

    def test_expired_donations_are_hidden_and_cannot_be_claimed(self):
        self.donation.expiry_time = timezone.now() - timedelta(seconds=1)
        self.donation.save(update_fields=["expiry_time"])
        self.client.force_authenticate(self.ngo)
        self.assertEqual(len(self.client.get("/api/donations/").data), 0)
        self.assertEqual(
            self.client.post(f"/api/donations/{self.donation.pk}/claim/").status_code,
            400,
        )
        self.donation.refresh_from_db()
        self.assertEqual(self.donation.status, Donation.Status.EXPIRED)
