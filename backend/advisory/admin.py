from django.contrib import admin
from .models import AgriculturalAdvisory

@admin.register(AgriculturalAdvisory)
class AgriculturalAdvisoryAdmin(admin.ModelAdmin):
    list_display = ['title', 'advisory_type', 'severity', 'target_state', 'target_district', 'valid_until', 'is_active']
    list_filter = ['advisory_type', 'severity', 'target_state']
    search_fields = ['title', 'description', 'action_recommendation']
