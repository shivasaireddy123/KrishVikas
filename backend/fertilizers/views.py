from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q

from .models import FertilizerProduct
from .serializers import FertilizerProductSerializer
from .calculator import calculate_fertilizer_dosage
from accounts.permissions import IsOfficerOrAdmin

class FertilizerListCreateView(generics.ListCreateAPIView):
    queryset = FertilizerProduct.objects.all().order_by('category', 'name')
    serializer_class = FertilizerProductSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category', '').strip()
        toxicity = self.request.query_params.get('toxicity', '').strip()
        search = self.request.query_params.get('search', '').strip()

        if category:
            queryset = queryset.filter(category=category)
        if toxicity:
            queryset = queryset.filter(toxicity_level=toxicity)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(npk_ratio__icontains=search) |
                Q(target_crops__icontains=search) |
                Q(description__icontains=search)
            )

        return queryset


class FertilizerDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = FertilizerProduct.objects.all()
    serializer_class = FertilizerProductSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]


class NPKCalculatorView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        crop_name = request.data.get('crop_name', 'Wheat')
        acres = request.data.get('acres', 1.0)

        try:
            acres_float = float(acres)
            if acres_float <= 0:
                acres_float = 1.0
        except (ValueError, TypeError):
            acres_float = 1.0

        dosage_data = calculate_fertilizer_dosage(crop_name=crop_name, acres=acres_float)
        return Response(dosage_data, status=status.HTTP_200_OK)
