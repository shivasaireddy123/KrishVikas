from django.db import models
from django.conf import settings

class CropDisease(models.Model):
    class PathogenType(models.TextChoices):
        FUNGAL = 'FUNGAL', 'Fungal Infection'
        BACTERIAL = 'BACTERIAL', 'Bacterial Disease'
        VIRAL = 'VIRAL', 'Viral Infection'
        PEST = 'PEST', 'Insect / Pest Infestation'
        NUTRIENT_DEFICIENCY = 'NUTRIENT_DEFICIENCY', 'Nutrient Deficiency'

    class SeverityLevel(models.TextChoices):
        LOW = 'LOW', 'Low Severity - Early Stage'
        MEDIUM = 'MEDIUM', 'Moderate Severity - Active Spreading'
        HIGH = 'HIGH', 'High Severity - Crop Damage Risk'
        CRITICAL = 'CRITICAL', 'Critical - Immediate Intervention Required'

    name = models.CharField(max_length=150)
    crop_name = models.CharField(max_length=100)
    pathogen_type = models.CharField(max_length=30, choices=PathogenType.choices, default=PathogenType.FUNGAL)
    severity_level = models.CharField(max_length=20, choices=SeverityLevel.choices, default=SeverityLevel.MEDIUM)
    visual_symptoms = models.TextField(help_text="Key visible characteristics on leaves, stems, or fruits")
    immediate_action = models.TextField(help_text="Emergency containment actions to execute within 24 hours")
    organic_treatment = models.TextField(help_text="Bio-fungicides, neem formulations, and organic remedies")
    chemical_treatment = models.TextField(help_text="Recommended chemical fungicides/pesticides with precise dosage")
    prevention_tips = models.TextField(help_text="Proactive agronomic practices to avoid recurrence")
    sample_image_url = models.CharField(max_length=500, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['crop_name', 'name']

    def __str__(self):
        return f"{self.crop_name} - {self.name} ({self.get_severity_level_display()})"


class DiseaseScan(models.Model):
    farmer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='disease_scans',
        null=True,
        blank=True
    )
    uploaded_image = models.ImageField(upload_to='disease_scans/')
    crop_name = models.CharField(max_length=100, default='General')
    detected_disease = models.ForeignKey(
        CropDisease,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='scan_instances'
    )
    confidence_score = models.DecimalField(max_digits=5, decimal_places=2, default=92.5)
    farmer_notes = models.TextField(blank=True, default='')
    scanned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-scanned_at']

    def __str__(self):
        disease_name = self.detected_disease.name if self.detected_disease else "Unknown Disease"
        return f"Scan #{self.id}: {self.crop_name} - {disease_name} ({self.confidence_score}%)"
