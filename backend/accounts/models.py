from django.db import models
from django.contrib.auth.models import AbstractUser
import uuid

class User(AbstractUser):
    class Role(models.TextChoices):
        FARMER = 'FARMER', 'Farmer'
        OFFICER = 'OFFICER', 'Agricultural Officer'
        ADMIN = 'ADMIN', 'Administrator'

    email = models.EmailField(unique=True, verbose_name='Email Address')
    phone_number = models.CharField(max_length=15, blank=True, null=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.FARMER)
    is_email_verified = models.BooleanField(default=False)
    email_verification_token = models.CharField(max_length=100, blank=True, null=True)
    password_reset_token = models.CharField(max_length=100, blank=True, null=True)
    password_reset_expires_at = models.DateTimeField(blank=True, null=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.email}) [{self.role}]"

    def is_farmer(self):
        return self.role == self.Role.FARMER

    def is_officer(self):
        return self.role in [self.Role.OFFICER, self.Role.ADMIN]


class FarmerProfile(models.Model):
    class SoilType(models.TextChoices):
        ALLUVIAL = 'ALLUVIAL', 'Alluvial Soil'
        BLACK = 'BLACK', 'Black Cotton Soil'
        RED = 'RED', 'Red Soil'
        LATERITE = 'LATERITE', 'Laterite Soil'
        CLAY = 'CLAY', 'Clay Soil'
        SANDY = 'SANDY', 'Sandy Loam'
        LOAMY = 'LOAMY', 'Loamy Soil'

    class WaterSource(models.TextChoices):
        CANAL = 'CANAL', 'Canal Irrigation'
        BOREWELL = 'BOREWELL', 'Borewell / Tube Well'
        RAINFED = 'RAINFED', 'Rainfed / Monsoon'
        DRIP = 'DRIP', 'Drip / Sprinkler System'

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='farmer_profile')
    state = models.CharField(max_length=100, default='Maharashtra')
    district = models.CharField(max_length=100, default='Pune')
    village = models.CharField(max_length=120, blank=True, default='')
    total_land_acres = models.DecimalField(max_digits=7, decimal_places=2, default=3.5)
    soil_type = models.CharField(max_length=30, choices=SoilType.choices, default=SoilType.BLACK)
    primary_water_source = models.CharField(max_length=30, choices=WaterSource.choices, default=WaterSource.BOREWELL)
    farming_experience_years = models.PositiveIntegerField(default=6)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Farmer Profile: {self.user.email} - {self.district}, {self.state}"


class OfficerProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='officer_profile')
    designation = models.CharField(max_length=120, default='Agriculture Extension Officer')
    department = models.CharField(max_length=150, default='Department of Agriculture & Farmers Welfare')
    jurisdiction_state = models.CharField(max_length=100, default='Maharashtra')
    jurisdiction_district = models.CharField(max_length=100, default='Pune')
    badge_number = models.CharField(max_length=50, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Officer: {self.user.get_full_name() or self.user.username} - {self.designation}"
