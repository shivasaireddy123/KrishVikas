from rest_framework import permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response

from .engine import generate_personalized_recommendations

class PersonalizedRecommendationsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        user = request.user if request.user.is_authenticated else None
        crop = request.query_params.get('crop')
        state = request.query_params.get('state')
        district = request.query_params.get('district')
        season = request.query_params.get('season')
        soil = request.query_params.get('soil')

        advisory_data = generate_personalized_recommendations(
            user=user,
            crop_param=crop,
            state_param=state,
            district_param=district,
            season_param=season,
            soil_param=soil
        )
        return Response(advisory_data, status=status.HTTP_200_OK)

    def post(self, request):
        user = request.user if request.user.is_authenticated else None
        crop = request.data.get('crop')
        state = request.data.get('state')
        district = request.data.get('district')
        season = request.data.get('season')
        soil = request.data.get('soil')

        advisory_data = generate_personalized_recommendations(
            user=user,
            crop_param=crop,
            state_param=state,
            district_param=district,
            season_param=season,
            soil_param=soil
        )
        return Response(advisory_data, status=status.HTTP_200_OK)
