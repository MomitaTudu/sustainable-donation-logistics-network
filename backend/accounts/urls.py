from django.urls import path

from . import views

urlpatterns = [
    path("auth/register/", views.RegisterView.as_view()),
    path("auth/register/ngo/", views.RegisterNgoView.as_view()),
    path("auth/login/", views.LoginView.as_view()),
    path("auth/refresh/", views.RefreshView.as_view()),
    path("auth/logout/", views.LogoutView.as_view()),
    path("auth/me/", views.MeView.as_view()),
    path("auth/password-reset/", views.PasswordResetRequestView.as_view()),
    path("auth/password-reset/confirm/", views.PasswordResetConfirmView.as_view()),
    path("auth/password-change/", views.PasswordChangeView.as_view()),

    path("stats/", views.StatsView.as_view()),
    path("subscribe/", views.SubscribeView.as_view()),

    path("admin/overview/", views.AdminOverviewView.as_view()),
    path("admin/ngos/<int:pk>/verify/", views.VerifyNgoView.as_view()),
    path("admin/session/", views.AdminSessionView.as_view()),
]
