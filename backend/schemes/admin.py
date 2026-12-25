from django.contrib import admin
from .models import GovernmentScheme

@admin.register(GovernmentScheme)
class GovernmentSchemeAdmin(admin.ModelAdmin):
    list_display = ['code', 'title', 'sponsoring_agency', 'category', 'state', 'max_land_holding_acres', 'is_active']
    list_filter = ['sponsoring_agency', 'category', 'state', 'is_active']
    search_fields = ['title', 'code', 'financial_benefit', 'eligibility_summary']
