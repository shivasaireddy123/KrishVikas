-- ==============================================================================
-- KrishiVikas (AgroSmart) Database Schema for MySQL 8+
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `accounts_user` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `password` VARCHAR(128) NOT NULL,
    `last_login` DATETIME(6) NULL,
    `is_superuser` TINYINT(1) NOT NULL DEFAULT 0,
    `username` VARCHAR(150) NOT NULL UNIQUE,
    `first_name` VARCHAR(150) NOT NULL DEFAULT '',
    `last_name` VARCHAR(150) NOT NULL DEFAULT '',
    `email` VARCHAR(254) NOT NULL UNIQUE,
    `is_staff` TINYINT(1) NOT NULL DEFAULT 0,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `date_joined` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `phone_number` VARCHAR(15) NULL,
    `role` VARCHAR(20) NOT NULL DEFAULT 'FARMER',
    `is_email_verified` TINYINT(1) NOT NULL DEFAULT 0,
    `email_verification_token` VARCHAR(100) NULL,
    `password_reset_token` VARCHAR(100) NULL,
    `password_reset_expires_at` DATETIME(6) NULL,
    INDEX `idx_accounts_user_email` (`email`),
    INDEX `idx_accounts_user_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Farmer Profiles
CREATE TABLE IF NOT EXISTS `accounts_farmerprofile` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL UNIQUE,
    `state` VARCHAR(100) NOT NULL DEFAULT 'Maharashtra',
    `district` VARCHAR(100) NOT NULL DEFAULT 'Pune',
    `village` VARCHAR(120) NOT NULL DEFAULT '',
    `total_land_acres` DECIMAL(7,2) NOT NULL DEFAULT 3.50,
    `soil_type` VARCHAR(30) NOT NULL DEFAULT 'BLACK',
    `primary_water_source` VARCHAR(30) NOT NULL DEFAULT 'BOREWELL',
    `farming_experience_years` INT UNSIGNED NOT NULL DEFAULT 5,
    `avatar` VARCHAR(100) NULL,
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_farmer_user` FOREIGN KEY (`user_id`) REFERENCES `accounts_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Officer Profiles
CREATE TABLE IF NOT EXISTS `accounts_officerprofile` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_id` BIGINT NOT NULL UNIQUE,
    `designation` VARCHAR(120) NOT NULL,
    `department` VARCHAR(150) NOT NULL,
    `jurisdiction_state` VARCHAR(100) NOT NULL,
    `jurisdiction_district` VARCHAR(100) NOT NULL,
    `badge_number` VARCHAR(50) NOT NULL DEFAULT '',
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_officer_user` FOREIGN KEY (`user_id`) REFERENCES `accounts_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Crops Catalog
CREATE TABLE IF NOT EXISTS `crops_crop` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(120) NOT NULL UNIQUE,
    `botanical_name` VARCHAR(150) NOT NULL DEFAULT '',
    `category` VARCHAR(30) NOT NULL DEFAULT 'CEREAL',
    `season` VARCHAR(20) NOT NULL DEFAULT 'KHARIF',
    `suitable_soils` VARCHAR(255) NOT NULL,
    `optimal_temp_min` DECIMAL(4,1) NOT NULL DEFAULT 15.0,
    `optimal_temp_max` DECIMAL(4,1) NOT NULL DEFAULT 32.0,
    `water_requirement` VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    `duration_days` INT UNSIGNED NOT NULL DEFAULT 120,
    `seed_rate` VARCHAR(100) NOT NULL,
    `spacing` VARCHAR(100) NOT NULL,
    `yield_per_acre_avg` VARCHAR(100) NOT NULL,
    `description` LONGTEXT NOT NULL,
    `sowing_instructions` LONGTEXT NOT NULL,
    `irrigation_guide` LONGTEXT NOT NULL,
    `fertilizer_schedule` LONGTEXT NOT NULL,
    `harvesting_guide` LONGTEXT NOT NULL,
    `image_url` VARCHAR(500) NOT NULL DEFAULT '',
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Cultivation Stages
CREATE TABLE IF NOT EXISTS `crops_cultivationstage` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `crop_id` BIGINT NOT NULL,
    `stage_name` VARCHAR(30) NOT NULL,
    `day_start` INT UNSIGNED NOT NULL,
    `day_end` INT UNSIGNED NOT NULL,
    `water_guidance` LONGTEXT NOT NULL,
    `fertilizer_guidance` LONGTEXT NOT NULL,
    `pest_watch` LONGTEXT NOT NULL,
    `key_activities` LONGTEXT NOT NULL,
    CONSTRAINT `fk_stage_crop` FOREIGN KEY (`crop_id`) REFERENCES `crops_crop` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Farmer Crops
