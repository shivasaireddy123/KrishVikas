import json
import urllib.error
import urllib.request
import uuid
from datetime import timedelta
from urllib.parse import quote
from django.db import models
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from rest_framework import status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from .models import User, FarmerProfile, OfficerProfile
from .serializers import (
    UserSerializer,
    FarmerRegistrationSerializer,
    OfficerRegistrationSerializer,
    LoginSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
    EmailVerificationSerializer,
    ResendVerificationSerializer,
    ChangePasswordSerializer,
    ProfileUpdateSerializer,
    generate_verification_otp
)
from .permissions import IsOfficerOrAdmin


def _post_email_api(url, headers, payload):
    """Send an email payload over HTTPS port 443 (works when cloud hosts block SMTP)."""
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers=headers,
        method='POST',
    )
    timeout = getattr(settings, 'EMAIL_TIMEOUT', 15)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            if 200 <= resp.status < 300:
                return True, None
            return False, f"Email API returned HTTP {resp.status}"
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode('utf-8', errors='replace')[:300]
        return False, f"Email API HTTP {exc.code}: {detail or exc.reason}"
    except Exception as exc:
        return False, str(exc)


def _deliver_email(subject, message, recipient_email):
    """Deliver email via HTTPS API (Brevo/Resend) if configured, else Django email backend."""
    brevo_key = getattr(settings, 'BREVO_API_KEY', '')
    if brevo_key:
        ok, err = _post_email_api(
            'https://api.brevo.com/v3/smtp/email',
            {
                'api-key': brevo_key,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            {
                'sender': {'name': 'KrishiVikas', 'email': settings.DEFAULT_FROM_EMAIL},
                'to': [{'email': recipient_email}],
                'subject': subject,
                'textContent': message,
            },
        )
        return ok, 'api', err

    resend_key = getattr(settings, 'RESEND_API_KEY', '')
    if resend_key:
        ok, err = _post_email_api(
            'https://api.resend.com/emails',
            {
                'Authorization': f'Bearer {resend_key}',
                'Content-Type': 'application/json',
            },
            {
                'from': settings.DEFAULT_FROM_EMAIL,
                'to': [recipient_email],
                'subject': subject,
                'text': message,
            },
        )
        return ok, 'api', err

    is_smtp = 'smtp' in settings.EMAIL_BACKEND.lower()
    mode = 'smtp' if is_smtp else 'console'
    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[recipient_email],
            fail_silently=not is_smtp,
        )
        return True, mode, None
    except Exception as exc:
        return False, mode, str(exc)


def _send_verification_email(user, request=None):
    origin = (request.headers.get('Origin') if request else None) or getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
    verify_url = (
        f"{origin.rstrip('/')}/verify-email"
        f"?token={quote(str(user.email_verification_token))}&email={quote(user.email)}"
    )
    subject = "KrishiVikas - Your 6-Digit Email Verification OTP"
    message = (
        f"Hello {user.get_full_name() or user.username},\n\n"
        f"Your 6-digit KrishiVikas Email Verification OTP is:\n\n"
        f"    {user.email_verification_token}\n\n"
        f"Enter this 6-digit OTP on the Email Verification page to activate your account.\n"
        f"Or click the direct verification link below:\n{verify_url}\n"
    )
    sent_ok, delivery_mode, err_msg = _deliver_email(subject, message, user.email)
    return verify_url, sent_ok, delivery_mode, err_msg

