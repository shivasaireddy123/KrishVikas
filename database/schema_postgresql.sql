-- ==============================================================================
-- KrishiVikas (AgroSmart) Database Schema for PostgreSQL
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE IF NOT EXISTS accounts_user (
    id BIGSERIAL PRIMARY KEY,
    password VARCHAR(128) NOT NULL,
    last_login TIMESTAMPTZ,
    is_superuser BOOLEAN NOT NULL DEFAULT FALSE,
    username VARCHAR(150) NOT NULL UNIQUE,
    first_name VARCHAR(150) NOT NULL DEFAULT '',
    last_name VARCHAR(150) NOT NULL DEFAULT '',
    email VARCHAR(254) NOT NULL UNIQUE,
    is_staff BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    date_joined TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    phone_number VARCHAR(15),
    role VARCHAR(20) NOT NULL DEFAULT 'FARMER' CHECK (role IN ('FARMER', 'OFFICER', 'ADMIN')),
    is_email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    email_verification_token VARCHAR(100),
    password_reset_token VARCHAR(100),
    password_reset_expires_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_accounts_user_email ON accounts_user(email);
CREATE INDEX IF NOT EXISTS idx_accounts_user_role ON accounts_user(role);

-- 2. Farmer Profiles
CREATE TABLE IF NOT EXISTS accounts_farmerprofile (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES accounts_user(id) ON DELETE CASCADE,
    state VARCHAR(100) NOT NULL DEFAULT 'Maharashtra',
    district VARCHAR(100) NOT NULL DEFAULT 'Pune',
    village VARCHAR(120) NOT NULL DEFAULT '',
    total_land_acres NUMERIC(7,2) NOT NULL DEFAULT 3.50,
    soil_type VARCHAR(30) NOT NULL DEFAULT 'BLACK',
    primary_water_source VARCHAR(30) NOT NULL DEFAULT 'BOREWELL',
    farming_experience_years INTEGER NOT NULL DEFAULT 5,
    avatar VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_farmer_location ON accounts_farmerprofile(state, district);

-- 3. Officer Profiles
CREATE TABLE IF NOT EXISTS accounts_officerprofile (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES accounts_user(id) ON DELETE CASCADE,
    designation VARCHAR(120) NOT NULL,
    department VARCHAR(150) NOT NULL,
    jurisdiction_state VARCHAR(100) NOT NULL,
    jurisdiction_district VARCHAR(100) NOT NULL,
    badge_number VARCHAR(50) NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Crops Catalog
CREATE TABLE IF NOT EXISTS crops_crop (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    botanical_name VARCHAR(150) NOT NULL DEFAULT '',
    category VARCHAR(30) NOT NULL DEFAULT 'CEREAL',
    season VARCHAR(20) NOT NULL DEFAULT 'KHARIF',
    suitable_soils VARCHAR(255) NOT NULL,
    optimal_temp_min NUMERIC(4,1) NOT NULL DEFAULT 15.0,
    optimal_temp_max NUMERIC(4,1) NOT NULL DEFAULT 32.0,
    water_requirement VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    duration_days INTEGER NOT NULL DEFAULT 120,
    seed_rate VARCHAR(100) NOT NULL,
    spacing VARCHAR(100) NOT NULL,
    yield_per_acre_avg VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    sowing_instructions TEXT NOT NULL DEFAULT '',
    irrigation_guide TEXT NOT NULL DEFAULT '',
    fertilizer_schedule TEXT NOT NULL DEFAULT '',
    harvesting_guide TEXT NOT NULL DEFAULT '',
    image_url VARCHAR(500) NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_crops_season ON crops_crop(season);
CREATE INDEX IF NOT EXISTS idx_crops_category ON crops_crop(category);

-- 5. Cultivation Stages
CREATE TABLE IF NOT EXISTS crops_cultivationstage (
    id BIGSERIAL PRIMARY KEY,
    crop_id BIGINT NOT NULL REFERENCES crops_crop(id) ON DELETE CASCADE,
    stage_name VARCHAR(30) NOT NULL,
    day_start INTEGER NOT NULL,
    day_end INTEGER NOT NULL,
    water_guidance TEXT NOT NULL,
    fertilizer_guidance TEXT NOT NULL,
    pest_watch TEXT NOT NULL,
    key_activities TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_crop_stage ON crops_cultivationstage(crop_id, day_start, day_end);

-- 6. Farmer's Active Crops
CREATE TABLE IF NOT EXISTS crops_farmercrop (
    id BIGSERIAL PRIMARY KEY,
    farmer_id BIGINT NOT NULL REFERENCES accounts_user(id) ON DELETE CASCADE,
    crop_id BIGINT NOT NULL REFERENCES crops_crop(id) ON DELETE CASCADE,
    variety VARCHAR(120) NOT NULL DEFAULT '',
    acres_allocated NUMERIC(6,2) NOT NULL DEFAULT 1.00,
    sowing_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expected_harvest_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_farmer_crop ON crops_farmercrop(farmer_id, status);

-- 7. Agricultural Advisories
CREATE TABLE IF NOT EXISTS advisory_agriculturaladvisory (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    advisory_type VARCHAR(30) NOT NULL DEFAULT 'WEATHER',
    severity VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    target_state VARCHAR(100) NOT NULL DEFAULT 'All',
    target_district VARCHAR(100) NOT NULL DEFAULT 'All',
    affected_crop VARCHAR(120) NOT NULL DEFAULT 'All Crops',
    description TEXT NOT NULL,
    action_recommendation TEXT NOT NULL,
    valid_until DATE NOT NULL,
    broadcasted_by_id BIGINT REFERENCES accounts_user(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_advisory_loc ON advisory_agriculturaladvisory(target_state, target_district, valid_until);

-- 8. Crop Diseases
CREATE TABLE IF NOT EXISTS disease_detection_cropdisease (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    crop_name VARCHAR(100) NOT NULL,
    pathogen_type VARCHAR(30) NOT NULL DEFAULT 'FUNGAL',
    severity_level VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    visual_symptoms TEXT NOT NULL,
    immediate_action TEXT NOT NULL,
    organic_treatment TEXT NOT NULL,
    chemical_treatment TEXT NOT NULL,
    prevention_tips TEXT NOT NULL,
    sample_image_url VARCHAR(500) NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_disease_crop ON disease_detection_cropdisease(crop_name);

-- 9. Disease Scans
CREATE TABLE IF NOT EXISTS disease_detection_diseasescan (
    id BIGSERIAL PRIMARY KEY,
    farmer_id BIGINT REFERENCES accounts_user(id) ON DELETE CASCADE,
    uploaded_image VARCHAR(100) NOT NULL,
    crop_name VARCHAR(100) NOT NULL DEFAULT 'General',
    detected_disease_id BIGINT REFERENCES disease_detection_cropdisease(id) ON DELETE SET NULL,
    confidence_score NUMERIC(5,2) NOT NULL DEFAULT 92.50,
    farmer_notes TEXT NOT NULL DEFAULT '',
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. Fertilizer & Pesticide Products
CREATE TABLE IF NOT EXISTS fertilizers_fertilizerproduct (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(30) NOT NULL DEFAULT 'CHEMICAL_NPK',
    npk_ratio VARCHAR(50) NOT NULL DEFAULT 'N/A',
    target_crops VARCHAR(255) NOT NULL,
    standard_dosage VARCHAR(150) NOT NULL,
    application_method VARCHAR(30) NOT NULL DEFAULT 'BROADCAST',
    safety_precautions TEXT NOT NULL,
    toxicity_level VARCHAR(20) NOT NULL DEFAULT 'GREEN',
    withholding_period_days INTEGER NOT NULL DEFAULT 7,
    description TEXT NOT NULL,
    image_url VARCHAR(500) NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 11. Mandi Prices
CREATE TABLE IF NOT EXISTS market_mandiprice (
    id BIGSERIAL PRIMARY KEY,
    commodity VARCHAR(120) NOT NULL,
    variety VARCHAR(100) NOT NULL DEFAULT 'Standard',
    state VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    market_center VARCHAR(150) NOT NULL,
    min_price NUMERIC(8,2) NOT NULL,
    max_price NUMERIC(8,2) NOT NULL,
    modal_price NUMERIC(8,2) NOT NULL,
    price_date DATE NOT NULL DEFAULT CURRENT_DATE,
    trend_change_percent NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mandi_commodity ON market_mandiprice(commodity, state, district, price_date);

-- 12. Government Schemes
CREATE TABLE IF NOT EXISTS schemes_governmentscheme (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    sponsoring_agency VARCHAR(30) NOT NULL DEFAULT 'CENTRAL',
    state VARCHAR(100) NOT NULL DEFAULT 'All India',
    category VARCHAR(30) NOT NULL DEFAULT 'DIRECT_BENEFIT',
    financial_benefit TEXT NOT NULL,
    eligibility_summary TEXT NOT NULL,
    max_land_holding_acres NUMERIC(6,2),
    eligible_farmer_types VARCHAR(200) NOT NULL,
    required_documents TEXT NOT NULL,
    application_process TEXT NOT NULL,
    official_portal_url VARCHAR(500) NOT NULL,
    helpline_number VARCHAR(100) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. Farm Budgets (Calculator)
CREATE TABLE IF NOT EXISTS calculator_farmbudget (
    id BIGSERIAL PRIMARY KEY,
    farmer_id BIGINT NOT NULL REFERENCES accounts_user(id) ON DELETE CASCADE,
    crop_name VARCHAR(120) NOT NULL,
    season VARCHAR(100) NOT NULL,
    land_acres NUMERIC(6,2) NOT NULL DEFAULT 1.00,
    seed_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    land_prep_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    fertilizer_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    pesticide_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    irrigation_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    labor_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    machinery_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    transport_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    other_cost NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    total_cost NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    expected_yield_quintals NUMERIC(8,2) NOT NULL DEFAULT 0.00,
    market_price_per_quintal NUMERIC(8,2) NOT NULL DEFAULT 0.00,
    subsidies_received NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    gross_revenue NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    net_profit NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    roi_percentage NUMERIC(7,2) NOT NULL DEFAULT 0.00,
    cost_per_acre NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
