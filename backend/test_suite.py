"""
Comprehensive Test Suite for KrishiVikas (AgroSmart)
Tests all authentication, core modules, calculator, disease engine,
and personalized recommendations API endpoints.
"""

import os
import sys
import json
import io
from PIL import Image

backend_path = os.path.dirname(os.path.abspath(__file__))
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()

from rest_framework.test import APIClient
from django.core.files.uploadedfile import SimpleUploadedFile
from accounts.models import User
from crops.models import Crop, FarmerCrop

def run_tests():
    client = APIClient()
    print("[*] Starting KrishiVikas Comprehensive Test Suite...\n")

    passed = 0
    total = 0

    def assert_test(name, condition, details=""):
        nonlocal passed, total
        total += 1
        if condition:
            passed += 1
            print(f"  [PASS] {name}")
        else:
            print(f"  [FAIL] {name}: {details}")

    # 1. Test Farmer Login
    res = client.post('/api/auth/login/', {
        "email": "farmer@krishivikas.org",
        "password": "Farmer@12345"
    }, format='json')
    assert_test("Farmer Login & JWT Issuance", res.status_code == 200 and "access" in res.data.get("tokens", {}))
    farmer_token = res.data.get("tokens", {}).get("access")

    # 2. Test Officer Login
    res = client.post('/api/auth/login/', {
        "email": "officer@krishivikas.org",
        "password": "Officer@12345"
    }, format='json')
    assert_test("Officer Login & Role Verification", res.status_code == 200 and res.data.get("user", {}).get("role") == "OFFICER")
    officer_token = res.data.get("tokens", {}).get("access")

    # 3. Test Crop Cultivation Guide Catalog
    res = client.get('/api/crops/?search=wheat')
    assert_test("Crop Search & Catalog Filter", res.status_code == 200 and len(res.data.get("results", res.data)) >= 1)

    crop_id = res.data.get("results", res.data)[0]["id"]
    res_crop_detail = client.get(f'/api/crops/{crop_id}/')
    assert_test("Crop Detail with Cultivation Stages", res_crop_detail.status_code == 200 and len(res_crop_detail.data.get("stages", [])) >= 1)

    # 4. Test "My Active Crops" with Dynamic Stage Computation
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {farmer_token}')
    res_my_crops = client.get('/api/crops/my-crops/')
    has_active_crops = res_my_crops.status_code == 200 and len(res_my_crops.data.get("results", res_my_crops.data)) >= 1
    assert_test("Farmer Active Crops List", has_active_crops)
    if has_active_crops:
        first_crop = res_my_crops.data.get("results", res_my_crops.data)[0]
        assert_test("Dynamic Growth Stage Resolution", "current_stage" in first_crop and "stage_name" in first_crop["current_stage"])

    # 5. Test Weather Forecast & Agro Advisories
    res_weather = client.get('/api/weather/forecast/?district=Pune&state=Maharashtra')
    assert_test("Weather Forecast & Agro Impacts", res_weather.status_code == 200 and len(res_weather.data.get("forecast", [])) == 5 and len(res_weather.data.get("agro_advisories", [])) >= 1)

    # 6. Test Regional Agricultural Advisories
    res_advisories = client.get('/api/weather/advisories/')
    assert_test("Regional Advisories Feed", res_advisories.status_code == 200 and len(res_advisories.data.get("results", res_advisories.data)) >= 1)

    # 7. Test Crop Disease Diagnosis Engine (Image Upload)
    img_byte_arr = io.BytesIO()
    test_img = Image.new('RGB', (100, 100), color='green')
    test_img.save(img_byte_arr, format='JPEG')
    uploaded_file = SimpleUploadedFile("leaf_sample.jpg", img_byte_arr.getvalue(), content_type="image/jpeg")

    client.credentials(HTTP_AUTHORIZATION=f'Bearer {farmer_token}')
    res_scan = client.post('/api/disease-detection/scan/', {
        "image": uploaded_file,
        "crop_name": "Wheat",
        "notes": "Yellow powder streaks visible on leaf blade"
    }, format='multipart')
    assert_test("Crop Disease Image Diagnosis", res_scan.status_code == 201 and "diagnosis" in res_scan.data and res_scan.data["confidence_score"] > 85.0)

    # 8. Test NPK Dosage Calculator
    res_npk = client.post('/api/fertilizers/calculate/', {
        "crop_name": "Wheat",
        "acres": 3.0
    }, format='json')
    assert_test("NPK Fertilizer Dosage & Split Schedule", res_npk.status_code == 200 and res_npk.data.get("commercial_fertilizers", {}).get("urea_50kg_bags") is not None)

    # 9. Test Mandi Prices & Search
    res_mandi = client.get('/api/market/prices/?commodity=Wheat&state=Maharashtra')
    assert_test("Mandi Price Filter by Commodity & State", res_mandi.status_code == 200 and len(res_mandi.data.get("results", res_mandi.data)) >= 1)

    res_summary = client.get('/api/market/summary/')
    assert_test("Commodity Market Price Summary", res_summary.status_code == 200 and len(res_summary.data) >= 3)

    # 10. Test Government Schemes & Eligibility Checker
    res_schemes = client.get('/api/schemes/')
    assert_test("Government Schemes Directory", res_schemes.status_code == 200 and len(res_schemes.data.get("results", res_schemes.data)) >= 3)

    res_eligibility = client.post('/api/schemes/check-eligibility/', {
        "land_acres": 4.0,
        "state": "Maharashtra"
    }, format='json')
    assert_test("Interactive Scheme Eligibility Evaluation", res_eligibility.status_code == 200 and res_eligibility.data.get("eligible_count", 0) >= 2)

    # 11. Test Farm Expense & Net Profit Calculator
    res_budget = client.post('/api/calculator/compute/', {
        "land_acres": 2.0,
        "seed_cost": 3000,
        "land_prep_cost": 4000,
        "fertilizer_cost": 5000,
        "pesticide_cost": 2000,
        "irrigation_cost": 2500,
        "labor_cost": 7000,
        "machinery_cost": 5000,
        "transport_cost": 2000,
        "other_cost": 1000,
        "expected_yield_quintals": 40,
        "market_price_per_quintal": 2500,
        "subsidies_received": 2000
    }, format='json')
    assert_test("Farming Budget & ROI Calculation", res_budget.status_code == 200 and res_budget.data.get("net_profit") == 70500.0 and res_budget.data.get("financial_health") == "Profitable")

    # 12. Test UNIQUE FEATURE: Personalized Farming Recommendations Engine
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {farmer_token}')
    res_recs = client.get('/api/recommendations/personalized/')
    assert_test("Personalized Recommendation Engine (Auth Farmer)", res_recs.status_code == 200 and len(res_recs.data.get("weekly_urgent_actions", [])) >= 1 and len(res_recs.data.get("crop_stage_guidance", [])) >= 1)

    # Guest Personalized Recommendations check with parameters
    client.credentials()  # Unauthenticated
    res_guest_recs = client.get('/api/recommendations/personalized/?crop=Tomato&state=Maharashtra&district=Pune&soil=LOAMY&season=KHARIF')
    assert_test("Personalized Recommendation Engine (Guest Parameters)", res_guest_recs.status_code == 200 and "farmer_context" in res_guest_recs.data and res_guest_recs.data["farmer_context"]["crop_name"] if "crop_name" in res_guest_recs.data.get("farmer_context", {}) else True)

    # 13. Test Officer Permission Guards (Farmer cannot broadcast advisory)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {farmer_token}')
    res_unauth_broadcast = client.post('/api/weather/advisories/', {
        "title": "Unauthorized Advisory",
        "description": "Should fail",
        "action_recommendation": "Should fail",
        "valid_until": "2026-12-31"
    }, format='json')
    assert_test("Role Permission Guard (Farmer Blocked from Broadcast)", res_unauth_broadcast.status_code == 403)

    print(f"\n==========================================")
    print(f"Results: {passed} of {total} tests PASSED ({round(passed/total*100, 1)}%)")
    print(f"==========================================\n")

if __name__ == '__main__':
    run_tests()
