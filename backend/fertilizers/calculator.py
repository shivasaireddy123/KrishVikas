import math
from .models import CropFertilizerRequirement

DEFAULT_CROP_REQUIREMENTS = {
    "Wheat": {"n": 50.0, "p": 25.0, "k": 18.0, "advice": "Apply all phosphorus and potash at sowing. Split urea into 3 equal splits (Basal, CRI stage at 21 days, and Late tillering at 45 days)."},
    "Paddy / Rice": {"n": 48.0, "p": 24.0, "k": 20.0, "advice": "In flooded fields, ensure water is drained before top-dressing urea, then re-flood after 24 hours to maximize nitrogen absorption."},
    "Cotton": {"n": 45.0, "p": 22.0, "k": 22.0, "advice": "Apply 25% N as basal, 50% during square formation, and 25% during peak flowering. Spray 2% DAP at boll development."},
    "Maize": {"n": 48.0, "p": 24.0, "k": 16.0, "advice": "Maize is a heavy feeder. Top-dress nitrogen at knee-high stage (30 days) and tasseling stage (55 days)."},
    "Sugarcane": {"n": 100.0, "p": 35.0, "k": 45.0, "advice": "Apply nitrogen in 4 splits up to 90 days. Avoid applying nitrogen after 120 days to ensure good sucrose accumulation."},
    "Tomato": {"n": 40.0, "p": 30.0, "k": 30.0, "advice": "Fertigate with water-soluble 19:19:19 weekly during fruit development. Calcium nitrate spray prevents blossom end rot."},
    "Potato": {"n": 60.0, "p": 35.0, "k": 45.0, "advice": "Potatoes respond very well to high potash. Apply all P & K and half N at planting; earth up with remaining N at 30 days."},
    "Soybean": {"n": 12.0, "p": 28.0, "k": 16.0, "advice": "Soybean fixes its own atmospheric nitrogen. Basal dose of starter nitrogen and phosphorus is sufficient. Inoculate with Rhizobium culture."},
    "Mustard": {"n": 32.0, "p": 16.0, "k": 12.0, "advice": "Mustard has high sulphur requirement. Supplement with 10 kg elemental sulphur or gypsum per acre for higher oil content."},
    "Chili": {"n": 40.0, "p": 20.0, "k": 20.0, "advice": "Apply 50% N + full P & K at planting. Remaining N in two equal splits during vegetative branching and fruit set."}
}

def calculate_fertilizer_dosage(crop_name, acres=1.0):
    """
    Computes precise NPK nutritional demand and calculates commercial
    Urea, DAP, and MOP bag dosages per acre and application schedules.
    """
    acres_val = float(acres) if acres else 1.0
    if acres_val <= 0:
        acres_val = 1.0

    # Look up in database or fall back to default table
    crop_req = CropFertilizerRequirement.objects.filter(crop_name__icontains=crop_name).first()
    if crop_req:
        n_per_acre = float(crop_req.n_kg_per_acre)
        p_per_acre = float(crop_req.p_kg_per_acre)
        k_per_acre = float(crop_req.k_kg_per_acre)
        advice = crop_req.application_advice
    elif crop_name in DEFAULT_CROP_REQUIREMENTS:
        data = DEFAULT_CROP_REQUIREMENTS[crop_name]
        n_per_acre = data["n"]
        p_per_acre = data["p"]
        k_per_acre = data["k"]
        advice = data["advice"]
    else:
        # General balanced recommendation
        n_per_acre = 40.0
        p_per_acre = 20.0
        k_per_acre = 15.0
        advice = "Standard balanced fertilization: Apply 50% N and 100% P & K at sowing; remaining N in two top-dressings."

    # Total pure nutrients required for the acreage
    total_n_kg = round(n_per_acre * acres_val, 1)
    total_p_kg = round(p_per_acre * acres_val, 1)
    total_k_kg = round(k_per_acre * acres_val, 1)

    # Convert pure P2O5 to commercial DAP (18% N, 46% P2O5)
    # 1 kg P2O5 = 1 / 0.46 = 2.174 kg DAP
    dap_kg = round(total_p_kg / 0.46, 1)
    dap_n_supplied = round(dap_kg * 0.18, 1)

    # Remaining N supplied through Urea (46% N)
    remaining_n_kg = max(total_n_kg - dap_n_supplied, 0.0)
    urea_kg = round(remaining_n_kg / 0.46, 1)

    # MOP (60% K2O)
    mop_kg = round(total_k_kg / 0.60, 1)

    # Bag count (standard 50 kg commercial bag)
    urea_bags = round(urea_kg / 50.0, 1)
    dap_bags = round(dap_kg / 50.0, 1)
    mop_bags = round(mop_kg / 50.0, 1)

    # Split Schedule
    basal_urea_kg = round(urea_kg * 0.33, 1)
    topdress1_urea_kg = round(urea_kg * 0.33, 1)
    topdress2_urea_kg = round(urea_kg - basal_urea_kg - topdress1_urea_kg, 1)

    schedule = [
        {
            "phase": "Basal Application (At Sowing / Transplanting)",
            "timing": "Day 0",
            "dap_kg": dap_kg,
            "dap_bags": dap_bags,
            "mop_kg": mop_kg,
            "mop_bags": mop_bags,
            "urea_kg": basal_urea_kg,
            "urea_bags": round(basal_urea_kg / 50.0, 1),
            "instructions": "Incorporate full DAP and Potash into soil below seed depth. Add 1/3rd Urea. Apply 5-10 tons/acre well-decomposed FYM/compost."
        },
        {
            "phase": "First Top Dressing (Vegetative / Tillering Stage)",
            "timing": "Day 21 - 30",
            "dap_kg": 0.0,
            "dap_bags": 0.0,
            "mop_kg": 0.0,
            "mop_bags": 0.0,
            "urea_kg": topdress1_urea_kg,
            "urea_bags": round(topdress1_urea_kg / 50.0, 1),
            "instructions": "Broadcast urea evenly when soil has adequate moisture. Avoid broadcasting on wet foliage to prevent leaf scorching."
        },
        {
            "phase": "Second Top Dressing (Panicle Initiation / Flowering)",
            "timing": "Day 45 - 60",
            "dap_kg": 0.0,
            "dap_bags": 0.0,
            "mop_kg": 0.0,
            "mop_bags": 0.0,
            "urea_kg": topdress2_urea_kg,
            "urea_bags": round(topdress2_urea_kg / 50.0, 1),
            "instructions": "Final nitrogen boost to enhance grain filling or boll retention. Irrigate within 24-48 hours after application."
        }
    ]

    return {
        "crop_name": crop_name,
        "farm_acres": acres_val,
        "pure_nutrients_kg": {
            "nitrogen_n": total_n_kg,
            "phosphorus_p2o5": total_p_kg,
            "potassium_k2o": total_k_kg
        },
        "commercial_fertilizers": {
            "urea_50kg_bags": urea_bags,
            "urea_total_kg": urea_kg,
            "dap_50kg_bags": dap_bags,
            "dap_total_kg": dap_kg,
            "mop_50kg_bags": mop_bags,
            "mop_total_kg": mop_kg
        },
        "split_schedule": schedule,
        "agronomy_advice": advice,
        "micronutrient_recommendations": [
            "Zinc Sulphate (21%): 10 kg/acre at basal for cereals to avoid khaira disease.",
            "Sulphur (Bentonite Sulphur 90%): 10 kg/acre for oilseeds and pulses.",
            "Boron (10% or 20%): Foliar spray @ 1g/L at flowering for uniform fruit/seed set."
        ]
    }
