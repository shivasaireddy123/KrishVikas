import re
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from django.utils import timezone
from datetime import timedelta
import uuid
import secrets

from .models import User, FarmerProfile, OfficerProfile

def validate_strong_password(value):
    """Enforce industry-standard password complexity."""
    if len(value) < 8:
        raise serializers.ValidationError("Password must be at least 8 characters long.")
    if not re.search(r'[A-Z]', value):
        raise serializers.ValidationError("Password must contain at least one uppercase letter.")
    if not re.search(r'[a-z]', value):
        raise serializers.ValidationError("Password must contain at least one lowercase letter.")
    if not re.search(r'\d', value):
        raise serializers.ValidationError("Password must contain at least one digit.")
    if not re.search(r'[@$!%*?&#^()_+\-=\[\]{}|;:,.<>]', value):
        raise serializers.ValidationError("Password must contain at least one special character.")
    return value


class FarmerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = FarmerProfile
        fields = [
            'id', 'state', 'district', 'village', 'total_land_acres',
            'soil_type', 'primary_water_source', 'farming_experience_years',
            'avatar', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class OfficerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = OfficerProfile
        fields = [
            'id', 'designation', 'department', 'jurisdiction_state',
            'jurisdiction_district', 'badge_number', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserSerializer(serializers.ModelSerializer):
    farmer_profile = FarmerProfileSerializer(read_only=True)
    officer_profile = OfficerProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'phone_number', 'role', 'is_email_verified', 'is_staff',
            'farmer_profile', 'officer_profile', 'date_joined'
        ]
        read_only_fields = ['id', 'role', 'is_staff', 'date_joined', 'is_email_verified']


def _resolve_unique_username(raw_username, email):
    """Return a unique username, deriving from email when blank."""
    base = (raw_username or '').strip()
    if not base:
        base = re.sub(r'[^a-zA-Z0-9_.+-]', '_', email.split('@')[0]) or 'farmer'
    base = base[:140]
    candidate = base
    while User.objects.filter(username__iexact=candidate).exists():
        candidate = f"{base}_{uuid.uuid4().hex[:5]}"
    return candidate


def generate_verification_otp():
    """Generate a cryptographically random 6-digit numeric OTP."""
    return f"{secrets.randbelow(900000) + 100000}"


class FarmerRegistrationSerializer(serializers.ModelSerializer):
    username = serializers.CharField(required=False, allow_blank=True, default='', max_length=150)
    password = serializers.CharField(write_only=True, validators=[validate_strong_password])
    password_confirm = serializers.CharField(write_only=True)
    state = serializers.CharField(max_length=100, default='Maharashtra')
    district = serializers.CharField(max_length=100, default='Pune')
    village = serializers.CharField(max_length=120, required=False, allow_blank=True, default='')
    total_land_acres = serializers.DecimalField(max_digits=7, decimal_places=2, default=3.0)
    soil_type = serializers.ChoiceField(choices=FarmerProfile.SoilType.choices, default=FarmerProfile.SoilType.BLACK)
    primary_water_source = serializers.ChoiceField(choices=FarmerProfile.WaterSource.choices, default=FarmerProfile.WaterSource.BOREWELL)
    farming_experience_years = serializers.IntegerField(default=5, min_value=0)

    class Meta:
        model = User
        fields = [
            'email', 'username', 'first_name', 'last_name', 'phone_number',
            'password', 'password_confirm', 'state', 'district', 'village',
            'total_land_acres', 'soil_type', 'primary_water_source',
            'farming_experience_years'
        ]

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('password_confirm'):
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        state = validated_data.pop('state', 'Maharashtra')
        district = validated_data.pop('district', 'Pune')
        village = validated_data.pop('village', '')
        total_land_acres = validated_data.pop('total_land_acres', 3.0)
        soil_type = validated_data.pop('soil_type', FarmerProfile.SoilType.BLACK)
        primary_water_source = validated_data.pop('primary_water_source', FarmerProfile.WaterSource.BOREWELL)
        farming_experience_years = validated_data.pop('farming_experience_years', 5)

        with transaction.atomic():
            verification_otp = generate_verification_otp()
            username = _resolve_unique_username(validated_data.get('username'), validated_data['email'])
            user = User.objects.create_user(
                email=validated_data['email'],
                username=username,
                first_name=validated_data.get('first_name', ''),
                last_name=validated_data.get('last_name', ''),
                phone_number=validated_data.get('phone_number', ''),
                password=validated_data['password'],
                role=User.Role.FARMER,
                email_verification_token=verification_otp,
                is_email_verified=False
            )
            FarmerProfile.objects.create(
                user=user,
                state=state,
                district=district,
                village=village,
                total_land_acres=total_land_acres,
                soil_type=soil_type,
                primary_water_source=primary_water_source,
                farming_experience_years=farming_experience_years
            )
            return user


class OfficerRegistrationSerializer(serializers.ModelSerializer):
    username = serializers.CharField(required=False, allow_blank=True, default='', max_length=150)
    password = serializers.CharField(write_only=True, validators=[validate_strong_password])
    password_confirm = serializers.CharField(write_only=True)
    designation = serializers.CharField(max_length=120)
    department = serializers.CharField(max_length=150, required=False, default='Department of Agriculture')
    jurisdiction_state = serializers.CharField(max_length=100)
    jurisdiction_district = serializers.CharField(max_length=100)
    badge_number = serializers.CharField(max_length=50, required=False, allow_blank=True, default='')

    class Meta:
        model = User
        fields = [
            'email', 'username', 'first_name', 'last_name', 'phone_number',
            'password', 'password_confirm', 'designation', 'department',
            'jurisdiction_state', 'jurisdiction_district', 'badge_number'
        ]

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('password_confirm'):
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        designation = validated_data.pop('designation')
        department = validated_data.pop('department', 'Department of Agriculture')
        jurisdiction_state = validated_data.pop('jurisdiction_state')
        jurisdiction_district = validated_data.pop('jurisdiction_district')
        badge_number = validated_data.pop('badge_number', '')

        with transaction.atomic():
            username = _resolve_unique_username(validated_data.get('username'), validated_data['email'])
            user = User.objects.create_user(
                email=validated_data['email'],
                username=username,
                first_name=validated_data.get('first_name', ''),
                last_name=validated_data.get('last_name', ''),
                phone_number=validated_data.get('phone_number', ''),
                password=validated_data['password'],
                role=User.Role.OFFICER,
                is_email_verified=True,  # Officers verified by department credentials
                is_staff=True
            )
            OfficerProfile.objects.create(
                user=user,
                designation=designation,
                department=department,
                jurisdiction_state=jurisdiction_state,
                jurisdiction_district=jurisdiction_district,
                badge_number=badge_number
            )
            return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')

        user = authenticate(username=email, password=password)
        if not user:
            # Also try matching email to username
            try:
                user_obj = User.objects.get(email__iexact=email)
                user = authenticate(username=user_obj.username, password=password)
            except User.DoesNotExist:
                user = None

        if not user:
            raise serializers.ValidationError("Invalid email address or password.")

        if not user.is_active:
            raise serializers.ValidationError("This account has been disabled. Please contact support.")

        attrs['user'] = user
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("No account found with this email address.")
        return value


class ResetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(validators=[validate_strong_password])
    new_password_confirm = serializers.CharField()

    def validate(self, attrs):
        if attrs.get('new_password') != attrs.get('new_password_confirm'):
            raise serializers.ValidationError({"new_password_confirm": "Passwords do not match."})

        token = attrs.get('token')
        try:
            user = User.objects.get(password_reset_token=token)
            if user.password_reset_expires_at and user.password_reset_expires_at < timezone.now():
                raise serializers.ValidationError({"token": "Password reset link has expired. Request a new one."})
            attrs['user'] = user
        except User.DoesNotExist:
            raise serializers.ValidationError({"token": "Invalid or expired reset token."})

        return attrs


class EmailVerificationSerializer(serializers.Serializer):
    otp = serializers.CharField(required=False, allow_blank=True)
    token = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)

    def validate(self, attrs):
        raw_code = attrs.get('otp') or attrs.get('token') or ''
        code = raw_code.strip(" \t\r\n.,;\"'")
        email = (attrs.get('email') or '').strip()

        if email:
            user = User.objects.filter(email__iexact=email).first()
            if user and user.is_email_verified:
                self.user = user
                return attrs
            if not code:
                raise serializers.ValidationError({
                    "otp": "Please enter the 6-digit verification OTP.",
                    "token": "Please enter the 6-digit verification OTP.",
                })
            if user and user.email_verification_token == code:
                self.user = user
                return attrs
            raise serializers.ValidationError({
                "otp": "Invalid or expired verification OTP.",
                "token": "Invalid or expired verification OTP.",
            })

        if not code:
            raise serializers.ValidationError({
                "otp": "Please enter the 6-digit verification OTP.",
                "token": "Please enter the 6-digit verification OTP.",
            })

        user = User.objects.filter(email_verification_token=code).order_by('-date_joined').first()
        if not user:
            raise serializers.ValidationError({
                "otp": "Invalid or expired verification OTP.",
                "token": "Invalid or expired verification OTP.",
            })
        self.user = user
        return attrs


class ResendVerificationSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        email = value.strip()
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            raise serializers.ValidationError("No account found with this email address.")
        if user.is_email_verified:
            raise serializers.ValidationError("This email address is already verified.")
        self.user = user
        return user.email


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_strong_password])
    new_password_confirm = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs.get('new_password') != attrs.get('new_password_confirm'):
            raise serializers.ValidationError({"new_password_confirm": "New passwords do not match."})
        return attrs


class ProfileUpdateSerializer(serializers.ModelSerializer):
    farmer_profile = FarmerProfileSerializer(required=False)
    officer_profile = OfficerProfileSerializer(required=False)

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'phone_number', 'farmer_profile', 'officer_profile']

    def update(self, instance, validated_data):
        farmer_data = validated_data.pop('farmer_profile', None)
        officer_data = validated_data.pop('officer_profile', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if instance.role == User.Role.FARMER and farmer_data and hasattr(instance, 'farmer_profile'):
            profile = instance.farmer_profile
            for attr, val in farmer_data.items():
                setattr(profile, attr, val)
            profile.save()

        if instance.role in [User.Role.OFFICER, User.Role.ADMIN] and officer_data and hasattr(instance, 'officer_profile'):
            profile = instance.officer_profile
            for attr, val in officer_data.items():
                setattr(profile, attr, val)
            profile.save()

        return instance
