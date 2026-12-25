"""
Comprehensive APMC Mandi Market Prices Dataset covering all 28 Indian States
and 8 Union Territories (36 total).
"""

from decimal import Decimal


MANDI_SEED_DATA = [
    # 1. Andhra Pradesh
    {"commodity": "Paddy (Dhan)", "variety": "BPT-5204 Sona Masoori", "state": "Andhra Pradesh", "district": "East Godavari", "market_center": "Kakinada APMC", "min_price": Decimal("2280.0"), "max_price": Decimal("2560.0"), "modal_price": Decimal("2420.0"), "trend_change_percent": Decimal("1.4")},
    {"commodity": "Chili", "variety": "Guntur Teja", "state": "Andhra Pradesh", "district": "Guntur", "market_center": "Guntur Mirchi Yard", "min_price": Decimal("15800.0"), "max_price": Decimal("21500.0"), "modal_price": Decimal("18900.0"), "trend_change_percent": Decimal("3.6")},
    {"commodity": "Cotton", "variety": "Long Staple", "state": "Andhra Pradesh", "district": "Kurnool", "market_center": "Adoni APMC", "min_price": Decimal("6750.0"), "max_price": Decimal("7450.0"), "modal_price": Decimal("7120.0"), "trend_change_percent": Decimal("0.8")},
    {"commodity": "Tomato", "variety": "Madanapalle Local", "state": "Andhra Pradesh", "district": "Annamayya", "market_center": "Madanapalle Mandi", "min_price": Decimal("1200.0"), "max_price": Decimal("1950.0"), "modal_price": Decimal("1580.0"), "trend_change_percent": Decimal("2.9")},

    # 2. Arunachal Pradesh
    {"commodity": "Paddy (Dhan)", "variety": "Hill Joha", "state": "Arunachal Pradesh", "district": "Papum Pare", "market_center": "Naharlagun APMC", "min_price": Decimal("2150.0"), "max_price": Decimal("2420.0"), "modal_price": Decimal("2290.0"), "trend_change_percent": Decimal("0.6")},
    {"commodity": "Maize", "variety": "Yellow Local", "state": "Arunachal Pradesh", "district": "East Siang", "market_center": "Pasighat Mandi", "min_price": Decimal("2050.0"), "max_price": Decimal("2340.0"), "modal_price": Decimal("2190.0"), "trend_change_percent": Decimal("1.1")},
    {"commodity": "Mustard", "variety": "Yellow Toria", "state": "Arunachal Pradesh", "district": "Namsai", "market_center": "Namsai Agri Yard", "min_price": Decimal("5150.0"), "max_price": Decimal("5650.0"), "modal_price": Decimal("5420.0"), "trend_change_percent": Decimal("0.5")},

    # 3. Assam
    {"commodity": "Paddy (Dhan)", "variety": "Ranjit / Mahsuri", "state": "Assam", "district": "Nagaon", "market_center": "Nagaon APMC", "min_price": Decimal("2180.0"), "max_price": Decimal("2460.0"), "modal_price": Decimal("2310.0"), "trend_change_percent": Decimal("1.2")},
    {"commodity": "Mustard", "variety": "TS-38 Yellow", "state": "Assam", "district": "Barpeta", "market_center": "Barpeta Road Mandi", "min_price": Decimal("5250.0"), "max_price": Decimal("5780.0"), "modal_price": Decimal("5510.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Potato", "variety": "Kufri Jyoti", "state": "Assam", "district": "Kamrup", "market_center": "Pamohi Guwahati Mandi", "min_price": Decimal("1350.0"), "max_price": Decimal("1780.0"), "modal_price": Decimal("1560.0"), "trend_change_percent": Decimal("-1.4")},

    # 4. Bihar
    {"commodity": "Paddy (Dhan)", "variety": "Swarna / Katarni", "state": "Bihar", "district": "Rohtas", "market_center": "Sasaram APMC", "min_price": Decimal("2183.0"), "max_price": Decimal("2450.0"), "modal_price": Decimal("2320.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Wheat", "variety": "HD-2967", "state": "Bihar", "district": "Patna", "market_center": "Patna Musallahpur Mandi", "min_price": Decimal("2320.0"), "max_price": Decimal("2620.0"), "modal_price": Decimal("2475.0"), "trend_change_percent": Decimal("1.3")},
    {"commodity": "Maize", "variety": "Rabi Gulabbagh", "state": "Bihar", "district": "Purnia", "market_center": "Gulabbagh Mandi", "min_price": Decimal("2120.0"), "max_price": Decimal("2440.0"), "modal_price": Decimal("2290.0"), "trend_change_percent": Decimal("2.1")},
    {"commodity": "Potato", "variety": "Red Lal", "state": "Bihar", "district": "Nalanda", "market_center": "Bihar Sharif Mandi", "min_price": Decimal("1100.0"), "max_price": Decimal("1520.0"), "modal_price": Decimal("1310.0"), "trend_change_percent": Decimal("-0.8")},

    # 5. Chhattisgarh
    {"commodity": "Paddy (Dhan)", "variety": "Swarna Common", "state": "Chhattisgarh", "district": "Raipur", "market_center": "Raipur Krishi Upaj Mandi", "min_price": Decimal("2250.0"), "max_price": Decimal("2580.0"), "modal_price": Decimal("2410.0"), "trend_change_percent": Decimal("1.5")},
    {"commodity": "Soybean", "variety": "JS-335", "state": "Chhattisgarh", "district": "Durg", "market_center": "Durg Mandi", "min_price": Decimal("4180.0"), "max_price": Decimal("4620.0"), "modal_price": Decimal("4400.0"), "trend_change_percent": Decimal("0.4")},
    {"commodity": "Gram (Chana)", "variety": "Desi Chana", "state": "Chhattisgarh", "district": "Rajnandgaon", "market_center": "Rajnandgaon APMC", "min_price": Decimal("5550.0"), "max_price": Decimal("6150.0"), "modal_price": Decimal("5850.0"), "trend_change_percent": Decimal("1.7")},

    # 6. Goa
    {"commodity": "Paddy (Dhan)", "variety": "Jaya / Jyoti", "state": "Goa", "district": "North Goa", "market_center": "Mapusa Market Yard", "min_price": Decimal("2300.0"), "max_price": Decimal("2620.0"), "modal_price": Decimal("2460.0"), "trend_change_percent": Decimal("0.7")},
    {"commodity": "Tomato", "variety": "Hybrid Local", "state": "Goa", "district": "South Goa", "market_center": "Margao APMC", "min_price": Decimal("1450.0"), "max_price": Decimal("2100.0"), "modal_price": Decimal("1780.0"), "trend_change_percent": Decimal("2.2")},
    {"commodity": "Onion", "variety": "Nasik Red", "state": "Goa", "district": "North Goa", "market_center": "Ponda Mandi", "min_price": Decimal("1950.0"), "max_price": Decimal("2650.0"), "modal_price": Decimal("2320.0"), "trend_change_percent": Decimal("-1.0")},

    # 7. Gujarat
    {"commodity": "Cotton", "variety": "Shankar-6", "state": "Gujarat", "district": "Rajkot", "market_center": "Rajkot APMC", "min_price": Decimal("6950.0"), "max_price": Decimal("7800.0"), "modal_price": Decimal("7450.0"), "trend_change_percent": Decimal("1.4")},
    {"commodity": "Groundnut", "variety": "G-20 Pods", "state": "Gujarat", "district": "Junagadh", "market_center": "Junagadh Mandi", "min_price": Decimal("5800.0"), "max_price": Decimal("6700.0"), "modal_price": Decimal("6300.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Wheat", "variety": "Lokwan", "state": "Gujarat", "district": "Ahmedabad", "market_center": "Bavla APMC", "min_price": Decimal("2420.0"), "max_price": Decimal("2790.0"), "modal_price": Decimal("2610.0"), "trend_change_percent": Decimal("1.1")},
    {"commodity": "Onion", "variety": "White / Red Mahuva", "state": "Gujarat", "district": "Bhavnagar", "market_center": "Mahuva APMC", "min_price": Decimal("1550.0"), "max_price": Decimal("2350.0"), "modal_price": Decimal("1980.0"), "trend_change_percent": Decimal("-1.6")},

    # 8. Haryana
    {"commodity": "Paddy (Dhan)", "variety": "PR-126 Common", "state": "Haryana", "district": "Karnal", "market_center": "Karnal APMC", "min_price": Decimal("2183.0"), "max_price": Decimal("2320.0"), "modal_price": Decimal("2250.0"), "trend_change_percent": Decimal("0.0")},
    {"commodity": "Mustard", "variety": "Bold Black", "state": "Haryana", "district": "Hisar", "market_center": "Hisar Mandi", "min_price": Decimal("5200.0"), "max_price": Decimal("5850.0"), "modal_price": Decimal("5550.0"), "trend_change_percent": Decimal("1.2")},
    {"commodity": "Wheat", "variety": "WH-1105", "state": "Haryana", "district": "Sirsa", "market_center": "Sirsa Grain Market", "min_price": Decimal("2290.0"), "max_price": Decimal("2540.0"), "modal_price": Decimal("2430.0"), "trend_change_percent": Decimal("0.8")},

    # 9. Himachal Pradesh
    {"commodity": "Wheat", "variety": "Hill Medium", "state": "Himachal Pradesh", "district": "Kangra", "market_center": "Kangra APMC", "min_price": Decimal("2340.0"), "max_price": Decimal("2620.0"), "modal_price": Decimal("2480.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Maize", "variety": "Hill White / Yellow", "state": "Himachal Pradesh", "district": "Mandi", "market_center": "Mandi Sabzi & Anaj Yard", "min_price": Decimal("2080.0"), "max_price": Decimal("2390.0"), "modal_price": Decimal("2240.0"), "trend_change_percent": Decimal("1.0")},
    {"commodity": "Tomato", "variety": "Solan Gola", "state": "Himachal Pradesh", "district": "Solan", "market_center": "Solan APMC", "min_price": Decimal("1400.0"), "max_price": Decimal("2250.0"), "modal_price": Decimal("1850.0"), "trend_change_percent": Decimal("3.4")},

    # 10. Jharkhand
    {"commodity": "Paddy (Dhan)", "variety": "Lalat / IR-64", "state": "Jharkhand", "district": "Ranchi", "market_center": "Pandra Ranchi APMC", "min_price": Decimal("2190.0"), "max_price": Decimal("2440.0"), "modal_price": Decimal("2315.0"), "trend_change_percent": Decimal("0.8")},
    {"commodity": "Potato", "variety": "Kufri Ashoka", "state": "Jharkhand", "district": "Hazaribagh", "market_center": "Hazaribagh Krishi Yard", "min_price": Decimal("1080.0"), "max_price": Decimal("1480.0"), "modal_price": Decimal("1280.0"), "trend_change_percent": Decimal("-1.5")},
    {"commodity": "Tomato", "variety": "Desi Red", "state": "Jharkhand", "district": "East Singhbhum", "market_center": "Jamshedpur Parsudih Mandi", "min_price": Decimal("1250.0"), "max_price": Decimal("1850.0"), "modal_price": Decimal("1550.0"), "trend_change_percent": Decimal("2.1")},

    # 11. Karnataka
    {"commodity": "Chili", "variety": "Byadgi Kaddi", "state": "Karnataka", "district": "Haveri", "market_center": "Byadgi APMC", "min_price": Decimal("16500.0"), "max_price": Decimal("24000.0"), "modal_price": Decimal("19800.0"), "trend_change_percent": Decimal("5.2")},
    {"commodity": "Maize", "variety": "Feed Quality", "state": "Karnataka", "district": "Davangere", "market_center": "Davangere APMC", "min_price": Decimal("2100.0"), "max_price": Decimal("2350.0"), "modal_price": Decimal("2220.0"), "trend_change_percent": Decimal("-0.5")},
    {"commodity": "Paddy (Dhan)", "variety": "Sona Masoori", "state": "Karnataka", "district": "Raichur", "market_center": "Raichur APMC", "min_price": Decimal("2360.0"), "max_price": Decimal("2720.0"), "modal_price": Decimal("2540.0"), "trend_change_percent": Decimal("1.6")},
    {"commodity": "Onion", "variety": "Bellary Red", "state": "Karnataka", "district": "Bengaluru Urban", "market_center": "Yeshwanthpur APMC", "min_price": Decimal("1700.0"), "max_price": Decimal("2500.0"), "modal_price": Decimal("2120.0"), "trend_change_percent": Decimal("-0.9")},

    # 12. Kerala
    {"commodity": "Paddy (Dhan)", "variety": "Uma / Jyothi", "state": "Kerala", "district": "Palakkad", "market_center": "Palakkad Paddy Yard", "min_price": Decimal("2680.0"), "max_price": Decimal("2950.0"), "modal_price": Decimal("2820.0"), "trend_change_percent": Decimal("1.1")},
    {"commodity": "Chili", "variety": "Green / Dried Bird Eye", "state": "Kerala", "district": "Ernakulam", "market_center": "Ernakulam VFPCK Market", "min_price": Decimal("14500.0"), "max_price": Decimal("18800.0"), "modal_price": Decimal("16600.0"), "trend_change_percent": Decimal("2.4")},
    {"commodity": "Tomato", "variety": "Hybrid Grade-A", "state": "Kerala", "district": "Thrissur", "market_center": "Thrissur Sakthan Market", "min_price": Decimal("1600.0"), "max_price": Decimal("2400.0"), "modal_price": Decimal("1980.0"), "trend_change_percent": Decimal("1.8")},

    # 13. Madhya Pradesh
    {"commodity": "Soybean", "variety": "JS-9560", "state": "Madhya Pradesh", "district": "Indore", "market_center": "Indore APMC (Chhawani)", "min_price": Decimal("4300.0"), "max_price": Decimal("4720.0"), "modal_price": Decimal("4520.0"), "trend_change_percent": Decimal("-0.8")},
    {"commodity": "Wheat", "variety": "Sharbati / Mill Quality", "state": "Madhya Pradesh", "district": "Ujjain", "market_center": "Ujjain Mandi", "min_price": Decimal("2350.0"), "max_price": Decimal("2600.0"), "modal_price": Decimal("2480.0"), "trend_change_percent": Decimal("1.0")},
    {"commodity": "Gram (Chana)", "variety": "Desi Chana", "state": "Madhya Pradesh", "district": "Vidisha", "market_center": "Vidisha APMC", "min_price": Decimal("5600.0"), "max_price": Decimal("6250.0"), "modal_price": Decimal("5950.0"), "trend_change_percent": Decimal("2.3")},
    {"commodity": "Onion", "variety": "Malwa Red", "state": "Madhya Pradesh", "district": "Neemuch", "market_center": "Neemuch Krishi Mandi", "min_price": Decimal("1400.0"), "max_price": Decimal("2100.0"), "modal_price": Decimal("1760.0"), "trend_change_percent": Decimal("-1.2")},

    # 14. Maharashtra
    {"commodity": "Wheat", "variety": "Sharbati", "state": "Maharashtra", "district": "Pune", "market_center": "Pune APMC", "min_price": Decimal("2450.0"), "max_price": Decimal("2850.0"), "modal_price": Decimal("2650.0"), "trend_change_percent": Decimal("1.8")},
    {"commodity": "Onion", "variety": "Red Nasik", "state": "Maharashtra", "district": "Nashik", "market_center": "Lasalgaon Mandi", "min_price": Decimal("1600.0"), "max_price": Decimal("2450.0"), "modal_price": Decimal("2100.0"), "trend_change_percent": Decimal("-2.4")},
    {"commodity": "Tomato", "variety": "Hybrid Red", "state": "Maharashtra", "district": "Pune", "market_center": "Narayangaon Mandi", "min_price": Decimal("1100.0"), "max_price": Decimal("1800.0"), "modal_price": Decimal("1450.0"), "trend_change_percent": Decimal("4.2")},
    {"commodity": "Cotton", "variety": "Medium Staple", "state": "Maharashtra", "district": "Nagpur", "market_center": "Nagpur APMC", "min_price": Decimal("6800.0"), "max_price": Decimal("7550.0"), "modal_price": Decimal("7200.0"), "trend_change_percent": Decimal("0.7")},
    {"commodity": "Soybean", "variety": "Yellow Standard", "state": "Maharashtra", "district": "Latur", "market_center": "Latur Mandi", "min_price": Decimal("4200.0"), "max_price": Decimal("4680.0"), "modal_price": Decimal("4450.0"), "trend_change_percent": Decimal("-1.1")},
    {"commodity": "Paddy (Dhan)", "variety": "Kolam / Indrayani", "state": "Maharashtra", "district": "Gondia", "market_center": "Gondia APMC", "min_price": Decimal("2240.0"), "max_price": Decimal("2580.0"), "modal_price": Decimal("2410.0"), "trend_change_percent": Decimal("1.0")},

    # 15. Manipur
    {"commodity": "Paddy (Dhan)", "variety": "Chak-Hao / Tampha", "state": "Manipur", "district": "Imphal West", "market_center": "Imphal Khwairamband Yard", "min_price": Decimal("2320.0"), "max_price": Decimal("2680.0"), "modal_price": Decimal("2500.0"), "trend_change_percent": Decimal("1.5")},
    {"commodity": "Chili", "variety": "Sirarakhong Hathei", "state": "Manipur", "district": "Ukhrul", "market_center": "Ukhrul Agri Market", "min_price": Decimal("16000.0"), "max_price": Decimal("20500.0"), "modal_price": Decimal("18200.0"), "trend_change_percent": Decimal("2.8")},
    {"commodity": "Maize", "variety": "Yellow Local", "state": "Manipur", "district": "Thoubal", "market_center": "Thoubal Mandi", "min_price": Decimal("2100.0"), "max_price": Decimal("2400.0"), "modal_price": Decimal("2250.0"), "trend_change_percent": Decimal("0.4")},

    # 16. Meghalaya
    {"commodity": "Paddy (Dhan)", "variety": "Megha Rice", "state": "Meghalaya", "district": "Ri Bhoi", "market_center": "Nongpoh Agri Yard", "min_price": Decimal("2210.0"), "max_price": Decimal("2510.0"), "modal_price": Decimal("2360.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Potato", "variety": "Kufri Megha", "state": "Meghalaya", "district": "East Khasi Hills", "market_center": "Shillong Bara Bazar Mandi", "min_price": Decimal("1450.0"), "max_price": Decimal("1920.0"), "modal_price": Decimal("1690.0"), "trend_change_percent": Decimal("1.2")},
    {"commodity": "Tomato", "variety": "Shillong Local", "state": "Meghalaya", "district": "West Garo Hills", "market_center": "Tura Market Yard", "min_price": Decimal("1350.0"), "max_price": Decimal("1980.0"), "modal_price": Decimal("1650.0"), "trend_change_percent": Decimal("1.7")},

    # 17. Mizoram
    {"commodity": "Paddy (Dhan)", "variety": "Buhban Hill Rice", "state": "Mizoram", "district": "Aizawl", "market_center": "Aizawl Zarkawt Yard", "min_price": Decimal("2250.0"), "max_price": Decimal("2550.0"), "modal_price": Decimal("2400.0"), "trend_change_percent": Decimal("0.8")},
    {"commodity": "Maize", "variety": "Mimban Local", "state": "Mizoram", "district": "Champhai", "market_center": "Champhai Agri Mandi", "min_price": Decimal("2120.0"), "max_price": Decimal("2420.0"), "modal_price": Decimal("2270.0"), "trend_change_percent": Decimal("0.6")},
    {"commodity": "Chili", "variety": "Mizo Bird Eye", "state": "Mizoram", "district": "Kolasib", "market_center": "Kolasib Market Yard", "min_price": Decimal("15500.0"), "max_price": Decimal("19800.0"), "modal_price": Decimal("17600.0"), "trend_change_percent": Decimal("2.1")},

    # 18. Nagaland
    {"commodity": "Paddy (Dhan)", "variety": "Naga Terrace Rice", "state": "Nagaland", "district": "Dimapur", "market_center": "Dimapur Super Market APMC", "min_price": Decimal("2240.0"), "max_price": Decimal("2560.0"), "modal_price": Decimal("2390.0"), "trend_change_percent": Decimal("1.1")},
    {"commodity": "Maize", "variety": "Yellow Cob", "state": "Nagaland", "district": "Kohima", "market_center": "Kohima Agri Yard", "min_price": Decimal("2140.0"), "max_price": Decimal("2440.0"), "modal_price": Decimal("2290.0"), "trend_change_percent": Decimal("0.7")},
    {"commodity": "Soybean", "variety": "Local Hill", "state": "Nagaland", "district": "Mokokchung", "market_center": "Mokokchung Mandi", "min_price": Decimal("4250.0"), "max_price": Decimal("4700.0"), "modal_price": Decimal("4480.0"), "trend_change_percent": Decimal("0.5")},

    # 19. Odisha
    {"commodity": "Paddy (Dhan)", "variety": "Swarna / Pooja", "state": "Odisha", "district": "Bargarh", "market_center": "Bargarh RMC Yard", "min_price": Decimal("2220.0"), "max_price": Decimal("2490.0"), "modal_price": Decimal("2360.0"), "trend_change_percent": Decimal("1.2")},
    {"commodity": "Groundnut", "variety": "AK-12-24", "state": "Odisha", "district": "Jajpur", "market_center": "Jajpur RMC Mandi", "min_price": Decimal("5650.0"), "max_price": Decimal("6400.0"), "modal_price": Decimal("6020.0"), "trend_change_percent": Decimal("0.8")},
    {"commodity": "Potato", "variety": "Kufri Jyoti", "state": "Odisha", "district": "Cuttack", "market_center": "Cuttack Malgodown Mandi", "min_price": Decimal("1150.0"), "max_price": Decimal("1580.0"), "modal_price": Decimal("1360.0"), "trend_change_percent": Decimal("-0.7")},

    # 20. Punjab
    {"commodity": "Wheat", "variety": "HD-3086", "state": "Punjab", "district": "Ludhiana", "market_center": "Khanna APMC (Asia's Largest)", "min_price": Decimal("2275.0"), "max_price": Decimal("2550.0"), "modal_price": Decimal("2425.0"), "trend_change_percent": Decimal("0.5")},
    {"commodity": "Paddy (Dhan)", "variety": "Basmati 1121", "state": "Punjab", "district": "Amritsar", "market_center": "Bhagtanwala Mandi", "min_price": Decimal("3800.0"), "max_price": Decimal("4600.0"), "modal_price": Decimal("4250.0"), "trend_change_percent": Decimal("3.1")},
    {"commodity": "Cotton", "variety": "Narma Medium", "state": "Punjab", "district": "Bathinda", "market_center": "Bathinda Cotton Yard", "min_price": Decimal("6850.0"), "max_price": Decimal("7500.0"), "modal_price": Decimal("7180.0"), "trend_change_percent": Decimal("1.0")},

    # 21. Rajasthan
    {"commodity": "Mustard", "variety": "RH-749 Bold", "state": "Rajasthan", "district": "Alwar", "market_center": "Alwar Krishi Upaj Mandi", "min_price": Decimal("5300.0"), "max_price": Decimal("5920.0"), "modal_price": Decimal("5620.0"), "trend_change_percent": Decimal("1.7")},
    {"commodity": "Wheat", "variety": "Raj-4037", "state": "Rajasthan", "district": "Kota", "market_center": "Kota Bhama Shah Mandi", "min_price": Decimal("2360.0"), "max_price": Decimal("2680.0"), "modal_price": Decimal("2520.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Cotton", "variety": "Bikaneri Narma", "state": "Rajasthan", "district": "Sri Ganganagar", "market_center": "Sri Ganganagar Mandi", "min_price": Decimal("6900.0"), "max_price": Decimal("7580.0"), "modal_price": Decimal("7250.0"), "trend_change_percent": Decimal("1.3")},
    {"commodity": "Onion", "variety": "Sikar Meetha", "state": "Rajasthan", "district": "Sikar", "market_center": "Sikar Krishi Mandi", "min_price": Decimal("1450.0"), "max_price": Decimal("2150.0"), "modal_price": Decimal("1810.0"), "trend_change_percent": Decimal("-1.5")},

    # 22. Sikkim
    {"commodity": "Maize", "variety": "Organic Local", "state": "Sikkim", "district": "Gangtok", "market_center": "Gangtok Lal Bazar Yard", "min_price": Decimal("2200.0"), "max_price": Decimal("2520.0"), "modal_price": Decimal("2360.0"), "trend_change_percent": Decimal("1.0")},
    {"commodity": "Paddy (Dhan)", "variety": "Attey Organic", "state": "Sikkim", "district": "Namchi", "market_center": "Namchi Organic Mandi", "min_price": Decimal("2450.0"), "max_price": Decimal("2820.0"), "modal_price": Decimal("2640.0"), "trend_change_percent": Decimal("1.4")},
    {"commodity": "Tomato", "variety": "Organic Polyhouse", "state": "Sikkim", "district": "Gyalshing", "market_center": "Gyalshing Agri Market", "min_price": Decimal("1650.0"), "max_price": Decimal("2350.0"), "modal_price": Decimal("2020.0"), "trend_change_percent": Decimal("2.0")},

    # 23. Tamil Nadu
    {"commodity": "Paddy (Dhan)", "variety": "ADT-43 / Ponni", "state": "Tamil Nadu", "district": "Thanjavur", "market_center": "Thanjavur Regulated Market", "min_price": Decimal("2280.0"), "max_price": Decimal("2620.0"), "modal_price": Decimal("2450.0"), "trend_change_percent": Decimal("1.5")},
    {"commodity": "Groundnut", "variety": "TMV-7 Pods", "state": "Tamil Nadu", "district": "Villupuram", "market_center": "Villupuram Regulated Market", "min_price": Decimal("5750.0"), "max_price": Decimal("6550.0"), "modal_price": Decimal("6150.0"), "trend_change_percent": Decimal("0.8")},
    {"commodity": "Cotton", "variety": "MCU-5 Long", "state": "Tamil Nadu", "district": "Coimbatore", "market_center": "Pollachi Market Committee", "min_price": Decimal("6900.0"), "max_price": Decimal("7650.0"), "modal_price": Decimal("7280.0"), "trend_change_percent": Decimal("1.2")},
    {"commodity": "Tomato", "variety": "Nattu Hybrid", "state": "Tamil Nadu", "district": "Dharmapuri", "market_center": "Palacode Tomato Mandi", "min_price": Decimal("1150.0"), "max_price": Decimal("1850.0"), "modal_price": Decimal("1490.0"), "trend_change_percent": Decimal("3.1")},

    # 24. Telangana
    {"commodity": "Paddy (Dhan)", "variety": "Sona Masoori / RNR-15048", "state": "Telangana", "district": "Suryapet", "market_center": "Suryapet Agricultural Market", "min_price": Decimal("2290.0"), "max_price": Decimal("2640.0"), "modal_price": Decimal("2480.0"), "trend_change_percent": Decimal("1.9")},
    {"commodity": "Paddy (Dhan)", "variety": "Grade-A Fine", "state": "Telangana", "district": "Nalgonda", "market_center": "Miryalaguda Market Yard", "min_price": Decimal("2310.0"), "max_price": Decimal("2680.0"), "modal_price": Decimal("2510.0"), "trend_change_percent": Decimal("2.1")},
    {"commodity": "Cotton", "variety": "Bunny Bt Long", "state": "Telangana", "district": "Warangal", "market_center": "Enumamula Market Yard", "min_price": Decimal("6880.0"), "max_price": Decimal("7620.0"), "modal_price": Decimal("7260.0"), "trend_change_percent": Decimal("1.3")},
    {"commodity": "Chili", "variety": "Teja / Wonder Hot", "state": "Telangana", "district": "Khammam", "market_center": "Khammam Agricultural Market", "min_price": Decimal("15900.0"), "max_price": Decimal("21200.0"), "modal_price": Decimal("18600.0"), "trend_change_percent": Decimal("3.4")},
    {"commodity": "Maize", "variety": "Yellow Hybrid", "state": "Telangana", "district": "Nizamabad", "market_center": "Nizamabad Market Yard", "min_price": Decimal("2120.0"), "max_price": Decimal("2410.0"), "modal_price": Decimal("2270.0"), "trend_change_percent": Decimal("0.9")},

    # 25. Tripura
    {"commodity": "Paddy (Dhan)", "variety": "Gomati / Naveen", "state": "Tripura", "district": "West Tripura", "market_center": "Agartala Maharajganj Yard", "min_price": Decimal("2210.0"), "max_price": Decimal("2490.0"), "modal_price": Decimal("2350.0"), "trend_change_percent": Decimal("0.7")},
    {"commodity": "Potato", "variety": "Kufri Jyoti", "state": "Tripura", "district": "Gomati", "market_center": "Udaipur Agri Market", "min_price": Decimal("1300.0"), "max_price": Decimal("1720.0"), "modal_price": Decimal("1510.0"), "trend_change_percent": Decimal("-0.5")},
    {"commodity": "Mustard", "variety": "Local Yellow", "state": "Tripura", "district": "Dhalai", "market_center": "Ambassa Mandi", "min_price": Decimal("5180.0"), "max_price": Decimal("5680.0"), "modal_price": Decimal("5440.0"), "trend_change_percent": Decimal("1.0")},

    # 26. Uttar Pradesh
    {"commodity": "Potato", "variety": "Kufri Bahar", "state": "Uttar Pradesh", "district": "Agra", "market_center": "Agra Mandi", "min_price": Decimal("950.0"), "max_price": Decimal("1400.0"), "modal_price": Decimal("1180.0"), "trend_change_percent": Decimal("-3.2")},
    {"commodity": "Sugarcane", "variety": "Co-0238", "state": "Uttar Pradesh", "district": "Muzaffarnagar", "market_center": "Muzaffarnagar Yard", "min_price": Decimal("350.0"), "max_price": Decimal("390.0"), "modal_price": Decimal("375.0"), "trend_change_percent": Decimal("0.0")},
    {"commodity": "Maize", "variety": "Yellow Hybrid", "state": "Uttar Pradesh", "district": "Kanpur", "market_center": "Kanpur Mandi", "min_price": Decimal("2050.0"), "max_price": Decimal("2380.0"), "modal_price": Decimal("2200.0"), "trend_change_percent": Decimal("1.5")},
    {"commodity": "Wheat", "variety": "PBW-343", "state": "Uttar Pradesh", "district": "Lucknow", "market_center": "Lucknow Naveen Mandi", "min_price": Decimal("2320.0"), "max_price": Decimal("2590.0"), "modal_price": Decimal("2460.0"), "trend_change_percent": Decimal("1.1")},
    {"commodity": "Paddy (Dhan)", "variety": "Sarju-52 / Common", "state": "Uttar Pradesh", "district": "Varanasi", "market_center": "Varanasi Paharia Mandi", "min_price": Decimal("2190.0"), "max_price": Decimal("2440.0"), "modal_price": Decimal("2315.0"), "trend_change_percent": Decimal("0.8")},

    # 27. Uttarakhand
    {"commodity": "Wheat", "variety": "UP-2565", "state": "Uttarakhand", "district": "Udham Singh Nagar", "market_center": "Rudrapur APMC", "min_price": Decimal("2310.0"), "max_price": Decimal("2580.0"), "modal_price": Decimal("2450.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Paddy (Dhan)", "variety": "Dehraduni Basmati", "state": "Uttarakhand", "district": "Dehradun", "market_center": "Dehradun Niranjanpur Mandi", "min_price": Decimal("3650.0"), "max_price": Decimal("4450.0"), "modal_price": Decimal("4050.0"), "trend_change_percent": Decimal("2.4")},
    {"commodity": "Soybean", "variety": "VL Soya-63", "state": "Uttarakhand", "district": "Nainital", "market_center": "Haldwani APMC", "min_price": Decimal("4220.0"), "max_price": Decimal("4650.0"), "modal_price": Decimal("4440.0"), "trend_change_percent": Decimal("0.6")},

    # 28. West Bengal
    {"commodity": "Paddy (Dhan)", "variety": "Gobindobhog / Swarna", "state": "West Bengal", "district": "Purba Bardhaman", "market_center": "Bardhaman Regulated Market", "min_price": Decimal("2260.0"), "max_price": Decimal("2680.0"), "modal_price": Decimal("2470.0"), "trend_change_percent": Decimal("1.4")},
    {"commodity": "Potato", "variety": "Jyoti Cold Store", "state": "West Bengal", "district": "Hooghly", "market_center": "Tarakeswar Potato Mandi", "min_price": Decimal("1050.0"), "max_price": Decimal("1450.0"), "modal_price": Decimal("1250.0"), "trend_change_percent": Decimal("-1.8")},
    {"commodity": "Mustard", "variety": "Benoy B-9 Yellow", "state": "West Bengal", "district": "Nadia", "market_center": "Krishnanagar Regulated Yard", "min_price": Decimal("5280.0"), "max_price": Decimal("5820.0"), "modal_price": Decimal("5560.0"), "trend_change_percent": Decimal("1.1")},

    # 29. Andaman and Nicobar Islands
    {"commodity": "Paddy (Dhan)", "variety": "CARI Dhan-5", "state": "Andaman and Nicobar Islands", "district": "South Andaman", "market_center": "Port Blair Aberdeen Yard", "min_price": Decimal("2350.0"), "max_price": Decimal("2680.0"), "modal_price": Decimal("2520.0"), "trend_change_percent": Decimal("0.6")},
    {"commodity": "Tomato", "variety": "Island Fresh", "state": "Andaman and Nicobar Islands", "district": "North and Middle Andaman", "market_center": "Diglipur Agri Market", "min_price": Decimal("1850.0"), "max_price": Decimal("2550.0"), "modal_price": Decimal("2200.0"), "trend_change_percent": Decimal("1.5")},

    # 30. Chandigarh
    {"commodity": "Wheat", "variety": "PBW-826", "state": "Chandigarh", "district": "Chandigarh", "market_center": "Sector-26 Grain Market", "min_price": Decimal("2310.0"), "max_price": Decimal("2570.0"), "modal_price": Decimal("2440.0"), "trend_change_percent": Decimal("0.7")},
    {"commodity": "Potato", "variety": "Kufri Pukhraj", "state": "Chandigarh", "district": "Chandigarh", "market_center": "Sector-26 Sabzi Mandi", "min_price": Decimal("1050.0"), "max_price": Decimal("1450.0"), "modal_price": Decimal("1240.0"), "trend_change_percent": Decimal("-1.1")},
    {"commodity": "Onion", "variety": "Red Medium", "state": "Chandigarh", "district": "Chandigarh", "market_center": "Chandigarh APMC", "min_price": Decimal("1750.0"), "max_price": Decimal("2420.0"), "modal_price": Decimal("2090.0"), "trend_change_percent": Decimal("-0.8")},

    # 31. Dadra and Nagar Haveli and Daman and Diu
    {"commodity": "Paddy (Dhan)", "variety": "Jaya / Masuri", "state": "Dadra and Nagar Haveli and Daman and Diu", "district": "Dadra and Nagar Haveli", "market_center": "Silvassa Agri Market", "min_price": Decimal("2240.0"), "max_price": Decimal("2520.0"), "modal_price": Decimal("2380.0"), "trend_change_percent": Decimal("0.8")},
    {"commodity": "Tomato", "variety": "Local Hybrid", "state": "Dadra and Nagar Haveli and Daman and Diu", "district": "Daman", "market_center": "Daman Coastal Mandi", "min_price": Decimal("1350.0"), "max_price": Decimal("1950.0"), "modal_price": Decimal("1650.0"), "trend_change_percent": Decimal("1.9")},

    # 32. Delhi
    {"commodity": "Onion", "variety": "Nasik / Alwar Red", "state": "Delhi", "district": "North Delhi", "market_center": "Azadpur Mandi (APMC)", "min_price": Decimal("1800.0"), "max_price": Decimal("2600.0"), "modal_price": Decimal("2210.0"), "trend_change_percent": Decimal("-1.4")},
    {"commodity": "Tomato", "variety": "Hybrid Grade-A", "state": "Delhi", "district": "North Delhi", "market_center": "Azadpur Vegetable Yard", "min_price": Decimal("1250.0"), "max_price": Decimal("2050.0"), "modal_price": Decimal("1640.0"), "trend_change_percent": Decimal("2.7")},
    {"commodity": "Wheat", "variety": "Dara / Mill Quality", "state": "Delhi", "district": "North West Delhi", "market_center": "Narela Anaj Mandi", "min_price": Decimal("2380.0"), "max_price": Decimal("2660.0"), "modal_price": Decimal("2520.0"), "trend_change_percent": Decimal("1.0")},
    {"commodity": "Paddy (Dhan)", "variety": "1509 Basmati", "state": "Delhi", "district": "South West Delhi", "market_center": "Najafgarh Grain Mandi", "min_price": Decimal("3350.0"), "max_price": Decimal("3950.0"), "modal_price": Decimal("3680.0"), "trend_change_percent": Decimal("1.8")},

    # 33. Jammu and Kashmir
    {"commodity": "Paddy (Dhan)", "variety": "RS Pura Basmati-370", "state": "Jammu and Kashmir", "district": "Jammu", "market_center": "Narwal Jammu Mandi", "min_price": Decimal("3750.0"), "max_price": Decimal("4550.0"), "modal_price": Decimal("4180.0"), "trend_change_percent": Decimal("2.5")},
    {"commodity": "Maize", "variety": "Kashmir Sweet / Yellow", "state": "Jammu and Kashmir", "district": "Anantnag", "market_center": "Anantnag Fruit & Grain Yard", "min_price": Decimal("2150.0"), "max_price": Decimal("2480.0"), "modal_price": Decimal("2310.0"), "trend_change_percent": Decimal("0.9")},
    {"commodity": "Wheat", "variety": "PBW-550", "state": "Jammu and Kashmir", "district": "Kathua", "market_center": "Kathua APMC", "min_price": Decimal("2320.0"), "max_price": Decimal("2590.0"), "modal_price": Decimal("2460.0"), "trend_change_percent": Decimal("0.6")},

    # 34. Ladakh
    {"commodity": "Wheat", "variety": "Ladakh Grim / Spring", "state": "Ladakh", "district": "Leh", "market_center": "Leh Cooperative Agri Yard", "min_price": Decimal("2500.0"), "max_price": Decimal("2850.0"), "modal_price": Decimal("2680.0"), "trend_change_percent": Decimal("0.8")},
    {"commodity": "Potato", "variety": "Kufri Chandramukhi", "state": "Ladakh", "district": "Kargil", "market_center": "Kargil Market Yard", "min_price": Decimal("1650.0"), "max_price": Decimal("2150.0"), "modal_price": Decimal("1900.0"), "trend_change_percent": Decimal("1.1")},

    # 35. Lakshadweep
    {"commodity": "Onion", "variety": "Mainland Red", "state": "Lakshadweep", "district": "Lakshadweep", "market_center": "Kavaratti Cooperative Yard", "min_price": Decimal("2300.0"), "max_price": Decimal("2900.0"), "modal_price": Decimal("2600.0"), "trend_change_percent": Decimal("0.5")},
    {"commodity": "Tomato", "variety": "Fresh Grade-A", "state": "Lakshadweep", "district": "Lakshadweep", "market_center": "Agatti Island Market", "min_price": Decimal("2100.0"), "max_price": Decimal("2750.0"), "modal_price": Decimal("2420.0"), "trend_change_percent": Decimal("1.2")},

    # 36. Puducherry
    {"commodity": "Paddy (Dhan)", "variety": "ADT-45 / White Ponni", "state": "Puducherry", "district": "Puducherry", "market_center": "Thattanchavady Regulated Market", "min_price": Decimal("2290.0"), "max_price": Decimal("2610.0"), "modal_price": Decimal("2450.0"), "trend_change_percent": Decimal("1.3")},
    {"commodity": "Groundnut", "variety": "VRI-2 Pods", "state": "Puducherry", "district": "Karaikal", "market_center": "Karaikal Regulated Yard", "min_price": Decimal("5720.0"), "max_price": Decimal("6480.0"), "modal_price": Decimal("6100.0"), "trend_change_percent": Decimal("0.9")},
]
