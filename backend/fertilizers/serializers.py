from rest_framework import serializers
from .models import FertilizerProduct, CropFertilizerRequirement

class FertilizerProductSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    toxicity_display = serializers.CharField(source='get_toxicity_level_display', read_only=True)
    application_method_display = serializers.CharField(source='get_application_method_display', read_only=True)

    class Meta:
        model = FertilizerProduct
        fields = [
            'id', 'name', 'category', 'category_display', 'npk_ratio',
            'target_crops', 'standard_dosage', 'application_method',
            'application_method_display', 'safety_precautions',
            'toxicity_level', 'toxicity_display', 'withholding_period_days',
            'description', 'image_url', 'created_at'
        ]


class CropFertilizerRequirementSerializer(serializers.ModelSerializer):
    class Meta:
        model = CropFertilizerRequirement
        fields = '__all__'
