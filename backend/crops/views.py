from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.db.models import Q

from .models import Crop, FarmerCrop
from .serializers import (
    CropListSerializer,
    CropDetailSerializer,
    FarmerCropSerializer
)
from accounts.permissions import IsOfficerOrAdmin, IsFarmer

class CropListCreateView(generics.ListCreateAPIView):
    queryset = Crop.objects.all().order_by('name')

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CropDetailSerializer
        return CropListSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get('search', '').strip()
        season = self.request.query_params.get('season', '').strip()
        category = self.request.query_params.get('category', '').strip()
        water = self.request.query_params.get('water', '').strip()
        soil = self.request.query_params.get('soil', '').strip()

        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(botanical_name__icontains=search) |
                Q(description__icontains=search)
            )
        if season:
            queryset = queryset.filter(season=season)
        if category:
            queryset = queryset.filter(category=category)
        if water:
            queryset = queryset.filter(water_requirement=water)
        if soil:
            queryset = queryset.filter(suitable_soils__icontains=soil)

        return queryset


class CropDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Crop.objects.all()
    serializer_class = CropDetailSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]


class FarmerCropListCreateView(generics.ListCreateAPIView):
    serializer_class = FarmerCropSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FarmerCrop.objects.filter(farmer=self.request.user).order_by('-created_at')


class FarmerCropDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = FarmerCropSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FarmerCrop.objects.filter(farmer=self.request.user)
