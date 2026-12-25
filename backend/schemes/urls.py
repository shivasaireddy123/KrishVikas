from django.urls import path
from .views import (
    SchemeListCreateView,
    SchemeDetailView,
    SchemeEligibilityCheckView
)

urlpatterns = [
    # Schemes Directory
    path('', SchemeListCreateView.as_view(), name='schemes-list-create'),
    path('<int:pk>/', SchemeDetailView.as_view(), name='schemes-detail'),

    # Eligibility Checker
    path('check-eligibility/', SchemeEligibilityCheckView.as_view(), name='schemes-check-eligibility'),
]
