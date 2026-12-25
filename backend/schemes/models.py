from django.db import models

class GovernmentScheme(models.Model):
    class SponsoringAgency(models.TextChoices):
        CENTRAL = 'CENTRAL', 'Central Government of India'
        STATE = 'STATE', 'State Government'
        NABARD = 'NABARD', 'NABARD / Banking Institution'

    class Category(models.TextChoices):
        DIRECT_BENEFIT = 'DIRECT_BENEFIT', 'Income Support & Direct Benefit (DBT)'
        INSURANCE = 'INSURANCE', 'Crop Insurance & Risk Coverage'
        CREDIT_LOAN = 'CREDIT_LOAN', 'Kisan Credit & Subsidized Loans'
        SUBSIDY_MACHINERY = 'SUBSIDY_MACHINERY', 'Farm Machinery, Tractors & Drone Subsidy'
        IRRIGATION = 'IRRIGATION', 'Micro-Irrigation (Drip & Sprinkler)'
        ORGANIC_FARMING = 'ORGANIC_FARMING', 'Organic Farming & Soil Health'

    title = models.CharField(max_length=200)
    code = models.CharField(max_length=50, unique=True, help_text="e.g. PM-KISAN, PMFBY, KCC")
    sponsoring_agency = models.CharField(max_length=30, choices=SponsoringAgency.choices, default=SponsoringAgency.CENTRAL)
    state = models.CharField(max_length=100, default='All India', help_text="'All India' or specific state")
    category = models.CharField(max_length=30, choices=Category.choices, default=Category.DIRECT_BENEFIT)
    financial_benefit = models.TextField(help_text="Detailed financial assistance, cash transfer, or subsidy %")
    eligibility_summary = models.TextField(help_text="Clear eligibility conditions")
    max_land_holding_acres = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True, help_text="Leave blank if open to all land sizes")
    eligible_farmer_types = models.CharField(max_length=200, default='All Farmers, Small and Marginal')
    required_documents = models.TextField(help_text="Required documentation checklist")
    application_process = models.TextField(help_text="Step-by-step how to apply")
    official_portal_url = models.URLField(max_length=500, default='https://pmkisan.gov.in')
    helpline_number = models.CharField(max_length=100, default='1800-180-1551 (Kisan Call Center)')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sponsoring_agency', 'category', 'title']

    def __str__(self):
        return f"{self.code} - {self.title}"
