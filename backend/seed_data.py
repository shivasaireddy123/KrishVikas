"""
Database Seeding Script for KrishiVikas (AgroSmart)
Populates realistic demo accounts, crops, cultivation stages,
diseases, fertilizers, mandi market prices, and government schemes.
"""

import os
import sys
from datetime import date, timedelta
from decimal import Decimal

# Setup Django environment
backend_path = os.path.dirname(os.path.abspath(__file__))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()

from accounts.models import User, FarmerProfile, OfficerProfile
from crops.models import Crop, CultivationStage, FarmerCrop
from advisory.models import AgriculturalAdvisory
from disease_detection.models import CropDisease
from fertilizers.models import FertilizerProduct, CropFertilizerRequirement
from market.models import MandiPrice
from schemes.models import GovernmentScheme
from calculator.models import FarmBudget

def seed_database():
    print("[*] Starting database seeding for KrishiVikas...")

    # 1. Demo Officer / Admin User
    officer_email = "officer@krishivikas.org"
    officer_user, created = User.objects.get_or_create(
        email=officer_email,
        defaults={
            "username": "officer_rajesh",
            "first_name": "Dr. Rajesh",
            "last_name": "Sharma",
            "phone_number": "+91 98765 43210",
            "role": User.Role.OFFICER,
            "is_email_verified": True,
            "is_staff": True,
            "is_superuser": True
        }
    )
    if created:
        officer_user.set_password("Officer@12345")
        officer_user.save()
        OfficerProfile.objects.create(
            user=officer_user,
            designation="Senior Agronomist & Extension Officer",
            department="State Department of Agriculture & Farmers Welfare",
            jurisdiction_state="Maharashtra",
            jurisdiction_district="Pune",
            badge_number="MH-AGRI-2024-884"
        )
        print(f"Created Officer account: {officer_email} / Officer@12345")
    else:
        print(f"Officer account already exists: {officer_email}")

    # 2. Demo Farmer User
    farmer_email = "farmer@krishivikas.org"
    farmer_user, created = User.objects.get_or_create(
        email=farmer_email,
        defaults={
            "username": "ramesh_patel",
            "first_name": "Ramesh",
            "last_name": "Patel",
            "phone_number": "+91 98230 11223",
            "role": User.Role.FARMER,
            "is_email_verified": True
        }
    )
    if created:
        farmer_user.set_password("Farmer@12345")
        farmer_user.save()
        FarmerProfile.objects.create(
            user=farmer_user,
            state="Maharashtra",
            district="Pune",
            village="Haveli",
            total_land_acres=Decimal("5.0"),
            soil_type=FarmerProfile.SoilType.BLACK,
            primary_water_source=FarmerProfile.WaterSource.BOREWELL,
            farming_experience_years=8
        )
        print(f"Created Farmer account: {farmer_email} / Farmer@12345")
    else:
        print(f"Farmer account already exists: {farmer_email}")

    # 3. Crops & Cultivation Guides
    crops_data = [
        {
            "name": "Wheat",
            "botanical_name": "Triticum aestivum",
            "category": Crop.Category.CEREAL,
            "season": Crop.Season.RABI,
            "suitable_soils": "Loamy, Alluvial, Clay Loam",
            "optimal_temp_min": Decimal("12.0"),
            "optimal_temp_max": Decimal("25.0"),
            "water_requirement": Crop.WaterRequirement.MEDIUM,
            "duration_days": 125,
            "seed_rate": "40 - 50 kg/acre",
            "spacing": "20 - 22.5 cm between rows",
            "yield_per_acre_avg": "18 - 22 Quintals/acre",
            "description": "Wheat is the staple food grain of northern and central plains. Thrives best in cool, moist winter growing conditions followed by warm, dry weather during grain ripening.",
            "sowing_instructions": "Sow in lines using seed-cum-fertilizer drill at 4-5 cm depth. Optimal sowing time is 1st to 20th November.",
            "irrigation_guide": "5-6 irrigations required: Crown root initiation (CRI at 21 days), Tillering (40-45 days), Late Jointing (60-65 days), Flowering (80-85 days), Milking (100-105 days).",
            "fertilizer_schedule": "NPK 50:25:18 kg/acre. Apply full P & K and 1/3 N at sowing. Remaining N split at 1st irrigation (21 days) and 2nd irrigation (45 days).",
            "harvesting_guide": "Harvest when straw turns golden yellow and moisture content in grain drops below 14% to prevent storage infestation.",
            "stages": [
                {"stage": "SOWING", "start": 0, "end": 15, "water": "Pre-sowing irrigation (Paleva) to ensure moist seedbed.", "fert": "Basal dose: DAP 54 kg + MOP 30 kg + Urea 25 kg.", "pest": "Seed treatment with Carboxin/Thiram against loose smut.", "activities": "Land leveling, seed treatment, line drilling."},
                {"stage": "VEGETATIVE", "start": 16, "end": 45, "water": "Critical CRI irrigation at 21 days; 2nd irrigation at 42 days.", "fert": "Top dress Urea 35 kg per acre during 1st irrigation.", "pest": "Monitor for broadleaf weeds; apply Clodinafop / 2,4-D if needed.", "activities": "Hoeing, weeding, first split nitrogen."},
                {"stage": "FLOWERING", "start": 46, "end": 75, "water": "Ensure soil moisture at booting and flowering. No water stress.", "fert": "Final top dress Urea 25 kg per acre.", "pest": "Scout for Yellow/Brown rust pustules and aphids.", "activities": "Foliar spray of 0.2% Boron for uniform earhead emergence."},
                {"stage": "FRUITING", "start": 76, "end": 105, "water": "Milk and dough stage irrigation during calm wind hours to avoid lodging.", "fert": "No chemical fertilizers required at this stage.", "pest": "Monitor for armyworm or head blight.", "activities": "Bird scaring and lodging prevention."},
                {"stage": "MATURITY", "start": 106, "end": 125, "water": "Stop irrigation 12 days before harvest.", "fert": "None.", "pest": "Ensure clean storage bins.", "activities": "Combine harvesting when grain snaps crisp between teeth."}
            ]
        },
        {
            "name": "Paddy / Rice",
            "botanical_name": "Oryza sativa",
            "category": Crop.Category.CEREAL,
            "season": Crop.Season.KHARIF,
            "suitable_soils": "Clay, Clay Loam, Alluvial",
            "optimal_temp_min": Decimal("20.0"),
            "optimal_temp_max": Decimal("35.0"),
            "water_requirement": Crop.WaterRequirement.HIGH,
            "duration_days": 135,
            "seed_rate": "8 - 10 kg/acre (Transplanted)",
            "spacing": "20 cm x 15 cm",
            "yield_per_acre_avg": "24 - 30 Quintals/acre",
            "description": "Primary staple food crop. Requires flooded puddled soil with high water retention capacity during active tillering and panicle development.",
            "sowing_instructions": "Raise 21-25 days old nursery seedlings. Transplant 2-3 seedlings per hill in well-puddled field with 2-3 cm standing water.",
            "irrigation_guide": "Maintain 3-5 cm shallow standing water during tillering and panicle initiation. Alternate wetting and drying (AWD) saves water.",
            "fertilizer_schedule": "NPK 48:24:20 kg/acre. Apply Zinc Sulphate 10 kg/acre as basal to prevent Khaira disease. Split Urea 50% basal, 25% active tillering, 25% panicle initiation.",
            "harvesting_guide": "Drain field 10 days prior to harvest. Harvest when 80-85% of panicles turn golden yellow.",
            "stages": [
                {"stage": "SOWING", "start": 0, "end": 25, "water": "Keep nursery bed moist; puddle main field with 5cm standing water.", "fert": "Basal: DAP 52 kg + MOP 33 kg + Zinc Sulphate 10 kg.", "pest": "Seed dip in Carbendazim solution before nursery sowing.", "activities": "Nursery management, puddling, transplanting."},
                {"stage": "VEGETATIVE", "start": 26, "end": 60, "water": "Shallow water depth (3-5 cm) for optimal tillering.", "fert": "First split Urea 35 kg at 20-25 days after transplanting.", "pest": "Watch for stem borer dead hearts and leaf folder folds.", "activities": "Cono-weeder operation or manual weeding."},
                {"stage": "FLOWERING", "start": 61, "end": 90, "water": "Continuous thin water layer (3 cm); do not allow soil to crack.", "fert": "Second split Urea 25 kg at panicle initiation.", "pest": "Scout for rice blast (diamond spindle lesions) and brown planthopper.", "activities": "Maintain water table and apply bio-agent Trichogramma."},
                {"stage": "FRUITING", "start": 91, "end": 115, "water": "Maintain saturated soil during milk and soft dough stage.", "fert": "Foliar spray of 1% 13:0:45 (Potassium Nitrate) for plump grains.", "pest": "Inspect for Gandhi bug emitting odor on milky grains.", "activities": "Field scouting and water drainage planning."},
                {"stage": "MATURITY", "start": 116, "end": 135, "water": "Complete water withdrawal 10-14 days before harvest.", "fert": "None.", "pest": "Rodent control in ripening field.", "activities": "Harvesting and threshing with combine or manual sickle."}
            ]
        },
        {
            "name": "Cotton",
            "botanical_name": "Gossypium hirsutum",
            "category": Crop.Category.CASH_CROP,
            "season": Crop.Season.KHARIF,
            "suitable_soils": "Black Cotton Soil, Deep Loam",
            "optimal_temp_min": Decimal("21.0"),
            "optimal_temp_max": Decimal("35.0"),
            "water_requirement": Crop.WaterRequirement.MEDIUM,
            "duration_days": 160,
            "seed_rate": "1.5 - 2 kg/acre (Bt Hybrid)",
            "spacing": "90 cm x 60 cm or 120 cm x 45 cm",
            "yield_per_acre_avg": "10 - 14 Quintals/acre",
            "description": "King of natural fibers. Deep tap root enables drought tolerance, but sensitive to waterlogging. Requires warm days and plentiful sunshine during boll opening.",
            "sowing_instructions": "Dibble 1-2 seeds per hill on ridges at 3-4 cm depth following early monsoon showers.",
            "irrigation_guide": "Critical irrigation at square formation, peak flowering, and boll development. Drip irrigation increases boll size significantly.",
            "fertilizer_schedule": "NPK 45:22:22 kg/acre. Split nitrogen: 25% basal, 50% at squaring, 25% at peak flowering. Spray Magnesium Sulphate 1% to prevent leaf reddening.",
            "harvesting_guide": "Pick seed cotton in dry morning hours after dew has evaporated. Pick clean bolls without leaf bract trash.",
            "stages": [
                {"stage": "SOWING", "start": 0, "end": 20, "water": "Moist soil bed for uniform germination.", "fert": "Basal dose: DAP 48 kg + MOP 36 kg.", "pest": "Seed treated with Imidacloprid against early sucking pests.", "activities": "Ridge making, dibbling, gap filling within 10 days."},
                {"stage": "VEGETATIVE", "start": 21, "end": 55, "water": "Hoeing after rains to preserve soil moisture; irrigate if dry spell >15 days.", "fert": "Top dress Urea 30 kg at 35-40 days.", "pest": "Install pheromone traps for pink bollworm and yellow sticky traps.", "activities": "Inter-row weeding, earthing up ridges."},
                {"stage": "FLOWERING", "start": 56, "end": 95, "water": "Peak square and flower formation: maintain steady moisture.", "fert": "Top dress Urea 30 kg + spray 1% Magnesium Sulphate.", "pest": "Scout for pink bollworm rosette flowers and whiteflies.", "activities": "Nipping/detopping terminal shoots at 90 days to promote bolls."},
                {"stage": "FRUITING", "start": 96, "end": 135, "water": "Boll maturation stage: irrigate at 15-day intervals.", "fert": "Foliar spray of 0.5% Planofix (NAA) to prevent boll drop.", "pest": "Watch for boll rot and stainers.", "activities": "Scouting and selective boll retention monitoring."},
                {"stage": "MATURITY", "start": 136, "end": 160, "water": "Taper off irrigation to facilitate clean boll bursting.", "fert": "None.", "pest": "Protect harvested cotton from moisture.", "activities": "1st and 2nd picking of fluffy white bolls in dry sun."}
            ]
        },
        {
            "name": "Tomato",
            "botanical_name": "Solanum lycopersicum",
            "category": Crop.Category.VEGETABLE,
            "season": Crop.Season.ALL_SEASON,
            "suitable_soils": "Sandy Loam, Loam, Well-drained Red Soil",
            "optimal_temp_min": Decimal("18.0"),
            "optimal_temp_max": Decimal("30.0"),
            "water_requirement": Crop.WaterRequirement.MEDIUM,
            "duration_days": 110,
            "seed_rate": "60 - 80 grams/acre (Hybrid)",
            "spacing": "90 cm x 45 cm (Staked)",
            "yield_per_acre_avg": "200 - 300 Quintals/acre",
            "description": "High-value commercial vegetable crop. Requires staking / trellising and continuous nutrient feeding for high fruit yields.",
            "sowing_instructions": "Transplant 25-30 days old healthy seedlings on raised beds with silver-black mulch film and drip line.",
            "irrigation_guide": "Drip irrigation daily (1-2 hours depending on temperature). Avoid overhead sprinkler irrigation to reduce foliar blight.",
            "fertilizer_schedule": "Basal: 10 tons FYM + DAP 50 kg + MOP 40 kg. Fertigate weekly with water soluble 19:19:19 and Calcium Nitrate.",
            "harvesting_guide": "Harvest at breaker/turning stage for long-distance transport, or pink-red ripe stage for local mandi marketing.",
            "stages": [
                {"stage": "SOWING", "start": 0, "end": 25, "water": "Bed saturation prior to transplanting; light daily drip.", "fert": "Basal: DAP 50 kg + MOP 40 kg + Neem cake 100 kg.", "pest": "Drench seedling roots with Imidacloprid against virus vectors.", "activities": "Bed preparation, mulching, transplanting."},
                {"stage": "VEGETATIVE", "start": 26, "end": 45, "water": "Maintain 70-80% field capacity with drip fertigation.", "fert": "Fertigate with 19:19:19 @ 3 kg/acre every 4th day.", "pest": "Watch for Leaf miner serpentine tunnels and Early blight spots.", "activities": "Staking with bamboo poles and twining strings."},
                {"stage": "FLOWERING", "start": 46, "end": 65, "water": "Consistent moisture to prevent blossom-end rot.", "fert": "Spray Calcium Nitrate 5g/L + Boron 1g/L.", "pest": "Scout for Tomato fruit borer (Helicoverpa) and whitefly.", "activities": "Pruning lower side suckers up to first flower cluster."},
                {"stage": "FRUITING", "start": 66, "end": 90, "water": "Avoid erratic dry-wet spells to prevent fruit cracking.", "fert": "Fertigate with 0:0:50 (Potassium sulphate) for fruit firmness.", "pest": "Monitor for Late blight and pinworm.", "activities": "Fruit thinning and cluster support."},
                {"stage": "MATURITY", "start": 91, "end": 110, "water": "Light irrigation between pickings.", "fert": "Maintain maintenance micronutrient spray.", "pest": "Post-harvest cleaning.", "activities": "Multi-stage picking every 3-4 days in plastic crates."}
            ]
        },
        {
            "name": "Maize / Corn",
            "botanical_name": "Zea mays",
            "category": Crop.Category.CEREAL,
            "season": Crop.Season.KHARIF,
            "suitable_soils": "Loamy, Alluvial, Well-drained Clay Loam",
            "optimal_temp_min": Decimal("18.0"),
            "optimal_temp_max": Decimal("32.0"),
            "water_requirement": Crop.WaterRequirement.MEDIUM,
            "duration_days": 105,
            "seed_rate": "7 - 8 kg/acre",
            "spacing": "60 cm x 20 cm",
            "yield_per_acre_avg": "25 - 32 Quintals/acre",
            "description": "High yield potential 'miracle crop' used for food, livestock feed, and industrial starch. Highly responsive to nitrogen fertilization.",
            "sowing_instructions": "Dibble on ridges or flat beds at 4 cm depth. Ensure adequate soil moisture at sowing.",
            "irrigation_guide": "Critical water stages: Knee-high stage (30 days), Tasseling (50 days), Silking (60 days), and Grain filling (75 days).",
            "fertilizer_schedule": "NPK 48:24:16 kg/acre. Apply 1/3 N + full P & K at planting. Top-dress 1/3 N at knee-high and 1/3 N at tasseling.",
            "harvesting_guide": "Harvest when cob husk leaves turn dry and papery white, and black layer forms at the base of grain.",
            "stages": [
                {"stage": "SOWING", "start": 0, "end": 15, "water": "Pre-sowing irrigation or sow immediately after onset of rains.", "fert": "Basal: DAP 52 kg + MOP 26 kg + Urea 25 kg.", "pest": "Seed treatment with Cyantraniliprole against Fall Armyworm.", "activities": "Sowing, ridge compaction, bird deterrence."},
                {"stage": "VEGETATIVE", "start": 16, "end": 45, "water": "Knee-high stage irrigation.", "fert": "Top-dress Urea 35 kg per acre.", "pest": "Critical watch for Fall Armyworm (FAW) whorl feeding. Apply Emamectin benzoate if frass observed.", "activities": "Weeding and earthing up around root crowns."},
                {"stage": "FLOWERING", "start": 46, "end": 65, "water": "Do not allow drought stress during tasseling and silking.", "fert": "Final top-dress Urea 25 kg.", "pest": "Scout for stem borer and corn earworm on emerging silks.", "activities": "Maintaining field aeration."},
                {"stage": "FRUITING", "start": 66, "end": 85, "water": "Irrigate at dough stage for complete grain filling.", "fert": "None.", "pest": "Watch for cob rots in continuous rainy conditions.", "activities": "Monitor cob development and kernel plumpness."},
                {"stage": "MATURITY", "start": 86, "end": 105, "water": "Field drying before harvesting.", "fert": "None.", "pest": "Protection against wild animals and birds.", "activities": "Cob harvesting and sun drying before mechanical shelling."}
            ]
        },
        {
            "name": "Soybean",
            "botanical_name": "Glycine max",
            "category": Crop.Category.OILSEED,
            "season": Crop.Season.KHARIF,
            "suitable_soils": "Black Soil, Clay Loam, Loam",
            "optimal_temp_min": Decimal("20.0"),
            "optimal_temp_max": Decimal("32.0"),
            "water_requirement": Crop.WaterRequirement.MEDIUM,
            "duration_days": 95,
            "seed_rate": "25 - 30 kg/acre",
            "spacing": "45 cm x 5 cm",
            "yield_per_acre_avg": "8 - 12 Quintals/acre",
            "description": "Rich in 40% protein and 20% edible oil. Leguminous crop that fixes atmospheric nitrogen through root nodule symbiosis.",
            "sowing_instructions": "Sow in lines at 3-4 cm depth when 75-100 mm monsoon rain has been received. Inoculate with Rhizobium japonicum.",
            "irrigation_guide": "Rainfed in monsoon. Life-saving irrigation at pod development stage during extended dry spells.",
            "fertilizer_schedule": "NPK 12:28:16 kg/acre. Starter nitrogen is sufficient as nodules supply subsequent nitrogen. Apply 10 kg Sulphur.",
            "harvesting_guide": "Harvest when leaves turn yellow and drop off, and pods make a rattling sound when shaken.",
            "stages": [
                {"stage": "SOWING", "start": 0, "end": 15, "water": "Sow on good soil moisture.", "fert": "Basal: SSP 175 kg (provides P + Sulphur) + MOP 26 kg + Urea 15 kg.", "pest": "Seed treatment with Thiram + Rhizobium culture.", "activities": "Line sowing, seed treatment with bio-fertilizers."},
                {"stage": "VEGETATIVE", "start": 16, "end": 35, "water": "Maintain weed-free conditions; interculture hoeing.", "fert": "No top-dress nitrogen needed; check root nodulation.", "pest": "Watch for Girdle beetle and stem fly.", "activities": "Inter-row weeding at 20-25 days."},
                {"stage": "FLOWERING", "start": 36, "end": 55, "water": "Avoid water stress during flower bloom.", "fert": "Spray 2% DAP or 0.2% Boron.", "pest": "Scout for Spodoptera semilooper caterpillar.", "activities": "Field scouting; spray Chlorantraniliprole if pest above ETL."},
                {"stage": "FRUITING", "start": 56, "end": 75, "water": "Pod filling stage: provide light irrigation if rains fail.", "fert": "None.", "pest": "Pod borer inspection.", "activities": "Inspect pod development."},
                {"stage": "MATURITY", "start": 76, "end": 95, "water": "Cease all irrigation.", "fert": "None.", "pest": "Rodent watch.", "activities": "Harvest before pod shattering occurs in hot sun."}
            ]
        }
    ]

    for cdata in crops_data:
        stages = cdata.pop("stages")
        crop, c_created = Crop.objects.get_or_create(name=cdata["name"], defaults=cdata)
        if c_created:
            for s in stages:
                CultivationStage.objects.create(
                    crop=crop,
                    stage_name=s["stage"],
                    day_start=s["start"],
                    day_end=s["end"],
                    water_guidance=s["water"],
                    fertilizer_guidance=s["fert"],
                    pest_watch=s["pest"],
                    key_activities=s["activities"]
                )
            print(f"Added crop & stages: {crop.name}")

    # Seed Farmer's Active Crop instances for Demo Farmer
    wheat_crop = Crop.objects.filter(name="Wheat").first()
    cotton_crop = Crop.objects.filter(name="Cotton").first()

    if wheat_crop and farmer_user:
        FarmerCrop.objects.get_or_create(
            farmer=farmer_user,
            crop=wheat_crop,
            defaults={
                "variety": "HD-2967 High Yielding",
                "acres_allocated": Decimal("3.0"),
                "sowing_date": date.today() - timedelta(days=32),
                "expected_harvest_date": date.today() + timedelta(days=93),
                "status": FarmerCrop.Status.ACTIVE,
                "notes": "Good germination. 1st split Urea applied at CRI stage. Crop looking lush green."
            }
        )

    if cotton_crop and farmer_user:
        FarmerCrop.objects.get_or_create(
            farmer=farmer_user,
            crop=cotton_crop,
            defaults={
                "variety": "Bollgard-II Hybrid",
                "acres_allocated": Decimal("2.0"),
                "sowing_date": date.today() - timedelta(days=68),
                "expected_harvest_date": date.today() + timedelta(days=92),
                "status": FarmerCrop.Status.ACTIVE,
                "notes": "Peak flowering stage. Pheromone traps installed for pink bollworm."
            }
        )
    print("Seeded active crops for demo farmer.")

    # 4. Crop Diseases Knowledge Base & Trained CV Dataset
    from disease_detection.diagnostic_engine import ensure_disease_catalog_seeded
    from disease_detection.trainer import load_or_train_model
    ensure_disease_catalog_seeded()
    model_info = load_or_train_model()
    print(f"Seeded {model_info['disease_classes_count']} Crop Diseases & CV model ({model_info['validation_accuracy']}% val accuracy).")

    # 5. Fertilizer & Pesticide Products
    fertilizers_data = [
        {
            "name": "Neem Coated Urea (46% N)",
            "category": FertilizerProduct.Category.CHEMICAL_NPK,
            "npk_ratio": "46:0:0",
            "target_crops": "All cereals, vegetables, cotton, sugarcane",
            "standard_dosage": "45 - 50 kg/acre (split application)",
            "application_method": FertilizerProduct.ApplicationMethod.BROADCAST,
            "safety_precautions": "Store in dry moisture-free warehouse. Wear gloves when broadcasting. Do not apply on waterlogged or completely dry soil.",
            "toxicity_level": FertilizerProduct.ToxicityLevel.GREEN,
            "withholding_period_days": 5,
            "description": "Essential primary nitrogenous fertilizer coated with neem oil to retard nitrification, minimizing nitrogen leaching and volatilization loss."
        },
        {
            "name": "Di-Ammonium Phosphate (DAP 18:46:0)",
            "category": FertilizerProduct.Category.CHEMICAL_NPK,
            "npk_ratio": "18:46:0",
            "target_crops": "Wheat, Paddy, Pulses, Oilseeds, Cotton",
            "standard_dosage": "50 kg/acre (basal dose)",
            "application_method": FertilizerProduct.ApplicationMethod.BASAL_BAND,
            "safety_precautions": "Place 4-5 cm below and to the side of seed furrow to avoid direct seed burn. Wash hands thoroughly with soap after handling.",
            "toxicity_level": FertilizerProduct.ToxicityLevel.GREEN,
            "withholding_period_days": 7,
            "description": "High-analysis phosphatic fertilizer providing 46% water-soluble P2O5 and 18% ammoniacal nitrogen for vigorous root establishment."
        },
        {
            "name": "Muriate of Potash (MOP 60% K2O)",
            "category": FertilizerProduct.Category.CHEMICAL_NPK,
            "npk_ratio": "0:0:60",
            "target_crops": "Paddy, Sugarcane, Potato, Cotton, Banana, Tomato",
            "standard_dosage": "25 - 35 kg/acre",
            "application_method": FertilizerProduct.ApplicationMethod.BROADCAST,
            "safety_precautions": "Avoid direct contact with tender foliage. Highly hygroscopic; keep bags tightly sealed.",
            "toxicity_level": FertilizerProduct.ToxicityLevel.GREEN,
            "withholding_period_days": 5,
            "description": "Primary source of potassium. Enhances drought resistance, prevents plant lodging, improves grain weight, and increases fruit shelf life."
        },
        {
            "name": "Single Super Phosphate (SSP 16% P2O5, 11% S)",
            "category": FertilizerProduct.Category.CHEMICAL_NPK,
            "npk_ratio": "0:16:0",
            "target_crops": "Mustard, Groundnut, Soybean, Pulses",
            "standard_dosage": "150 kg/acre",
            "application_method": FertilizerProduct.ApplicationMethod.BASAL_BAND,
            "safety_precautions": "Dust masks recommended during broadcasting in windy weather.",
            "toxicity_level": FertilizerProduct.ToxicityLevel.GREEN,
            "withholding_period_days": 7,
            "description": "Delivers available phosphorus along with 11% sulphur and 19% calcium. Excellent for oilseeds to boost oil percentage."
        },
        {
            "name": "Trichoderma Viride Bio-Fungicide",
            "category": FertilizerProduct.Category.BIO_FERTILIZER,
            "npk_ratio": "Biological Microorganism",
            "target_crops": "Pulses, Vegetables, Cotton, Cereals",
            "standard_dosage": "4g/kg seed or 1-2 kg/acre with 100 kg FYM",
            "application_method": FertilizerProduct.ApplicationMethod.SEED_TREATMENT,
            "safety_precautions": "Safe biological agent. Do not mix directly with synthetic chemical fungicides.",
            "toxicity_level": FertilizerProduct.ToxicityLevel.GREEN,
            "withholding_period_days": 0,
            "description": "Antagonistic beneficial fungus that parasitize soil-borne fungal pathogens causing root rot, damping-off, and collar rot."
        },
        {
            "name": "Mancozeb 75% WP Broad Spectrum Fungicide",
            "category": FertilizerProduct.Category.FUNGICIDE,
            "npk_ratio": "Contact Fungicide",
            "target_crops": "Tomato, Potato, Wheat, Chili, Groundnut",
            "standard_dosage": "2 - 2.5 grams per liter of water (500g/acre)",
            "application_method": FertilizerProduct.ApplicationMethod.FOLIAR_SPRAY,
            "safety_precautions": "Wear mask and gloves while preparing spray slurry. Spray in direction of wind. Do not eat or smoke during application.",
            "toxicity_level": FertilizerProduct.ToxicityLevel.BLUE,
            "withholding_period_days": 14,
            "description": "Contact dithiocarbamate fungicide with multisite action protecting foliage against early blight, late blight, rusts, and leaf spots."
        },
        {
            "name": "Chlorpyrifos 20% EC Insecticide",
            "category": FertilizerProduct.Category.PESTICIDE,
            "npk_ratio": "Organophosphate Insecticide",
            "target_crops": "Paddy, Cotton, Sugarcane (Soil termites & borers)",
            "standard_dosage": "1 - 1.5 liters per acre in irrigation water",
            "application_method": FertilizerProduct.ApplicationMethod.DRIP_FERTIGATION,
            "safety_precautions": "POISON: Store locked out of reach of children. Wear chemical goggles, rubber boots, and respirator. Antidote is Atropine.",
            "toxicity_level": FertilizerProduct.ToxicityLevel.YELLOW,
            "withholding_period_days": 21,
            "description": "Organophosphate insecticide acting on central nervous system. Used for soil termites, white grubs, and stem borers."
        }
    ]

    for f in fertilizers_data:
        FertilizerProduct.objects.get_or_create(name=f["name"], defaults=f)
    print("Seeded Fertilizer & Chemical Directory.")

    # 6. Mandi Market Prices (Realistic live rates across all 36 Indian States & UTs)
    from market.views import ensure_mandi_prices_seeded
    ensure_mandi_prices_seeded()
    print("Seeded Mandi Market Prices across all Indian States & UTs.")

    # 7. Government Agricultural Schemes
    schemes_data = [
        {
            "title": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
            "code": "PM-KISAN",
            "sponsoring_agency": GovernmentScheme.SponsoringAgency.CENTRAL,
            "state": "All India",
            "category": GovernmentScheme.Category.DIRECT_BENEFIT,
            "financial_benefit": "Direct income support of ₹6,000 per year transferred electronically in three equal installments of ₹2,000 directly into bank accounts of eligible farmer families.",
            "eligibility_summary": "All landholding farmer families with cultivable landholding in their names across rural and urban India. Institutional landholders and high income-tax payees are excluded.",
            "max_land_holding_acres": None,  # Open to all land sizes
            "eligible_farmer_types": "Small, Marginal, and Medium Landholding Farmers",
            "required_documents": "1. Aadhaar Card\n2. Proof of Land Ownership (7/12 extract, Khasra/Khatauni)\n3. Active Bank Passbook linked to Aadhaar\n4. Mobile Number for e-KYC OTP",
            "application_process": "Apply online at pmkisan.gov.in portal or via local Common Service Centers (CSC) / Village Agriculture Assistant.",
            "official_portal_url": "https://pmkisan.gov.in",
            "helpline_number": "155261 / 011-24300606"
        },
        {
            "title": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
            "code": "PMFBY",
            "sponsoring_agency": GovernmentScheme.SponsoringAgency.CENTRAL,
            "state": "All India",
            "category": GovernmentScheme.Category.INSURANCE,
            "financial_benefit": "Comprehensive crop insurance against non-preventable natural risks (drought, flood, unseasonal hail, pest outbreak). Farmers pay minimal premium: 2.0% for Kharif crops, 1.5% for Rabi crops, and 5.0% for annual commercial/horticultural crops. Balance premium is 100% subsidized by Government.",
            "eligibility_summary": "All farmers growing notified crops in notified areas, including sharecroppers and tenant farmers with cultivation tenancy proof.",
            "max_land_holding_acres": None,
            "eligible_farmer_types": "All Loanee and Non-Loanee Farmers",
            "required_documents": "1. Aadhaar Card\n2. Sowing Certificate / Self-Declaration\n3. Land Revenue Record (ROR / Khasra)\n4. Bank Account Passbook",
            "application_process": "Register on pmfby.gov.in portal, through bank branches before cut-off date (July 31 for Kharif, Dec 31 for Rabi), or at CSCs.",
            "official_portal_url": "https://pmfby.gov.in",
            "helpline_number": "1800-180-1551"
        },
        {
            "title": "Kisan Credit Card (KCC) Scheme",
            "code": "KCC",
            "sponsoring_agency": GovernmentScheme.SponsoringAgency.NABARD,
            "state": "All India",
            "category": GovernmentScheme.Category.CREDIT_LOAN,
            "financial_benefit": "Short-term agricultural production credit up to ₹3,00,000 at concessional interest rate of 7% per annum. Farmers who repay promptly receive an additional 3% Interest Subvention, reducing effective interest rate to just 4% per annum. No collateral required up to ₹1.6 Lakhs.",
            "eligibility_summary": "All individual landowning farmers, joint liability groups, tenant farmers, oral lessees, and sharecroppers.",
            "max_land_holding_acres": None,
            "eligible_farmer_types": "All Farmers, Animal Husbandry & Fishery Farmers",
            "required_documents": "1. Duly filled KCC application form\n2. Identity & Address proof (Aadhaar / Voter ID)\n3. Land record copy verified by Revenue Patwari\n4. Passport size photograph",
            "application_process": "Apply at any rural public sector bank, cooperative bank, or Regional Rural Bank (RRB) branch.",
            "official_portal_url": "https://www.myscheme.gov.in/schemes/kcc",
            "helpline_number": "1800-11-5526"
        },
        {
            "title": "Sub-Mission on Agricultural Mechanization (SMAM - Tractor & Drone Subsidy)",
            "code": "SMAM",
            "sponsoring_agency": GovernmentScheme.SponsoringAgency.CENTRAL,
            "state": "All India",
            "category": GovernmentScheme.Category.SUBSIDY_MACHINERY,
            "financial_benefit": "40% to 50% capital subsidy on purchase of agricultural tractors, power tillers, rotavators, combine harvesters, and seed drills. Special 50% subsidy up to ₹5 Lakhs on Kisan Agricultural Drones for youth and Custom Hiring Centers (CHCs).",
            "eligibility_summary": "Individual farmers, Farmer Producer Organizations (FPOs), Cooperative societies, and rural entrepreneurs.",
            "max_land_holding_acres": None,
            "eligible_farmer_types": "Individual Farmers, SC/ST, Women Farmers, and FPOs",
            "required_documents": "1. Aadhaar Card\n2. Land ownership record\n3. Quotation from authorized machinery dealer\n4. Bank Passbook and caste certificate if applicable",
            "application_process": "Register on agrimachinery.nic.in portal and choose machinery from approved empanelled manufacturers.",
            "official_portal_url": "https://agrimachinery.nic.in",
            "helpline_number": "011-23382012"
        },
        {
            "title": "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY - Per Drop More Crop)",
            "code": "PMKSY",
            "sponsoring_agency": GovernmentScheme.SponsoringAgency.CENTRAL,
            "state": "All India",
            "category": GovernmentScheme.Category.IRRIGATION,
            "financial_benefit": "55% subsidy on Drip and Sprinkler micro-irrigation installation for Small and Marginal farmers (<5 acres); 45% subsidy for other large landholding farmers. Saves up to 50% irrigation water and improves fertilizer efficiency through fertigation.",
            "eligibility_summary": "All farmers with an assured irrigation water source (borewell, well, farm pond, or canal lift).",
            "max_land_holding_acres": Decimal("12.5"),
            "eligible_farmer_types": "Small, Marginal, and General Landholding Farmers",
            "required_documents": "1. Aadhaar card\n2. 7/12 Land extract & 8A\n3. Electricity bill of pump connection / water source proof\n4. Soil & water testing report",
            "application_process": "Apply via state micro-irrigation portal (e.g. Mahadbt for Maharashtra, Hoshiarpur portal for Punjab).",
            "official_portal_url": "https://pmksy.gov.in",
            "helpline_number": "1800-180-1551"
        },
        {
            "title": "Soil Health Card Scheme",
            "code": "SHC",
            "sponsoring_agency": GovernmentScheme.SponsoringAgency.CENTRAL,
            "state": "All India",
            "category": GovernmentScheme.Category.ORGANIC_FARMING,
            "financial_benefit": "100% free comprehensive laboratory testing of soil samples every 3 years. Provides customized report cards with exact soil pH, Electrical Conductivity (EC), Organic Carbon (OC), primary nutrients (N, P, K), secondary nutrients (S), and micronutrients (Zn, Fe, Cu, Mn, Bo) with crop-wise dosage recommendations.",
            "eligibility_summary": "All farmers holding agricultural land.",
            "max_land_holding_acres": None,
            "eligible_farmer_types": "All Cultivators",
            "required_documents": "1. Farmer identification\n2. Khasra/survey number of farm plot",
            "application_process": "Soil samples collected from farmer's field by village agriculture officers, tested at district soil lab, and card issued online.",
            "official_portal_url": "https://soilhealth.dac.gov.in",
            "helpline_number": "011-24305948"
        }
    ]

    for s in schemes_data:
        GovernmentScheme.objects.get_or_create(code=s["code"], defaults=s)
    print("Seeded Government Schemes.")

    # 8. Regional Agricultural Advisories
    advisories_data = [
        {
            "title": "Unseasonal Thunderstorm and Hailstorm Warning for Marathwada & Western Maharashtra",
            "advisory_type": AgriculturalAdvisory.AdvisoryType.WEATHER,
            "severity": AgriculturalAdvisory.Severity.CRITICAL,
            "target_state": "Maharashtra",
            "target_district": "Pune",
            "affected_crop": "Wheat, Onion, Grapes",
            "description": "Indian Meteorological Department (IMD) predicts isolated thunderstorms with gusty winds (40-50 km/h) and light hail over the next 48-72 hours across Pune, Nashik, and Ahmednagar districts.",
            "action_recommendation": "1. Immediately postpone harvesting of mature wheat or shift already harvested produce to covered pucca sheds.\n2. In standing onion and vegetable crops, ensure clear field drainage to prevent water stagnation.\n3. Hold off on all foliar chemical spraying until the weather system clears.",
            "valid_until": date.today() + timedelta(days=5),
            "broadcasted_by": officer_user
        },
        {
            "title": "Aphid & Mustard Sawfly Infestation Alert in Rabi Oilseeds",
            "advisory_type": AgriculturalAdvisory.AdvisoryType.PEST_WARNING,
            "severity": AgriculturalAdvisory.Severity.WARNING,
            "target_state": "All",
            "target_district": "All",
            "affected_crop": "Mustard / Rapeseed",
            "description": "Cloudy and foggy weather with high morning humidity favors rapid aphid colony multiplication on flowering terminal shoots of mustard.",
            "action_recommendation": "Install yellow sticky traps (10 per acre). If aphid colony density exceeds 25-30 aphids per 10cm central shoot: Spray Dimethoate 30% EC @ 1.5ml/L or Thiamethoxam 25% WG @ 0.4g/L in late afternoon hours to safeguard honeybee pollinators.",
            "valid_until": date.today() + timedelta(days=10),
            "broadcasted_by": officer_user
        },
        {
            "title": "Optimum Sowing Window for Zaid Summer Vegetables & Green Gram (Moong)",
            "advisory_type": AgriculturalAdvisory.AdvisoryType.GENERAL,
            "severity": AgriculturalAdvisory.Severity.NORMAL,
            "target_state": "All",
            "target_district": "All",
            "affected_crop": "Green Gram (Moong), Watermelon, Cucumber",
            "description": "Rising daytime temperatures indicate the ideal transition window for planting short-duration Zaid summer pulse and cucurbit vegetable crops following Rabi harvest.",
            "action_recommendation": "Utilize available irrigation water after wheat harvest. Treat Moong seed with Rhizobium culture. Short duration varieties (IPM-205-7, SML-668) mature in 60-65 days before monsoon onset.",
            "valid_until": date.today() + timedelta(days=20),
            "broadcasted_by": officer_user
        }
    ]

    for a in advisories_data:
        AgriculturalAdvisory.objects.get_or_create(title=a["title"], defaults=a)
    print("Seeded Agricultural Advisories.")

    # 9. Demo Farm Budget for Demo Farmer
    if farmer_user:
        FarmBudget.objects.get_or_create(
            farmer=farmer_user,
            crop_name="Wheat (HD-2967)",
            season="Rabi 2026-27",
            defaults={
                "land_acres": Decimal("3.0"),
                "seed_cost": Decimal("4800.0"),
                "land_prep_cost": Decimal("6500.0"),
                "fertilizer_cost": Decimal("7200.0"),
                "pesticide_cost": Decimal("2400.0"),
                "irrigation_cost": Decimal("3600.0"),
                "labor_cost": Decimal("11000.0"),
                "machinery_cost": Decimal("7500.0"),
                "transport_cost": Decimal("3000.0"),
                "other_cost": Decimal("1500.0"),
                "expected_yield_quintals": Decimal("60.0"),  # 20 qtl/acre x 3 acres
                "market_price_per_quintal": Decimal("2450.0"),
                "subsidies_received": Decimal("2000.0"),
                "notes": "Projected seasonal budget for 3 acres irrigated wheat. Includes 1st installment PM-KISAN subsidy credit."
            }
        )
        print("Seeded sample farm budget calculation.")

    print("[SUCCESS] Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
