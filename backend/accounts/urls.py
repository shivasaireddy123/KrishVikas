from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    FarmerRegistrationView,
    OfficerRegistrationView,
    LoginView,
    LogoutView,
    ProfileView,
    ForgotPasswordView,
    ResetPasswordView,
    EmailVerificationView,
    ResendVerificationView,
    ChangePasswordView,
    AdminDashboardOverviewView,
    AdminFarmersListView
)

urlpatterns = [
    # Registration & Auth
    path('register/farmer/', FarmerRegistrationView.as_view(), name='register-farmer'),
    path('register/officer/', OfficerRegistrationView.as_view(), name='register-officer'),
    path('login/', LoginView.as_view(), name='auth-login'),
    path('logout/', LogoutView.as_view(), name='auth-logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),

    # Profile & Password management
    path('profile/', ProfileView.as_view(), name='user-profile'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot-password'),
    path('reset-password/', ResetPasswordView.as_view(), name='reset-password'),
    path('verify-email/', EmailVerificationView.as_view(), name='verify-email'),
    path('resend-verification/', ResendVerificationView.as_view(), name='resend-verification'),

    # Officer & Admin management
    path('admin/overview/', AdminDashboardOverviewView.as_view(), name='admin-overview'),
    path('admin/farmers/', AdminFarmersListView.as_view(), name='admin-farmers-list'),
    path('admin/farmers/<int:pk>/', AdminFarmersListView.as_view(), name='admin-farmers-detail'),
]
