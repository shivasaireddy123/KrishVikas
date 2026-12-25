from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, FarmerProfile, OfficerProfile

class FarmerProfileInline(admin.StackedInline):
    model = FarmerProfile
    can_delete = False

class OfficerProfileInline(admin.StackedInline):
    model = OfficerProfile
    can_delete = False

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    inlines = [FarmerProfileInline, OfficerProfileInline]
    list_display = ['email', 'username', 'first_name', 'last_name', 'role', 'is_email_verified', 'is_active', 'date_joined']
    list_filter = ['role', 'is_email_verified', 'is_active', 'is_staff']
    search_fields = ['email', 'username', 'first_name', 'last_name', 'phone_number']
    ordering = ['-date_joined']

@admin.register(FarmerProfile)
class FarmerProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'state', 'district', 'total_land_acres', 'soil_type', 'primary_water_source']
    list_filter = ['state', 'soil_type', 'primary_water_source']
    search_fields = ['user__email', 'user__username', 'district', 'state']

@admin.register(OfficerProfile)
class OfficerProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'designation', 'jurisdiction_state', 'jurisdiction_district', 'badge_number']
    list_filter = ['jurisdiction_state']
    search_fields = ['user__email', 'designation', 'badge_number']
