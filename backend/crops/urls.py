from django.urls import path
from .views import (
    CropListCreateView,
    CropDetailView,
    FarmerCropListCreateView,
    FarmerCropDetailView
)

urlpatterns = [
    # General crop catalog
    path('', CropListCreateView.as_view(), name='crop-list-create'),
    path('<int:pk>/', CropDetailView.as_view(), name='crop-detail'),

    # Farmer's active crops
    path('my-crops/', FarmerCropListCreateView.as_view(), name='farmer-crop-list-create'),
    path('my-crops/<int:pk>/', FarmerCropDetailView.as_view(), name='farmer-crop-detail'),
]
