# from django.test import TestCase

import re
import tempfile

from django.core import mail
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework.test import APITestCase

from .models import User

# Create your tests here.

PW = "Str0ng!Pass#9"
REG = {
    "username": "asha",
    "first_name": "Asha",
    "email": "Asha@X.org",
    "role": "donor",
    "is_over_18": True,
    "password": PW,
}


class AuthApiTests(APITestCase):
    def setUp(self):
        cache.clear()  # reset throttle counters
        self.media_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.media_dir.cleanup)
        media_settings = override_settings(MEDIA_ROOT=self.media_dir.name)
        media_settings.enable()
        self.addCleanup(media_settings.disable)

    def register(self, **extra):
        payload = {**REG, **extra}
        if payload["role"] == "donor" and "phone" not in extra:
            payload["phone"] = f"9{User.objects.count():09d}"
        return self.client.post("/api/auth/register/", payload, format="json")

    def test_register_returns_tokens_and_user(self):
        r = self.register(phone="+91 98765-43210", is_over_18=True)
        self.assertEqual(r.status_code, 201)
        self.assertIn("access", r.data); self.assertIn("refresh", r.data)
        self.assertEqual(r.data["user"]["email"], "asha@x.org")
        self.assertEqual(User.objects.get(username="asha").phone, "+919876543210")

    def test_donor_registration_requires_phone_and_age_confirmation(self):
        response = self.register(phone="", is_over_18=False)
        self.assertEqual(response.status_code, 400)
        self.assertIn("phone", response.data)
        self.assertIn("is_over_18", response.data)

    def test_volunteer_registration_requires_contact_and_conduct_agreement(self):
        response = self.register(role="volunteer")
        self.assertEqual(response.status_code, 400)
        for field in (
            "phone",
            "city",
            "address",
            "code_of_conduct_accepted",
        ):
            self.assertIn(field, response.data)

    def test_volunteer_registration_saves_contact_and_attestations(self):
        response = self.register(
            role="volunteer",
            last_name="Kumar",
            phone="+919876543210",
            city="Chennai",
            address="12 Service Road",
            is_over_18=False,
            code_of_conduct_accepted=True,
        )
        self.assertEqual(response.status_code, 201, response.data)
        volunteer = User.objects.get(username="asha")
        self.assertEqual(volunteer.last_name, "Kumar")
        self.assertTrue(volunteer.code_of_conduct_accepted)

    def test_regular_registration_cannot_skip_ngo_application(self):
        response = self.register(role="ngo", organization_name="Hope Trust")
        self.assertEqual(response.status_code, 400)
        self.assertIn("role", response.data)

    def register_ngo(self, **extra):
        payload = {
            "username": "hope-trust",
            "first_name": "Asha",
            "email": "asha@hope.org",
            "phone": "+919876543210",
            "organization_name": "Hope Trust",
            "organization_type": "trust",
            "registration_number": "TR/2024/123",
            "registration_authority": "District Registrar",
            "pan": "abcde1234f",
            "ngo_darpan_id": "",
            "fssai_number": "",
            "city": "Chennai",
            "address": "12 Service Road",
            "password": PW,
            "registration_certificate": SimpleUploadedFile(
                "trust-certificate.pdf",
                b"%PDF-1.4\nregistration record\n",
                content_type="application/pdf",
            ),
        }
        if extra.get("registration_certificate", "missing") is None:
            payload.pop("registration_certificate")
        payload.update({
            key: value for key, value in extra.items()
            if not (key == "registration_certificate" and value is None)
        })
        return self.client.post("/api/auth/register/ngo/", payload, format="multipart")

    def test_ngo_application_saves_registration_and_starts_unverified(self):
        response = self.register_ngo()
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(response.data["user"]["role"], "ngo")
        self.assertFalse(response.data["user"]["is_verified"])
        self.assertEqual(response.data["user"]["pan"], "ABCDE1234F")
        self.assertEqual(response.data["user"]["organization_type"], "trust")
        user = User.objects.get(username="hope-trust")
        self.assertTrue(user.registration_certificate)
        self.assertNotIn("trust-certificate", user.registration_certificate.name)

    def test_ngo_application_rejects_mismatched_certificate_and_pan(self):
        bad_document = SimpleUploadedFile(
            "certificate.pdf", b"not a PDF", content_type="application/pdf"
        )
        response = self.register_ngo(registration_certificate=bad_document)
        self.assertEqual(response.status_code, 400)
        self.assertIn("registration_certificate", response.data)

        response = self.register_ngo(username="hope-2", email="asha2@hope.org", pan="BAD")
        self.assertEqual(response.status_code, 400)
        self.assertIn("pan", response.data)

    def test_ngo_application_requires_certificate(self):
        response = self.register_ngo(registration_certificate=None)
        self.assertEqual(response.status_code, 400)
        self.assertIn("registration_certificate", response.data)

    def test_registration_certificate_download_is_staff_only(self):
        self.register_ngo()
        ngo = User.objects.get(username="hope-trust")
        url = f"/admin/accounts/user/{ngo.pk}/registration-certificate/"
        self.assertEqual(self.client.get(url).status_code, 302)

        reviewer = User.objects.create_superuser("reviewer", "reviewer@example.org", PW)
        self.client.force_login(reviewer)
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/octet-stream")
        self.assertIn(b"%PDF-", b"".join(response.streaming_content))

    def test_duplicates_rejected_case_insensitively(self):
        self.register(phone="9876543210")
        self.assertIn("email", self.register(username="other", phone="9111111111").data)
        self.assertIn("username", self.register(username="ASHA", email="n@x.org").data)
        self.assertIn("phone", self.register(username="o2", email="o2@x.org", phone="9876543210").data)

    def test_weak_password_rejected(self):
        self.assertIn("password", self.register(password="12345678").data)

    def test_cannot_register_as_admin(self):
        self.assertEqual(self.register(role="admin").status_code, 400)

    def test_login_by_username_email_and_phone(self):
        self.register(phone="9876543210")
        for ident in ["asha", "ASHA@x.org", "98765 43210"]:
            r = self.client.post("/api/auth/login/", {"username": ident, "password": PW}, format="json")
            self.assertEqual(r.status_code, 200, ident)
            self.assertEqual(r.data["user"]["role"], "donor")
        bad = self.client.post("/api/auth/login/", {"username": "asha", "password": "nope"}, format="json")
        self.assertEqual(bad.status_code, 401)

    def test_me_requires_login_and_cannot_change_role(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
        access = self.register().data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        r = self.client.patch("/api/auth/me/", {"city": "Chennai", "role": "ngo", "is_verified": True}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["city"], "Chennai")
        self.assertEqual(r.data["role"], "donor")
        self.assertFalse(r.data["is_verified"])

    def test_profile_email_must_stay_unique(self):
        self.register()
        other = self.register(username="b", email="b@x.org").data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {other}")
        r = self.client.patch("/api/auth/me/", {"email": "ASHA@x.org"}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_refresh_rotates_and_logout_blacklists(self):
        refresh = self.register().data["refresh"]
        r = self.client.post("/api/auth/refresh/", {"refresh": refresh}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.client.post("/api/auth/refresh/", {"refresh": refresh}, format="json").status_code, 401)
        self.client.post("/api/auth/logout/", {"refresh": r.data["refresh"]}, format="json")
        self.assertEqual(self.client.post("/api/auth/refresh/", {"refresh": r.data["refresh"]}, format="json").status_code, 401)

    def test_password_change(self):
        access = self.register().data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        url = "/api/auth/password-change/"
        self.assertEqual(self.client.post(url, {"old_password": "x", "new_password": "N3w!Passw0rd#2"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(url, {"old_password": PW, "new_password": "123"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(url, {"old_password": PW, "new_password": "N3w!Passw0rd#2"}, format="json").status_code, 200)
        self.assertTrue(User.objects.get(username="asha").check_password("N3w!Passw0rd#2"))

    def test_password_reset_flow(self):
        self.register()
        # unknown email: same answer, no mail
        r = self.client.post("/api/auth/password-reset/", {"email": "nobody@x.org"}, format="json")
        self.assertEqual(r.status_code, 200); self.assertEqual(len(mail.outbox), 0)
        r = self.client.post("/api/auth/password-reset/", {"email": "asha@x.org"}, format="json")
        self.assertEqual(len(mail.outbox), 1)
        m = re.search(r"http://localhost:5173/reset/(\S+?)/(\S+)", mail.outbox[0].body)
        uid, token = m.group(1), m.group(2)
        url = "/api/auth/password-reset/confirm/"
        self.assertEqual(self.client.post(url, {"uid": uid, "token": "bad", "new_password": "N3w!Passw0rd#2"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(url, {"uid": uid, "token": token, "new_password": "123"}, format="json").status_code, 400)
        self.assertEqual(self.client.post(url, {"uid": uid, "token": token, "new_password": "N3w!Passw0rd#2"}, format="json").status_code, 200)
        # link is single-use
        self.assertEqual(self.client.post(url, {"uid": uid, "token": token, "new_password": "An0ther!Pass#3"}, format="json").status_code, 400)
        self.assertEqual(self.client.post("/api/auth/login/", {"username": "asha", "password": "N3w!Passw0rd#2"}, format="json").status_code, 200)

    def test_stats_and_subscribe_are_public(self):
        self.assertEqual(self.client.get("/api/stats/").status_code, 200)
        self.assertEqual(self.client.post("/api/subscribe/", {"email": "n@x.com"}, format="json").status_code, 200)
        self.assertEqual(self.client.post("/api/subscribe/", {"email": "bad"}, format="json").status_code, 400)

    def test_admin_token_can_establish_django_admin_session(self):
        admin_user = User.objects.create_superuser("session-admin", "session-admin@example.org", PW)
        token_response = self.client.post(
            "/api/auth/login/",
            {"username": admin_user.username, "password": PW},
            format="json",
        )
        self.assertEqual(token_response.status_code, 200)
        self.client.credentials(
            HTTP_AUTHORIZATION="Bearer " + token_response.data["access"]
        )

        response = self.client.post("/api/admin/session/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(str(self.client.session["_auth_user_id"]), str(admin_user.pk))
        self.assertEqual(self.client.get("/admin/").status_code, 200)

    def test_admin_can_verify_ngos_others_cannot(self):
        ngo = self.register_ngo().data
        ngo_id, ngo_token = ngo["user"]["id"], ngo["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {ngo_token}")
        self.assertEqual(self.client.get("/api/admin/overview/").status_code, 403)
        self.assertEqual(self.client.post(f"/api/admin/ngos/{ngo_id}/verify/").status_code, 403)

        User.objects.create_superuser("boss", "boss@x.org", PW)
        t = self.client.post("/api/auth/login/", {"username": "boss", "password": PW}, format="json").data
        self.assertEqual(t["user"]["role"], "admin")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {t['access']}")
        self.assertEqual(self.client.get("/api/admin/overview/").data["counts"]["pending_ngos"], 1)
        self.assertEqual(self.client.post(f"/api/admin/ngos/{ngo_id}/verify/").status_code, 200)
        self.assertEqual(self.client.get("/api/admin/overview/").data["counts"]["pending_ngos"], 0)
        self.assertEqual(self.client.get("/api/stats/").data["ngo_count"], 1)
