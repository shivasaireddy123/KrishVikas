from django.contrib import admin
from .models import FertilizerProduct, CropFertilizerRequirement

@admin.register(FertilizerProduct)
class FertilizerProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'npk_ratio', 'toxicity_level', 'application_method', 'withholding_period_days']
    list_filter = ['category', 'toxicity_level', 'application_method']
    search_fields = ['name', 'target_crops', 'description']

@admin.register(CropFertilizerRequirement)
class CropFertilizerRequirementAdmin(admin.ModelAdmin):
    list_display = ['crop_name', 'n_kg_per_acre', 'p_kg_per_acre', 'k_kg_per_acre']
    search_fields = ['crop_name']
