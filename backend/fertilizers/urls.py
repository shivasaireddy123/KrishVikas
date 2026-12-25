from django.urls import path
from .views import (
    FertilizerListCreateView,
    FertilizerDetailView,
    NPKCalculatorView
)

urlpatterns = [
    # Catalog of fertilizers & chemicals
    path('products/', FertilizerListCreateView.as_view(), name='fertilizer-list-create'),
    path('products/<int:pk>/', FertilizerDetailView.as_view(), name='fertilizer-detail'),

    # NPK Dosage Calculator
    path('calculate/', NPKCalculatorView.as_view(), name='npk-calculate'),
]
