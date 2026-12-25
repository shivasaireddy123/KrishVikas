from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from decimal import Decimal

from .models import FarmBudget
from .serializers import FarmBudgetSerializer

class FarmBudgetListCreateView(generics.ListCreateAPIView):
    serializer_class = FarmBudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FarmBudget.objects.filter(farmer=self.request.user).order_by('-created_at')


class FarmBudgetDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = FarmBudgetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return FarmBudget.objects.filter(farmer=self.request.user)


class CalculateBudgetPreviewView(APIView):
    """
    Stateless calculation endpoint: takes budget values, returns
    full investment, revenue, net profit, ROI, and breakdown percentages.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        data = request.data

        def to_dec(val):
            try:
                return Decimal(str(val or 0.0))
            except Exception:
                return Decimal('0.0')

        seed = to_dec(data.get('seed_cost'))
        land_prep = to_dec(data.get('land_prep_cost'))
        fertilizer = to_dec(data.get('fertilizer_cost'))
        pesticide = to_dec(data.get('pesticide_cost'))
        irrigation = to_dec(data.get('irrigation_cost'))
        labor = to_dec(data.get('labor_cost'))
        machinery = to_dec(data.get('machinery_cost'))
        transport = to_dec(data.get('transport_cost'))
        other = to_dec(data.get('other_cost'))
        acres = max(to_dec(data.get('land_acres', 1.0)), Decimal('0.1'))

        total_cost = (
            seed + land_prep + fertilizer + pesticide +
            irrigation + labor + machinery + transport + other
        )

        yield_q = to_dec(data.get('expected_yield_quintals'))
        price_q = to_dec(data.get('market_price_per_quintal'))
        subsidies = to_dec(data.get('subsidies_received'))

        crop_revenue = yield_q * price_q
        gross_revenue = crop_revenue + subsidies
        net_profit = gross_revenue - total_cost

        roi = round((net_profit / total_cost) * Decimal('100.0'), 2) if total_cost > 0 else Decimal('0.0')
        cost_per_acre = round(total_cost / acres, 2)
        profit_per_acre = round(net_profit / acres, 2)

        # Cost breakdown distribution in %
        breakdown = []
        cost_items = [
            ("Seeds & Nursery", seed),
            ("Land Preparation", land_prep),
            ("Fertilizers & Manure", fertilizer),
            ("Pesticides & Crop Protection", pesticide),
            ("Irrigation & Power", irrigation),
            ("Farm Labor", labor),
            ("Machinery & Implements", machinery),
            ("Transport & Market Cess", transport),
            ("Miscellaneous", other),
        ]
        for label, amt in cost_items:
            pct = round((amt / total_cost) * Decimal('100.0'), 1) if total_cost > 0 else Decimal('0.0')
            breakdown.append({
                "category": label,
                "amount": float(amt),
                "percentage": float(pct)
            })

        return Response({
            "acres": float(acres),
            "total_investment": float(total_cost),
            "gross_revenue": float(gross_revenue),
            "crop_sales_revenue": float(crop_revenue),
            "subsidies_received": float(subsidies),
            "net_profit": float(net_profit),
            "roi_percentage": float(roi),
            "cost_per_acre": float(cost_per_acre),
            "profit_per_acre": float(profit_per_acre),
            "cost_breakdown": breakdown,
            "financial_health": "Profitable" if net_profit > 0 else ("Break Even" if net_profit == 0 else "Loss Risk")
        }, status=status.HTTP_200_OK)
