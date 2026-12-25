from django.db import models
from django.conf import settings
from datetime import date

class MandiPrice(models.Model):
    commodity = models.CharField(max_length=120)
    variety = models.CharField(max_length=100, blank=True, default='FAQ / Standard')
    state = models.CharField(max_length=100)
    district = models.CharField(max_length=100)
    market_center = models.CharField(max_length=150, help_text="APMC Mandi Name")
    min_price = models.DecimalField(max_digits=8, decimal_places=2, help_text="INR per Quintal (100 kg)")
    max_price = models.DecimalField(max_digits=8, decimal_places=2, help_text="INR per Quintal")
    modal_price = models.DecimalField(max_digits=8, decimal_places=2, help_text="Average / Modal INR per Quintal")
    price_date = models.DateField(default=date.today)
    trend_change_percent = models.DecimalField(max_digits=5, decimal_places=2, default=0.0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-price_date', 'commodity']

    def __str__(self):
        return f"{self.commodity} ({self.market_center}, {self.district}): ₹{self.modal_price}/Qtl"


class FarmerWatchlist(models.Model):
    farmer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='mandi_watchlist')
    commodity = models.CharField(max_length=120)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('farmer', 'commodity')

    def __str__(self):
        return f"{self.farmer.email} watching {self.commodity}"
