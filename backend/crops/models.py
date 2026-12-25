from django.db import models
from django.conf import settings
from datetime import date

class Crop(models.Model):
    class Season(models.TextChoices):
        KHARIF = 'KHARIF', 'Kharif (Monsoon / Autumn)'
        RABI = 'RABI', 'Rabi (Winter / Spring)'
        ZAID = 'ZAID', 'Zaid (Summer)'
        ALL_SEASON = 'ALL_SEASON', 'All Season'

    class Category(models.TextChoices):
        CEREAL = 'CEREAL', 'Cereals & Grains'
        PULSE = 'PULSE', 'Pulses & Legumes'
        OILSEED = 'OILSEED', 'Oilseeds'
        CASH_CROP = 'CASH_CROP', 'Cash Crops'
        VEGETABLE = 'VEGETABLE', 'Vegetables'
        FRUIT = 'FRUIT', 'Fruits'

    class WaterRequirement(models.TextChoices):
        LOW = 'LOW', 'Low (300-500 mm)'
        MEDIUM = 'MEDIUM', 'Medium (500-800 mm)'
        HIGH = 'HIGH', 'High (> 800 mm)'

    name = models.CharField(max_length=120, unique=True)
    botanical_name = models.CharField(max_length=150, blank=True)
    category = models.CharField(max_length=30, choices=Category.choices, default=Category.CEREAL)
    season = models.CharField(max_length=20, choices=Season.choices, default=Season.KHARIF)
    suitable_soils = models.CharField(max_length=255, default='Loamy, Alluvial, Clay Loam')
    optimal_temp_min = models.DecimalField(max_digits=4, decimal_places=1, default=18.0)
    optimal_temp_max = models.DecimalField(max_digits=4, decimal_places=1, default=32.0)
    water_requirement = models.CharField(max_length=20, choices=WaterRequirement.choices, default=WaterRequirement.MEDIUM)
    duration_days = models.PositiveIntegerField(default=120, help_text="Total crop duration from sowing to harvest in days")
    seed_rate = models.CharField(max_length=100, default='40 kg/acre')
    spacing = models.CharField(max_length=100, default='22.5 cm x 10 cm')
    yield_per_acre_avg = models.CharField(max_length=100, default='18 - 24 Quintals/acre')
    description = models.TextField()
    sowing_instructions = models.TextField(blank=True)
    irrigation_guide = models.TextField(blank=True)
    fertilizer_schedule = models.TextField(blank=True)
    harvesting_guide = models.TextField(blank=True)
    image_url = models.CharField(max_length=500, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.get_season_display()})"


class CultivationStage(models.Model):
    class StageName(models.TextChoices):
        SOWING = 'SOWING', 'Sowing & Germination'
        VEGETATIVE = 'VEGETATIVE', 'Vegetative Growth & Tillering'
        FLOWERING = 'FLOWERING', 'Flowering & Booting'
        FRUITING = 'FRUITING', 'Grain / Fruit Development'
        MATURITY = 'MATURITY', 'Maturity & Harvesting'

    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name='stages')
    stage_name = models.CharField(max_length=30, choices=StageName.choices)
    day_start = models.PositiveIntegerField(help_text="Starting day count from sowing")
    day_end = models.PositiveIntegerField(help_text="Ending day count from sowing")
    water_guidance = models.TextField()
    fertilizer_guidance = models.TextField()
    pest_watch = models.TextField()
    key_activities = models.TextField()

    class Meta:
        ordering = ['day_start']

    def __str__(self):
        return f"{self.crop.name} - {self.get_stage_name_display()} (Days {self.day_start}-{self.day_end})"


class FarmerCrop(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active Standing Crop'
        HARVESTED = 'HARVESTED', 'Harvested'

    farmer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='farmer_crops')
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name='farmer_instances')
    variety = models.CharField(max_length=120, blank=True, default='')
    acres_allocated = models.DecimalField(max_digits=6, decimal_places=2, default=1.0)
    sowing_date = models.DateField(default=date.today)
    expected_harvest_date = models.DateField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.farmer.email} - {self.crop.name} ({self.acres_allocated} acres)"

    @property
    def days_since_sowing(self):
        delta = (date.today() - self.sowing_date).days
        return max(delta, 0)

    @property
    def current_stage(self):
        days = self.days_since_sowing
        matching_stage = self.crop.stages.filter(day_start__lte=days, day_end__gte=days).first()
        if matching_stage:
            return {
                "stage_name": matching_stage.stage_name,
                "display": matching_stage.get_stage_name_display(),
                "day_start": matching_stage.day_start,
                "day_end": matching_stage.day_end,
                "water_guidance": matching_stage.water_guidance,
                "fertilizer_guidance": matching_stage.fertilizer_guidance,
                "pest_watch": matching_stage.pest_watch,
                "key_activities": matching_stage.key_activities
            }
        elif days > self.crop.duration_days:
            return {
                "stage_name": "MATURITY",
                "display": "Ready for Harvest / Mature",
                "water_guidance": "Cease irrigation 7-10 days before harvesting to facilitate grain drying.",
                "fertilizer_guidance": "No further fertilizer needed.",
                "pest_watch": "Watch for storage pests during pre-harvest drying.",
                "key_activities": "Harvest during dry, sunny weather."
            }
        else:
            first_stage = self.crop.stages.first()
            if first_stage:
                return {
                    "stage_name": first_stage.stage_name,
                    "display": first_stage.get_stage_name_display(),
                    "day_start": first_stage.day_start,
                    "day_end": first_stage.day_end,
                    "water_guidance": first_stage.water_guidance,
                    "fertilizer_guidance": first_stage.fertilizer_guidance,
                    "pest_watch": first_stage.pest_watch,
                    "key_activities": first_stage.key_activities
                }
            return {
                "stage_name": "ACTIVE",
                "display": "Active Growth",
                "water_guidance": "Maintain adequate field moisture.",
                "fertilizer_guidance": "Follow standard crop schedule.",
                "pest_watch": "Monitor for common pests.",
                "key_activities": "Regular field scouting."
            }
