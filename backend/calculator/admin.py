from django.contrib import admin
from .models import FarmBudget

@admin.register(FarmBudget)
class FarmBudgetAdmin(admin.ModelAdmin):
    list_display = ['farmer', 'crop_name', 'season', 'land_acres', 'total_cost', 'gross_revenue', 'net_profit', 'roi_percentage']
    list_filter = ['season', 'crop_name']
    search_fields = ['farmer__email', 'crop_name', 'season']
