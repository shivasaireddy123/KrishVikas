from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q

from .models import GovernmentScheme
from .serializers import GovernmentSchemeSerializer
from accounts.permissions import IsOfficerOrAdmin

class SchemeListCreateView(generics.ListCreateAPIView):
    queryset = GovernmentScheme.objects.filter(is_active=True).order_by('category', 'title')
    serializer_class = GovernmentSchemeSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category', '').strip()
        agency = self.request.query_params.get('agency', '').strip()
        state = self.request.query_params.get('state', '').strip()
        search = self.request.query_params.get('search', '').strip()

        if category:
            queryset = queryset.filter(category=category)
        if agency:
            queryset = queryset.filter(sponsoring_agency=agency)
        if state and state.lower() != 'all':
            queryset = queryset.filter(Q(state__iexact=state) | Q(state__iexact='All India'))
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(code__icontains=search) |
                Q(financial_benefit__icontains=search) |
                Q(eligibility_summary__icontains=search)
            )

        return queryset


class SchemeDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = GovernmentScheme.objects.all()
    serializer_class = GovernmentSchemeSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]


class SchemeEligibilityCheckView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        # Extract inputs from request or authenticated user's profile
        user = request.user if request.user.is_authenticated else None
        profile = getattr(user, 'farmer_profile', None)

        land_acres = request.data.get('land_acres')
        if land_acres is None and profile:
            land_acres = float(profile.total_land_acres)
        else:
            try:
                land_acres = float(land_acres or 2.5)
            except (ValueError, TypeError):
                land_acres = 2.5

        state = request.data.get('state')
        if not state and profile:
            state = profile.state
        state = (state or 'All India').strip()

        category_interest = request.data.get('category', '').strip()

        # Evaluate against active schemes
        schemes = GovernmentScheme.objects.filter(is_active=True)
        eligible_schemes = []

        for s in schemes:
            is_eligible = True
            reasons = []

            # Check state eligibility
            if s.state.lower() != 'all india' and state.lower() != 'all india':
                if s.state.lower() != state.lower():
                    is_eligible = False

            # Check land size threshold
            if s.max_land_holding_acres is not None:
                if land_acres > float(s.max_land_holding_acres):
                    is_eligible = False
                else:
                    reasons.append(f"Your farm size ({land_acres} acres) is within the eligible cap of {s.max_land_holding_acres} acres.")

            # Check category alignment if requested
            category_match = True
            if category_interest and s.category != category_interest:
                category_match = False

            if is_eligible:
                if not reasons:
                    reasons.append(f"Open to all farmers in {s.state} holding agricultural land.")

                eligible_schemes.append({
                    "scheme": GovernmentSchemeSerializer(s).data,
                    "is_direct_match": category_match,
                    "eligibility_reasons": reasons,
                    "status_badge": "Eligible"
                })

        return Response({
            "criteria_evaluated": {
                "farm_acres": land_acres,
                "state": state,
                "category_preference": category_interest or "All Categories"
            },
            "eligible_count": len(eligible_schemes),
            "eligible_schemes": eligible_schemes
        }, status=status.HTTP_200_OK)
