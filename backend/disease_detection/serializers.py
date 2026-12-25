from rest_framework import serializers
from .models import CropDisease, DiseaseScan

class CropDiseaseSerializer(serializers.ModelSerializer):
    pathogen_display = serializers.CharField(source='get_pathogen_type_display', read_only=True)
    severity_display = serializers.CharField(source='get_severity_level_display', read_only=True)

    class Meta:
        model = CropDisease
        fields = [
            'id', 'name', 'crop_name', 'pathogen_type', 'pathogen_display',
            'severity_level', 'severity_display', 'visual_symptoms',
            'immediate_action', 'organic_treatment', 'chemical_treatment',
            'prevention_tips', 'sample_image_url', 'created_at'
        ]


class DiseaseScanSerializer(serializers.ModelSerializer):
    detected_disease = CropDiseaseSerializer(read_only=True)
    farmer_name = serializers.SerializerMethodField()

    class Meta:
        model = DiseaseScan
        fields = [
            'id', 'uploaded_image', 'crop_name', 'detected_disease',
            'confidence_score', 'farmer_notes', 'scanned_at', 'farmer_name'
        ]
        read_only_fields = ['id', 'detected_disease', 'confidence_score', 'scanned_at']

    def get_farmer_name(self, obj):
        if obj.farmer:
            return obj.farmer.get_full_name() or obj.farmer.username
        return 'Anonymous Farmer'
