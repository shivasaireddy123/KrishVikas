from django.urls import path
from .views import (
    DiseaseScanUploadView,
    DiseaseModelStatusView,
    ScanHistoryView,
    CropDiseaseCatalogView,
    CropDiseaseDetailView
)

urlpatterns = [
    # AI Scan Upload & Trained Model Status/Training
    path('scan/', DiseaseScanUploadView.as_view(), name='disease-scan-upload'),
    path('model-status/', DiseaseModelStatusView.as_view(), name='disease-model-status'),

    # Farmer's Scan History
    path('history/', ScanHistoryView.as_view(), name='disease-scan-history'),

    # Knowledge Catalog of Diseases
    path('catalog/', CropDiseaseCatalogView.as_view(), name='disease-catalog-list'),
    path('catalog/<int:pk>/', CropDiseaseDetailView.as_view(), name='disease-catalog-detail'),
]
