from django.urls import path
from .views import (
    WeatherForecastView,
    AdvisoryListCreateView,
    AdvisoryDetailView
)

urlpatterns = [
    # Weather Forecast
    path('forecast/', WeatherForecastView.as_view(), name='weather-forecast'),

    # Regional Agricultural Advisories
    path('advisories/', AdvisoryListCreateView.as_view(), name='advisories-list-create'),
    path('advisories/<int:pk>/', AdvisoryDetailView.as_view(), name='advisories-detail'),
]
