from rest_framework import serializers
from .models import MandiPrice, FarmerWatchlist

class MandiPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = MandiPrice
        fields = [
            'id', 'commodity', 'variety', 'state', 'district',
            'market_center', 'min_price', 'max_price', 'modal_price',
            'price_date', 'trend_change_percent', 'created_at', 'updated_at'
        ]


class FarmerWatchlistSerializer(serializers.ModelSerializer):
    class Meta:
        model = FarmerWatchlist
        fields = ['id', 'commodity', 'created_at']
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        validated_data['farmer'] = self.context['request'].user
        return super().create(validated_data)
