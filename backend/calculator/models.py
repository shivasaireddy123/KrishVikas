from django.db import models
from django.conf import settings
from decimal import Decimal

class FarmBudget(models.Model):
    farmer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='farm_budgets')
    crop_name = models.CharField(max_length=120)
    season = models.CharField(max_length=100, default='Kharif 2026')
    land_acres = models.DecimalField(max_digits=6, decimal_places=2, default=1.0)

    # Cost breakdown items (in INR)
    seed_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    land_prep_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    fertilizer_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    pesticide_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    irrigation_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    labor_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    machinery_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    transport_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    other_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    total_cost = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)

    # Revenue & Output
    expected_yield_quintals = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    market_price_per_quintal = models.DecimalField(max_digits=8, decimal_places=2, default=0.0)
    subsidies_received = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    gross_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)

    # Analytics
    net_profit = models.DecimalField(max_digits=12, decimal_places=2, default=0.0)
    roi_percentage = models.DecimalField(max_digits=7, decimal_places=2, default=0.0)
    cost_per_acre = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)

    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.farmer.email} - {self.crop_name} ({self.season}): Net ₹{self.net_profit}"

    def calculate_totals(self):
        """Computes cost, revenue, net profit, ROI, and cost/acre."""
        self.total_cost = (
            self.seed_cost + self.land_prep_cost + self.fertilizer_cost +
            self.pesticide_cost + self.irrigation_cost + self.labor_cost +
            self.machinery_cost + self.transport_cost + self.other_cost
        )
        crop_sales = self.expected_yield_quintals * self.market_price_per_quintal
        self.gross_revenue = crop_sales + self.subsidies_received
        self.net_profit = self.gross_revenue - self.total_cost

        if self.total_cost > 0:
            self.roi_percentage = round((self.net_profit / self.total_cost) * Decimal('100.0'), 2)
        else:
            self.roi_percentage = Decimal('0.0')

        if self.land_acres > 0:
            self.cost_per_acre = round(self.total_cost / self.land_acres, 2)
        else:
            self.cost_per_acre = self.total_cost

    def save(self, *args, **kwargs):
        self.calculate_totals()
        super().save(*args, **kwargs)