CREATE TABLE IF NOT EXISTS `crops_farmercrop` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `farmer_id` BIGINT NOT NULL,
    `crop_id` BIGINT NOT NULL,
    `variety` VARCHAR(120) NOT NULL DEFAULT '',
    `acres_allocated` DECIMAL(6,2) NOT NULL DEFAULT 1.00,
    `sowing_date` DATE NOT NULL,
    `expected_harvest_date` DATE NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    `notes` LONGTEXT NOT NULL,
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_farmer_crop_user` FOREIGN KEY (`farmer_id`) REFERENCES `accounts_user` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_farmer_crop_crop` FOREIGN KEY (`crop_id`) REFERENCES `crops_crop` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Agricultural Advisories
CREATE TABLE IF NOT EXISTS `advisory_agriculturaladvisory` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(200) NOT NULL,
    `advisory_type` VARCHAR(30) NOT NULL DEFAULT 'WEATHER',
    `severity` VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    `target_state` VARCHAR(100) NOT NULL DEFAULT 'All',
    `target_district` VARCHAR(100) NOT NULL DEFAULT 'All',
    `affected_crop` VARCHAR(120) NOT NULL DEFAULT 'All Crops',
    `description` LONGTEXT NOT NULL,
    `action_recommendation` LONGTEXT NOT NULL,
    `valid_until` DATE NOT NULL,
    `broadcasted_by_id` BIGINT NULL,
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_advisory_user` FOREIGN KEY (`broadcasted_by_id`) REFERENCES `accounts_user` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Crop Diseases
CREATE TABLE IF NOT EXISTS `disease_detection_cropdisease` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    `crop_name` VARCHAR(100) NOT NULL,
    `pathogen_type` VARCHAR(30) NOT NULL DEFAULT 'FUNGAL',
    `severity_level` VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    `visual_symptoms` LONGTEXT NOT NULL,
    `immediate_action` LONGTEXT NOT NULL,
    `organic_treatment` LONGTEXT NOT NULL,
    `chemical_treatment` LONGTEXT NOT NULL,
    `prevention_tips` LONGTEXT NOT NULL,
    `sample_image_url` VARCHAR(500) NOT NULL DEFAULT '',
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Disease Scans
CREATE TABLE IF NOT EXISTS `disease_detection_diseasescan` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `farmer_id` BIGINT NULL,
    `uploaded_image` VARCHAR(100) NOT NULL,
    `crop_name` VARCHAR(100) NOT NULL DEFAULT 'General',
    `detected_disease_id` BIGINT NULL,
    `confidence_score` DECIMAL(5,2) NOT NULL DEFAULT 92.50,
    `farmer_notes` LONGTEXT NOT NULL,
    `scanned_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_scan_user` FOREIGN KEY (`farmer_id`) REFERENCES `accounts_user` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_scan_disease` FOREIGN KEY (`detected_disease_id`) REFERENCES `disease_detection_cropdisease` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Fertilizer Products
CREATE TABLE IF NOT EXISTS `fertilizers_fertilizerproduct` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(150) NOT NULL,
    `category` VARCHAR(30) NOT NULL DEFAULT 'CHEMICAL_NPK',
    `npk_ratio` VARCHAR(50) NOT NULL DEFAULT 'N/A',
    `target_crops` VARCHAR(255) NOT NULL,
    `standard_dosage` VARCHAR(150) NOT NULL,
    `application_method` VARCHAR(30) NOT NULL DEFAULT 'BROADCAST',
    `safety_precautions` LONGTEXT NOT NULL,
    `toxicity_level` VARCHAR(20) NOT NULL DEFAULT 'GREEN',
    `withholding_period_days` INT UNSIGNED NOT NULL DEFAULT 7,
    `description` LONGTEXT NOT NULL,
    `image_url` VARCHAR(500) NOT NULL DEFAULT '',
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Mandi Prices
CREATE TABLE IF NOT EXISTS `market_mandiprice` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `commodity` VARCHAR(120) NOT NULL,
    `variety` VARCHAR(100) NOT NULL DEFAULT 'Standard',
    `state` VARCHAR(100) NOT NULL,
    `district` VARCHAR(100) NOT NULL,
    `market_center` VARCHAR(150) NOT NULL,
    `min_price` DECIMAL(8,2) NOT NULL,
    `max_price` DECIMAL(8,2) NOT NULL,
    `modal_price` DECIMAL(8,2) NOT NULL,
    `price_date` DATE NOT NULL,
    `trend_change_percent` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX `idx_mandi_commodity` (`commodity`, `state`, `district`, `price_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Government Schemes
CREATE TABLE IF NOT EXISTS `schemes_governmentscheme` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(200) NOT NULL,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `sponsoring_agency` VARCHAR(30) NOT NULL DEFAULT 'CENTRAL',
    `state` VARCHAR(100) NOT NULL DEFAULT 'All India',
    `category` VARCHAR(30) NOT NULL DEFAULT 'DIRECT_BENEFIT',
    `financial_benefit` LONGTEXT NOT NULL,
    `eligibility_summary` LONGTEXT NOT NULL,
    `max_land_holding_acres` DECIMAL(6,2) NULL,
    `eligible_farmer_types` VARCHAR(200) NOT NULL,
    `required_documents` LONGTEXT NOT NULL,
    `application_process` LONGTEXT NOT NULL,
    `official_portal_url` VARCHAR(500) NOT NULL,
    `helpline_number` VARCHAR(100) NOT NULL,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Farm Budgets
CREATE TABLE IF NOT EXISTS `calculator_farmbudget` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `farmer_id` BIGINT NOT NULL,
    `crop_name` VARCHAR(120) NOT NULL,
    `season` VARCHAR(100) NOT NULL,
    `land_acres` DECIMAL(6,2) NOT NULL DEFAULT 1.00,
    `seed_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `land_prep_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `fertilizer_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `pesticide_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `irrigation_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `labor_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `machinery_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `transport_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `other_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `total_cost` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `expected_yield_quintals` DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    `market_price_per_quintal` DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    `subsidies_received` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `gross_revenue` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `net_profit` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    `roi_percentage` DECIMAL(7,2) NOT NULL DEFAULT 0.00,
    `cost_per_acre` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    `notes` LONGTEXT NOT NULL,
    `created_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    `updated_at` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT `fk_budget_farmer` FOREIGN KEY (`farmer_id`) REFERENCES `accounts_user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
