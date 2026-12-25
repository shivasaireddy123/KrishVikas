from rest_framework import serializers
from .models import AgriculturalAdvisory

class AgriculturalAdvisorySerializer(serializers.ModelSerializer):
    broadcasted_by_name = serializers.SerializerMethodField()
    advisory_type_display = serializers.CharField(source='get_advisory_type_display', read_only=True)
    severity_display = serializers.CharField(source='get_severity_display', read_only=True)
    is_active = serializers.BooleanField(read_only=True)

    class Meta:
        model = AgriculturalAdvisory
        fields = [
            'id', 'title', 'advisory_type', 'advisory_type_display',
            'severity', 'severity_display', 'target_state', 'target_district',
            'affected_crop', 'description', 'action_recommendation',
            'valid_until', 'is_active', 'broadcasted_by', 'broadcasted_by_name',
            'created_at'
        ]
        read_only_fields = ['id', 'broadcasted_by', 'created_at']

    def get_broadcasted_by_name(self, obj):
        if obj.broadcasted_by:
            return obj.broadcasted_by.get_full_name() or obj.broadcasted_by.username
        return 'State Agricultural Department'

    def create(self, validated_data):
        validated_data['broadcasted_by'] = self.context['request'].user
        return super().create(validated_data)
