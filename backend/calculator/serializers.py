from rest_framework import serializers
from .models import FarmBudget

class FarmBudgetSerializer(serializers.ModelSerializer):
    class Meta:
        model = FarmBudget
        fields = [
            'id', 'crop_name', 'season', 'land_acres',
            'seed_cost', 'land_prep_cost', 'fertilizer_cost', 'pesticide_cost',
            'irrigation_cost', 'labor_cost', 'machinery_cost', 'transport_cost',
            'other_cost', 'total_cost', 'expected_yield_quintals',
            'market_price_per_quintal', 'subsidies_received', 'gross_revenue',
            'net_profit', 'roi_percentage', 'cost_per_acre', 'notes',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'total_cost', 'gross_revenue', 'net_profit',
            'roi_percentage', 'cost_per_acre', 'created_at', 'updated_at'
        ]

    def create(self, validated_data):
        validated_data['farmer'] = self.context['request'].user
        budget = FarmBudget(**validated_data)
        budget.save()
        return budget
