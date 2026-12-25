from rest_framework import serializers
from .models import GovernmentScheme

class GovernmentSchemeSerializer(serializers.ModelSerializer):
    agency_display = serializers.CharField(source='get_sponsoring_agency_display', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = GovernmentScheme
        fields = [
            'id', 'title', 'code', 'sponsoring_agency', 'agency_display',
            'state', 'category', 'category_display', 'financial_benefit',
            'eligibility_summary', 'max_land_holding_acres', 'eligible_farmer_types',
            'required_documents', 'application_process', 'official_portal_url',
            'helpline_number', 'is_active', 'created_at', 'updated_at'
        ]
