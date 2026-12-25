from django.contrib import admin
from .models import CropDisease, DiseaseScan

@admin.register(CropDisease)
class CropDiseaseAdmin(admin.ModelAdmin):
    list_display = ['name', 'crop_name', 'pathogen_type', 'severity_level', 'created_at']
    list_filter = ['crop_name', 'pathogen_type', 'severity_level']
    search_fields = ['name', 'crop_name', 'visual_symptoms', 'chemical_treatment']

@admin.register(DiseaseScan)
class DiseaseScanAdmin(admin.ModelAdmin):
    list_display = ['id', 'farmer', 'crop_name', 'detected_disease', 'confidence_score', 'scanned_at']
    list_filter = ['crop_name', 'scanned_at']
    search_fields = ['farmer__email', 'crop_name', 'detected_disease__name']
