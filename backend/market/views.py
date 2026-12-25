from datetime import date
from rest_framework import generics, permissions, status
from rest_framework.pagination import PageNumberPagination
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q, Avg, Min, Max

from .models import MandiPrice, FarmerWatchlist
from .serializers import MandiPriceSerializer, FarmerWatchlistSerializer
from .mandi_dataset import MANDI_SEED_DATA
from accounts.permissions import IsOfficerOrAdmin


class MandiPricePagination(PageNumberPagination):
    page_size = 200
    page_size_query_param = 'page_size'
    max_page_size = 500


def ensure_mandi_prices_seeded():
    """Ensure APMC Mandi prices for all 36 Indian States & UTs exist in the database."""
    existing_states = set(
        s.lower() for s in MandiPrice.objects.values_list('state', flat=True).distinct()
    )
    missing = [m for m in MANDI_SEED_DATA if m['state'].lower() not in existing_states]
    if not missing:
        return

    today = date.today()
    for m in missing:
        MandiPrice.objects.get_or_create(
            commodity=m['commodity'],
            market_center=m['market_center'],
            price_date=today,
            defaults=m,
        )


class MandiPriceListCreateView(generics.ListCreateAPIView):
    serializer_class = MandiPriceSerializer
    pagination_class = MandiPricePagination

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        ensure_mandi_prices_seeded()
        queryset = MandiPrice.objects.all().order_by('-price_date', 'commodity')
        commodity = self.request.query_params.get('commodity', '').strip()
        state = self.request.query_params.get('state', '').strip()
        district = self.request.query_params.get('district', '').strip()
        search = self.request.query_params.get('search', '').strip()
        ordering = self.request.query_params.get('ordering', '')

        if commodity:
            queryset = queryset.filter(commodity__iexact=commodity)
        if state and state.lower() != 'all':
            queryset = queryset.filter(state__iexact=state)
        if district and district.lower() != 'all':
            queryset = queryset.filter(district__iexact=district)
        if search:
            queryset = queryset.filter(
                Q(commodity__icontains=search) |
                Q(market_center__icontains=search) |
                Q(variety__icontains=search) |
                Q(district__icontains=search) |
                Q(state__icontains=search)
            )

        if ordering in ['modal_price', '-modal_price', 'price_date', '-price_date', 'commodity', '-commodity']:
            queryset = queryset.order_by(ordering)

        return queryset


class MandiPriceDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MandiPrice.objects.all()
    serializer_class = MandiPriceSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]


class CommoditySummaryView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        ensure_mandi_prices_seeded()
        commodities = MandiPrice.objects.values('commodity').distinct()
        summary = []
        for c in commodities:
            name = c['commodity']
            records = MandiPrice.objects.filter(commodity=name)
            latest = records.order_by('-price_date').first()
            stats = records.aggregate(
                avg_modal=Avg('modal_price'),
                min_all=Min('min_price'),
                max_all=Max('max_price')
            )
            summary.append({
                "commodity": name,
                "latest_modal_price": float(latest.modal_price) if latest else 0.0,
                "avg_modal_price": round(float(stats['avg_modal'] or 0.0), 2),
                "min_price": float(stats['min_all'] or 0.0),
                "max_price": float(stats['max_all'] or 0.0),
                "trend_percent": float(latest.trend_change_percent) if latest else 0.0,
                "active_markets_count": records.values('market_center').distinct().count()
            })
        return Response(summary, status=status.HTTP_200_OK)


class FarmerWatchlistView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        watchlist = FarmerWatchlist.objects.filter(farmer=request.user)
        results = []
        for item in watchlist:
            latest_price = MandiPrice.objects.filter(commodity__iexact=item.commodity).order_by('-price_date').first()
            results.append({
                "id": item.id,
                "commodity": item.commodity,
                "latest_price": MandiPriceSerializer(latest_price).data if latest_price else None,
                "created_at": item.created_at
            })
        return Response(results, status=status.HTTP_200_OK)

    def post(self, request):
        commodity = request.data.get('commodity')
        if not commodity:
            return Response({"error": "Commodity name is required."}, status=status.HTTP_400_BAD_REQUEST)

        obj, created = FarmerWatchlist.objects.get_or_create(
            farmer=request.user,
            commodity=commodity
        )
        return Response({
            "message": f"{commodity} added to watchlist.",
            "item": FarmerWatchlistSerializer(obj).data
        }, status=status.HTTP_201_CREATED)

    def delete(self, request):
        commodity = request.data.get('commodity')
        item_id = request.data.get('id')
        if item_id:
            FarmerWatchlist.objects.filter(farmer=request.user, id=item_id).delete()
        elif commodity:
            FarmerWatchlist.objects.filter(farmer=request.user, commodity__iexact=commodity).delete()
        return Response({"message": "Removed from watchlist."}, status=status.HTTP_200_OK)
