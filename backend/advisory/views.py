from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q
from datetime import date

from .models import AgriculturalAdvisory
from .serializers import AgriculturalAdvisorySerializer
from .weather_service import get_weather_forecast
from accounts.permissions import IsOfficerOrAdmin

class WeatherForecastView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        district = request.query_params.get('district')
        state = request.query_params.get('state')

        # If user is authenticated and has farmer profile, use their district/state if query params omitted
        if request.user.is_authenticated and hasattr(request.user, 'farmer_profile'):
            profile = request.user.farmer_profile
            district = district or profile.district
            state = state or profile.state

        district = district or "Pune"
        state = state or "Maharashtra"

        forecast_data = get_weather_forecast(district=district, state=state)
        return Response(forecast_data, status=status.HTTP_200_OK)


class AdvisoryListCreateView(generics.ListCreateAPIView):
    serializer_class = AgriculturalAdvisorySerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = AgriculturalAdvisory.objects.all().order_by('-created_at')
        state = self.request.query_params.get('state')
        district = self.request.query_params.get('district')
        severity = self.request.query_params.get('severity')
        advisory_type = self.request.query_params.get('type')
        active_only = self.request.query_params.get('active_only', 'false').lower() == 'true'

        if active_only:
            queryset = queryset.filter(valid_until__gte=date.today())

        if state and state.lower() != 'all':
            queryset = queryset.filter(Q(target_state__iexact=state) | Q(target_state__iexact='All'))
        if district and district.lower() != 'all':
            queryset = queryset.filter(Q(target_district__iexact=district) | Q(target_district__iexact='All'))
        if severity:
            queryset = queryset.filter(severity=severity)
        if advisory_type:
            queryset = queryset.filter(advisory_type=advisory_type)

        return queryset


class AdvisoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = AgriculturalAdvisory.objects.all()
    serializer_class = AgriculturalAdvisorySerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]