class FarmerRegistrationView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = FarmerRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            _, sent_ok, delivery_mode, _ = _send_verification_email(user, request)
            refresh = RefreshToken.for_user(user)
            return Response({
                "message": (
                    f"Farmer registration successful! A 6-digit verification OTP has been sent to {user.email}."
                    if delivery_mode != 'console' and sent_ok
                    else "Farmer registration successful! Please verify your email using the 6-digit OTP."
                ),
                "user": UserSerializer(user).data,
                "email_sent": sent_ok,
                "delivery_mode": delivery_mode,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                }
            }, status=status.HTTP_201_CREATED)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class OfficerRegistrationView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = OfficerRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                "message": "Agricultural Officer registered successfully!",
                "user": UserSerializer(user).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                }
            }, status=status.HTTP_201_CREATED)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            return Response({
                "message": "Login successful.",
                "user": UserSerializer(user).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                }
            }, status=status.HTTP_200_OK)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({"message": "Logged out successfully."}, status=status.HTTP_200_OK)
        except Exception:
            return Response({"message": "Logged out (session cleared)."}, status=status.HTTP_200_OK)


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        serializer = ProfileUpdateSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Profile updated successfully.",
                "user": UserSerializer(user).data
            }, status=status.HTTP_200_OK)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class ForgotPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            user = User.objects.get(email__iexact=email)
            reset_token = str(uuid.uuid4())
            user.password_reset_token = reset_token
            user.password_reset_expires_at = timezone.now() + timedelta(hours=2)
            user.save()

            origin = request.headers.get('Origin') or getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
            reset_url = f"{origin.rstrip('/')}/reset-password?token={reset_token}"
            _deliver_email(
                subject="KrishiVikas - Password Reset Request",
                message=f"Hello {user.get_full_name() or user.username},\n\nClick the link below to reset your password:\n{reset_url}\n\nThis link is valid for 2 hours.",
                recipient_email=user.email,
            )

            return Response({
                "message": "Password reset instructions have been generated.",
                "reset_token": reset_token,
                "reset_url": reset_url
            }, status=status.HTTP_200_OK)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class ResetPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            new_password = serializer.validated_data['new_password']
            user.set_password(new_password)
            user.password_reset_token = None
            user.password_reset_expires_at = None
            user.save()
            return Response({"message": "Password reset successfully. You can now login."}, status=status.HTTP_200_OK)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class EmailVerificationView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = EmailVerificationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.user
            if user.is_email_verified:
                return Response({"message": "Your email address is already verified!"}, status=status.HTTP_200_OK)
            user.is_email_verified = True
            user.email_verification_token = None
            user.save(update_fields=['is_email_verified', 'email_verification_token'])
            return Response({"message": "Email verified successfully! Your account is active."}, status=status.HTTP_200_OK)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class ResendVerificationView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ResendVerificationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.user
            if not user.email_verification_token or len(str(user.email_verification_token)) != 6 or not str(user.email_verification_token).isdigit():
                user.email_verification_token = generate_verification_otp()
                user.save(update_fields=['email_verification_token'])
            _, sent_ok, delivery_mode, err_msg = _send_verification_email(user, request)

            if not sent_ok:
                lower_err = (err_msg or '').lower()
                is_network_blocked = any(
                    marker in lower_err
                    for marker in ('network is unreachable', 'errno 101', 'timed out', 'connection refused')
                )
                hint = (
                    "Outbound SMTP (port 587/465) is blocked or unreachable from this hosting environment (e.g. Render Free Tier). "
                    "Set BREVO_API_KEY or RESEND_API_KEY in your backend environment variables to send OTPs over HTTPS instead."
                    if is_network_blocked and delivery_mode == 'smtp'
                    else "Please verify your email provider settings (BREVO_API_KEY / RESEND_API_KEY or SMTP credentials)."
                )
                return Response({
                    "errors": {
                        "email": [
                            f"Could not deliver verification OTP to {user.email}: {err_msg}. {hint}"
                        ]
                    }
                }, status=status.HTTP_502_BAD_GATEWAY)

            if delivery_mode == 'console':
                return Response({
                    "message": (
                        f"SMTP is not configured on the server yet. The 6-digit verification OTP for {user.email} "
                        "was printed to the backend terminal. Set EMAIL_HOST_PASSWORD in .env "
                        "to send OTP emails directly to users' inboxes."
                    ),
                    "delivery_mode": "console",
                }, status=status.HTTP_200_OK)

            return Response({
                "message": (
                    f"6-digit verification OTP sent to {user.email}. "
                    "Please check your inbox (and spam folder) and enter the OTP below."
                ),
                "delivery_mode": delivery_mode,
            }, status=status.HTTP_200_OK)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user
            if not user.check_password(serializer.validated_data['old_password']):
                return Response({"errors": {"old_password": "Old password is incorrect."}}, status=status.HTTP_400_BAD_REQUEST)
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            return Response({"message": "Password changed successfully."}, status=status.HTTP_200_OK)
        return Response({"errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class AdminDashboardOverviewView(APIView):
    permission_classes = [IsOfficerOrAdmin]

    def get(self, request):
        total_farmers = User.objects.filter(role=User.Role.FARMER).count()
        total_officers = User.objects.filter(role=User.Role.OFFICER).count()
        total_acres = sum(
            float(p.total_land_acres) for p in FarmerProfile.objects.all()
        )
        recent_farmers = User.objects.filter(role=User.Role.FARMER).order_by('-date_joined')[:10]

        return Response({
            "metrics": {
                "total_farmers": total_farmers,
                "total_officers": total_officers,
                "total_monitored_acres": round(total_acres, 1),
            },
            "recent_farmers": UserSerializer(recent_farmers, many=True).data
        }, status=status.HTTP_200_OK)


class AdminFarmersListView(APIView):
    permission_classes = [IsOfficerOrAdmin]

    def get(self, request):
        query = request.query_params.get('search', '')
        state = request.query_params.get('state', '')
        farmers = User.objects.filter(role=User.Role.FARMER)

        if query:
            farmers = farmers.filter(
                models.Q(email__icontains=query) |
                models.Q(first_name__icontains=query) |
                models.Q(last_name__icontains=query) |
                models.Q(phone_number__icontains=query)
            )
        if state:
            farmers = farmers.filter(farmer_profile__state__icontains=state)

        return Response(UserSerializer(farmers, many=True).data, status=status.HTTP_200_OK)

    def patch(self, request, pk):
        try:
            farmer = User.objects.get(pk=pk, role=User.Role.FARMER)
            is_active = request.data.get('is_active')
            if is_active is not None:
                farmer.is_active = bool(is_active)
                farmer.save()
            return Response({"message": f"Farmer status updated to {'active' if farmer.is_active else 'inactive'}."}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({"error": "Farmer not found."}, status=status.HTTP_404_NOT_FOUND)
