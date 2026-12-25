from django.db import models

class FertilizerProduct(models.Model):
    class Category(models.TextChoices):
        CHEMICAL_NPK = 'CHEMICAL_NPK', 'NPK Complex & Straight Chemical'
        BIO_FERTILIZER = 'BIO_FERTILIZER', 'Bio-Fertilizer / Microbials'
        ORGANIC_MANURE = 'ORGANIC_MANURE', 'Organic Manure & Compost'
        PESTICIDE = 'PESTICIDE', 'Pesticide / Insecticide'
        FUNGICIDE = 'FUNGICIDE', 'Fungicide'
        HERBICIDE = 'HERBICIDE', 'Herbicide / Weedicide'

    class ToxicityLevel(models.TextChoices):
        GREEN = 'GREEN', 'Slightly Toxic (Green Triangle - Safe)'
        BLUE = 'BLUE', 'Moderately Toxic (Blue Triangle - Caution)'
        YELLOW = 'YELLOW', 'Highly Toxic (Yellow Triangle - Danger)'
        RED = 'RED', 'Extremely Toxic (Red Triangle - Poison)'

    class ApplicationMethod(models.TextChoices):
        BROADCAST = 'BROADCAST', 'Soil Broadcasting'
        FOLIAR_SPRAY = 'FOLIAR_SPRAY', 'Foliar Spray'
        DRIP_FERTIGATION = 'DRIP_FERTIGATION', 'Drip / Fertigation'
        SEED_TREATMENT = 'SEED_TREATMENT', 'Seed Treatment'
        BASAL_BAND = 'BASAL_BAND', 'Basal Band Placement'

    name = models.CharField(max_length=150)
    category = models.CharField(max_length=30, choices=Category.choices, default=Category.CHEMICAL_NPK)
    npk_ratio = models.CharField(max_length=50, blank=True, default='N/A', help_text="e.g. 46:0:0, 18:46:0, 0:0:60")
    target_crops = models.CharField(max_length=255, default='All field and vegetable crops')
    standard_dosage = models.CharField(max_length=150, default='45-50 kg/acre')
    application_method = models.CharField(max_length=30, choices=ApplicationMethod.choices, default=ApplicationMethod.BROADCAST)
    safety_precautions = models.TextField(help_text="Safety gear, handling, and first aid tips")
    toxicity_level = models.CharField(max_length=20, choices=ToxicityLevel.choices, default=ToxicityLevel.GREEN)
    withholding_period_days = models.PositiveIntegerField(default=7, help_text="Days between last application and crop harvest")
    description = models.TextField()
    image_url = models.CharField(max_length=500, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['category', 'name']

    def __str__(self):
        return f"{self.name} [{self.get_category_display()}]"


class CropFertilizerRequirement(models.Model):
    crop_name = models.CharField(max_length=100, unique=True)
    n_kg_per_acre = models.DecimalField(max_digits=5, decimal_places=1, default=48.0, help_text="Nitrogen (N) kg/acre")
    p_kg_per_acre = models.DecimalField(max_digits=5, decimal_places=1, default=24.0, help_text="Phosphorus (P2O5) kg/acre")
    k_kg_per_acre = models.DecimalField(max_digits=5, decimal_places=1, default=16.0, help_text="Potassium (K2O) kg/acre")
    basal_ratio = models.DecimalField(max_digits=3, decimal_places=2, default=0.50)
    topdress1_ratio = models.DecimalField(max_digits=3, decimal_places=2, default=0.25)
    topdress2_ratio = models.DecimalField(max_digits=3, decimal_places=2, default=0.25)
    application_advice = models.TextField(blank=True, default='')

    def __str__(self):
        return f"{self.crop_name}: N:{self.n_kg_per_acre} P:{self.p_kg_per_acre} K:{self.k_kg_per_acre} kg/acre"
