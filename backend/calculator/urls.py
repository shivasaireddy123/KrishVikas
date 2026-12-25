from django.urls import path
from .views import (
    FarmBudgetListCreateView,
    FarmBudgetDetailView,
    CalculateBudgetPreviewView
)

urlpatterns = [
    # Farmer saved budgets
    path('budgets/', FarmBudgetListCreateView.as_view(), name='farmer-budget-list-create'),
    path('budgets/<int:pk>/', FarmBudgetDetailView.as_view(), name='farmer-budget-detail'),

    # Instant calculation preview
    path('compute/', CalculateBudgetPreviewView.as_view(), name='budget-calculate-compute'),
]
