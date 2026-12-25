from rest_framework import serializers
from .models import Crop, CultivationStage, FarmerCrop

class CultivationStageSerializer(serializers.ModelSerializer):
    stage_display = serializers.CharField(source='get_stage_name_display', read_only=True)

    class Meta:
        model = CultivationStage
        fields = [
            'id', 'stage_name', 'stage_display', 'day_start', 'day_end',
            'water_guidance', 'fertilizer_guidance', 'pest_watch', 'key_activities'
        ]


class CropListSerializer(serializers.ModelSerializer):
    season_display = serializers.CharField(source='get_season_display', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = Crop
        fields = [
            'id', 'name', 'botanical_name', 'category', 'category_display',
            'season', 'season_display', 'suitable_soils', 'water_requirement',
            'duration_days', 'yield_per_acre_avg', 'image_url'
        ]


class CropDetailSerializer(serializers.ModelSerializer):
    season_display = serializers.CharField(source='get_season_display', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    stages = CultivationStageSerializer(many=True, read_only=True)

    class Meta:
        model = Crop
        fields = '__all__'


class FarmerCropSerializer(serializers.ModelSerializer):
    crop_details = CropListSerializer(source='crop', read_only=True)
    crop_id = serializers.PrimaryKeyRelatedField(
        queryset=Crop.objects.all(), source='crop', write_only=True
    )
    days_since_sowing = serializers.IntegerField(read_only=True)
    current_stage = serializers.DictField(read_only=True)

    class Meta:
        model = FarmerCrop
        fields = [
            'id', 'crop', 'crop_id', 'crop_details', 'variety',
            'acres_allocated', 'sowing_date', 'expected_harvest_date',
            'status', 'notes', 'days_since_sowing', 'current_stage',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'crop', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['farmer'] = self.context['request'].user
        return super().create(validated_data)
