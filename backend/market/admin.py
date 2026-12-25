from django.contrib import admin
from .models import MandiPrice, FarmerWatchlist

@admin.register(MandiPrice)
class MandiPriceAdmin(admin.ModelAdmin):
    list_display = ['commodity', 'market_center', 'district', 'state', 'modal_price', 'price_date', 'trend_change_percent']
    list_filter = ['state', 'commodity', 'price_date']
    search_fields = ['commodity', 'market_center', 'district', 'state']

@admin.register(FarmerWatchlist)
class FarmerWatchlistAdmin(admin.ModelAdmin):
    list_display = ['farmer', 'commodity', 'created_at']
    search_fields = ['farmer__email', 'commodity']
