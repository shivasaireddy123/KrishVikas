from django.db import models
from django.conf import settings
from datetime import date, timedelta

class AgriculturalAdvisory(models.Model):
    class AdvisoryType(models.TextChoices):
        WEATHER = 'WEATHER', 'Weather Alert'
        PEST_WARNING = 'PEST_WARNING', 'Pest & Disease Outbreak'
        IRRIGATION_ALERT = 'IRRIGATION_ALERT', 'Irrigation Guidance'
        GENERAL = 'GENERAL', 'General Farm Advisory'

    class Severity(models.TextChoices):
        NORMAL = 'NORMAL', 'Info / Advisory'
        WARNING = 'WARNING', 'Warning / Action Recommended'
        CRITICAL = 'CRITICAL', 'Critical Alert / Immediate Action'

    title = models.CharField(max_length=200)
    advisory_type = models.CharField(max_length=30, choices=AdvisoryType.choices, default=AdvisoryType.WEATHER)
    severity = models.CharField(max_length=20, choices=Severity.choices, default=Severity.NORMAL)
    target_state = models.CharField(max_length=100, default='All')
    target_district = models.CharField(max_length=100, default='All')
    affected_crop = models.CharField(max_length=120, blank=True, default='All Crops')
    description = models.TextField()
    action_recommendation = models.TextField()
    valid_until = models.DateField(default=date.today)
    broadcasted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='broadcasted_advisories'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.severity}] {self.title} ({self.target_state}/{self.target_district})"

    @property
    def is_active(self):
        return self.valid_until >= date.today()
