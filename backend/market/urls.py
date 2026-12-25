from django.urls import path
from .views import (
    MandiPriceListCreateView,
    MandiPriceDetailView,
    CommoditySummaryView,
    FarmerWatchlistView
)

urlpatterns = [
    # Live Mandi Prices
    path('prices/', MandiPriceListCreateView.as_view(), name='mandi-prices-list-create'),
    path('prices/<int:pk>/', MandiPriceDetailView.as_view(), name='mandi-prices-detail'),

    # Commodity Summary & Daily Trends
    path('summary/', CommoditySummaryView.as_view(), name='mandi-commodity-summary'),

    # Farmer's Watchlist
    path('watchlist/', FarmerWatchlistView.as_view(), name='farmer-mandi-watchlist'),
]
