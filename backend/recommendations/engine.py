from datetime import date, timedelta
from crops.models import Crop, FarmerCrop
from advisory.weather_service import get_weather_forecast

def get_current_season():
    """Determines agricultural season based on current calendar month."""
    month = date.today().month
    if 6 <= month <= 10:
        return "KHARIF", "Kharif (Monsoon / Autumn)"
    elif month >= 11 or month <= 3:
        return "RABI", "Rabi (Winter / Spring)"
    else:
        return "ZAID", "Zaid (Summer)"


def generate_personalized_recommendations(user=None, crop_param=None, state_param=None, district_param=None, season_param=None, soil_param=None):
    """
    Intelligent Agricultural Recommendation Engine:
    Cross-references:
      - Crop & Current Growth Stage (Days since sowing)
      - Location (State & District agro-climatic conditions)
      - Current Season (Kharif / Rabi / Zaid)
      - Soil Characteristics & Irrigation Source
    Produces prioritized, timely, high-impact weekly agronomic advisories.
    """
    today = date.today()
    season_code, season_display = get_current_season()

    if season_param and season_param.upper() in ["KHARIF", "RABI", "ZAID"]:
        season_code = season_param.upper()
        season_display = {"KHARIF": "Kharif", "RABI": "Rabi", "ZAID": "Zaid"}[season_code]

    # Resolve farmer profile attributes
    profile = getattr(user, 'farmer_profile', None) if user and user.is_authenticated else None

    state = state_param or (profile.state if profile else "Maharashtra")
    district = district_param or (profile.district if profile else "Pune")
    soil_type = soil_param or (profile.soil_type if profile else "BLACK")
    water_source = profile.primary_water_source if profile else "BOREWELL"
    farm_acres = float(profile.total_land_acres) if profile else 3.5

    # Retrieve live weather advisory context for this location
    weather_info = get_weather_forecast(district=district, state=state)
    weather_summary = weather_info["current"]

    # Retrieve active standing crops
    active_crops = []
    if user and user.is_authenticated:
        active_crops = list(FarmerCrop.objects.filter(farmer=user, status=FarmerCrop.Status.ACTIVE))

    # If no active crops registered, but crop_param given
    if not active_crops and crop_param:
        crop_obj = Crop.objects.filter(name__icontains=crop_param).first()
        if crop_obj:
            # Create a virtual standing crop representation
            virtual_crop = FarmerCrop(
                crop=crop_obj,
                variety="Recommended Hybrid",
                acres_allocated=farm_acres,
                sowing_date=today - timedelta(days=35),  # 35 days in vegetative stage
                status=FarmerCrop.Status.ACTIVE
            )
            active_crops.append(virtual_crop)

    # Detailed Crop-Specific Stage Recommendations
    crop_recommendations = []
    weekly_action_items = []
    soil_water_advisories = []
    pest_risk_alerts = []

    if active_crops:
        for fc in active_crops:
            crop = fc.crop
            days = fc.days_since_sowing
            stage_info = fc.current_stage
            stage_name = stage_info.get("stage_name", "VEGETATIVE")

            # Stage-specific timely tasks
            action_title = f"{crop.name} ({fc.variety or 'Field Crop'}): Day {days} [{stage_info.get('display')}]"
            priority = "HIGH"

            if stage_name == "SOWING":
                tasks = [
                    f"Perform seed germination test. Ideal germination is >85%.",
                    f"Apply basal fertilizer dose before or at sowing: all recommended DAP and Potash.",
                    f"Treat seeds with Trichoderma viride (4g/kg seed) to prevent seedling damping-off."
                ]
            elif stage_name == "VEGETATIVE":
                tasks = [
                    f"Crucial tillering / branching phase: Broadcast 1st top dressing of Urea (~33% of total N).",
                    f"Perform manual or mechanical weeding within the next 4-5 days to minimize nutrient competition.",
                    f"Ensure light irrigation 24-48 hours after fertilizer application."
                ]
            elif stage_name == "FLOWERING":
                tasks = [
                    f"Critical moisture-sensitive stage: maintain field moisture; moisture stress now can cause 30-40% flower drop.",
                    f"Foliar spray of 0.2% Boron (2g per liter) to enhance pollen viability and fruit/grain setting.",
                    f"Halt heavy nitrogen application to prevent excessive vegetative leafy growth."
                ]
            elif stage_name == "FRUITING":
                tasks = [
                    f"Grain / fruit development in progress: ensure adequate potassium availability for size and grain weight.",
                    f"Scout closely for fruit/pod borers or earhead bugs early in the morning.",
                    f"Support tall standing crops against lodging if gusty winds occur."
                ]
            else:  # MATURITY
                tasks = [
                    f"Crop is nearing harvest maturity. Discontinue irrigation 10-12 days prior to harvest to accelerate uniform drying.",
                    f"Arrange harvest machinery or labor for a clear sunny weather window.",
                    f"Prepare clean, moisture-free storage bags and threshing floor."
                ]

            crop_recommendations.append({
                "crop_id": crop.id,
                "crop_name": crop.name,
                "variety": fc.variety or "Standard",
                "days_since_sowing": days,
                "allocated_acres": float(fc.acres_allocated),
                "growth_stage": stage_info.get("display"),
                "water_guidance": stage_info.get("water_guidance"),
                "fertilizer_guidance": stage_info.get("fertilizer_guidance"),
                "pest_watch": stage_info.get("pest_watch"),
                "key_tasks": tasks
            })

            # Add to prioritized weekly action list
            weekly_action_items.extend([
                {"crop": crop.name, "task": t, "urgency": "Urgent this week"} for t in tasks[:2]
            ])

            # Pest risk warnings based on crop & current weather
            if "Rain" in weather_summary.get("condition", "") or weather_summary.get("humidity", 0) > 75:
                pest_risk_alerts.append({
                    "crop": crop.name,
                    "threat": f"High humidity & moisture favors {crop.name} fungal leaf blast / blight.",
                    "action": "Inspect lower canopy leaves. If dark necrotic spots appear, spray Mancozeb 75% WP @ 2g/L.",
                    "level": "WARNING"
                })
            else:
                pest_risk_alerts.append({
                    "crop": crop.name,
                    "threat": f"Dry weather pest watch: Sucking pests (Aphids, Jassids, Thrips) on {crop.name}.",
                    "action": "Install yellow sticky traps (6-8 per acre) for early detection. Spray Neem oil (1500 ppm @ 3ml/L) as first defense.",
                    "level": "INFO"
                })

    else:
        # No active crops yet - suggest the top crops for this season, soil & state!
        season_crops = Crop.objects.filter(season__in=[season_code, 'ALL_SEASON'])
        if soil_type:
            soil_matching = season_crops.filter(suitable_soils__icontains=soil_type)
            if soil_matching.exists():
                season_crops = soil_matching

        suggested = season_crops[:4]
        for c in suggested:
            crop_recommendations.append({
                "crop_id": c.id,
                "crop_name": c.name,
                "variety": "Recommended for your soil",
                "days_since_sowing": 0,
                "allocated_acres": farm_acres,
                "growth_stage": "Pre-Sowing / Planning",
                "water_guidance": c.irrigation_guide or "Standard seasonal irrigation.",
                "fertilizer_guidance": c.fertilizer_schedule or "Follow basal NPK requirements.",
                "pest_watch": "Treat seeds before planting.",
                "key_tasks": [
                    f"Highly suited for {soil_type} soil in {district}, {state} during {season_display}.",
                    f"Optimal sowing temperature: {c.optimal_temp_min}°C - {c.optimal_temp_max}°C.",
                    f"Average expected yield: {c.yield_per_acre_avg}."
                ]
            })

        weekly_action_items.append({
            "crop": "Planning",
            "task": f"Procure certified high-yielding seed varieties for {season_display} season in {state}.",
            "urgency": "High"
        })

    # Soil & Irrigation Specific Guidance
    soil_tips = {
        "BLACK": "Black Cotton Soil: High clay content and excellent moisture retention, but prone to waterlogging and deep cracking when dry. Ensure surface drainage channels and shallow intercultural hoeing to break soil crust.",
        "ALLUVIAL": "Alluvial Soil: Highly fertile and responsive to balanced NPK. Maintain organic matter with green manuring (Dhaincha/Sunhemp) every 2 seasons.",
        "RED": "Red Soil: Porous with rapid drainage and lower phosphorus availability. Apply phosphatic fertilizers in bands rather than broadcasting, and enrich with farmyard manure.",
        "SANDY": "Sandy Loam: High percolation and rapid nutrient leaching. Never apply full nitrogen at once; divide fertilizer into 3 to 4 smaller split applications. Drip irrigation is strongly recommended.",
        "CLAY": "Clay Soil: Dense texture with slow infiltration. Avoid working wet soil to prevent compaction. Ensure field drainage after heavy rainfall.",
        "LOAMY": "Loamy Soil: Ideal agricultural texture. Excellent balance of drainage and nutrient retention. Standard NPK schedules apply."
    }
    soil_water_advisories.append({
        "soil_type": soil_type,
        "advice": soil_tips.get(soil_type, "Maintain adequate soil organic matter with compost or manure.")
    })

    water_tips = {
        "BOREWELL": "Borewell / Tube Well: Test water salinity (EC & pH). Schedule night/early morning pumping to save electricity and minimize evaporation losses.",
        "DRIP": "Drip Irrigation System: Inspect lateral filters and acid-flush once a season to dissolve carbonate scaling. Saves up to 45% water while boosting yield.",
        "CANAL": "Canal Irrigation: Avoid over-flooding furrow lines; adopt alternate furrow irrigation during water-scarce rotational turns.",
        "RAINFED": "Rainfed / Dryland: Implement broad-bed and furrow (BBF) layout to harvest in-situ rainwater and prolong moisture availability."
    }
    soil_water_advisories.append({
        "water_source": water_source,
        "advice": water_tips.get(water_source, "Conserve field moisture using crop residue mulching.")
    })

    # Weather-adapted advice
    weather_action = "Weather is currently favorable. Continue standard cultivation operations."
    if weather_summary.get("rain_probability", 0) >= 60:
        weather_action = f"Heavy rainfall ({weather_summary.get('rain_probability')}%) predicted in {district}. Postpone spraying of urea and pesticides to prevent runoff loss."
    elif weather_summary.get("temp", 0) >= 34:
        weather_action = f"High temperatures ({weather_summary.get('temp')}°C). Irrigate standing crops during twilight hours to reduce heat stress."

    return {
        "farmer_context": {
            "state": state,
            "district": district,
            "season": season_display,
            "season_code": season_code,
            "soil_type": soil_type,
            "water_source": water_source,
            "total_land_acres": farm_acres
        },
        "weather_snapshot": {
            "temp": weather_summary.get("temp"),
            "condition": weather_summary.get("condition"),
            "humidity": weather_summary.get("humidity"),
            "rain_probability": weather_summary.get("rain_probability"),
            "weather_adapted_advice": weather_action
        },
        "weekly_urgent_actions": weekly_action_items,
        "crop_stage_guidance": crop_recommendations,
        "soil_and_irrigation_advisories": soil_water_advisories,
        "pest_disease_vigilance": pest_risk_alerts,
        "market_timing_advice": f"Monitor APMC Mandi price trends for {district} 2-3 weeks before planned harvest to negotiate favorable wholesale rates."
    }
