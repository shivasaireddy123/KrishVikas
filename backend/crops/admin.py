from django.contrib import admin
from .models import Crop, CultivationStage, FarmerCrop

class CultivationStageInline(admin.TabularInline):
    model = CultivationStage
    extra = 1

@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    inlines = [CultivationStageInline]
    list_display = ['name', 'botanical_name', 'category', 'season', 'duration_days', 'water_requirement']
    list_filter = ['category', 'season', 'water_requirement']
    search_fields = ['name', 'botanical_name', 'suitable_soils']

@admin.register(FarmerCrop)
class FarmerCropAdmin(admin.ModelAdmin):
    list_display = ['farmer', 'crop', 'variety', 'acres_allocated', 'sowing_date', 'status']
    list_filter = ['status', 'crop__season']
    search_fields = ['farmer__email', 'crop__name', 'variety']
