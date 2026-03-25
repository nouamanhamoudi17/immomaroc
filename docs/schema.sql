-- ============================================================
-- ImmoMaroc - MySQL Database Schema
-- Run: php artisan migrate --seed  (preferred)
-- Or use this file as a reference for manual setup
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ── Users ────────────────────────────────────────────────────
CREATE TABLE `users` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL UNIQUE,
  `email_verified_at` timestamp NULL,
  `password` varchar(255) NULL,
  `phone` varchar(20) NULL,
  `avatar` varchar(255) NULL,
  `role` enum('admin','agent','owner','client') DEFAULT 'client',
  `status` enum('active','inactive','pending') DEFAULT 'active',
  `google_id` varchar(255) NULL,
  `city` varchar(100) NULL,
  `bio` text NULL,
  `agency_name` varchar(255) NULL,
  `license_number` varchar(255) NULL,
  `is_verified` tinyint(1) DEFAULT 0,
  `preferred_language` varchar(5) DEFAULT 'fr',
  `remember_token` varchar(100) NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  `deleted_at` timestamp NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Properties ───────────────────────────────────────────────
CREATE TABLE `properties` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `title_ar` varchar(255) NULL,
  `title_fr` varchar(255) NULL,
  `title_en` varchar(255) NULL,
  `description` text NULL,
  `description_ar` text NULL,
  `description_fr` text NULL,
  `description_en` text NULL,
  `listing_type` enum('rent','sale') DEFAULT 'sale',
  `property_type` enum('apartment','villa','house','shop','office','land','warehouse','riad','studio','duplex') DEFAULT 'apartment',
  `status` enum('pending','approved','rejected','sold','rented','inactive') DEFAULT 'pending',
  `price` decimal(12,2) NOT NULL,
  `price_currency` varchar(3) DEFAULT 'MAD',
  `price_negotiable` tinyint(1) DEFAULT 0,
  `area` decimal(10,2) NOT NULL,
  `bedrooms` int DEFAULT 0,
  `bathrooms` int DEFAULT 0,
  `floors` int NULL,
  `floor_number` int NULL,
  `parking_spaces` int DEFAULT 0,
  `year_built` year NULL,
  `address` varchar(255) NOT NULL,
  `city` varchar(100) NOT NULL,
  `district` varchar(100) NULL,
  `zip_code` varchar(10) NULL,
  `latitude` decimal(10,8) NULL,
  `longitude` decimal(11,8) NULL,
  `has_pool` tinyint(1) DEFAULT 0,
  `has_garden` tinyint(1) DEFAULT 0,
  `has_garage` tinyint(1) DEFAULT 0,
  `has_elevator` tinyint(1) DEFAULT 0,
  `has_security` tinyint(1) DEFAULT 0,
  `has_balcony` tinyint(1) DEFAULT 0,
  `has_terrace` tinyint(1) DEFAULT 0,
  `has_air_conditioning` tinyint(1) DEFAULT 0,
  `is_furnished` tinyint(1) DEFAULT 0,
  `video_url` varchar(500) NULL,
  `virtual_tour_url` varchar(500) NULL,
  `views_count` int DEFAULT 0,
  `favorites_count` int DEFAULT 0,
  `is_featured` tinyint(1) DEFAULT 0,
  `approved_at` timestamp NULL,
  `approved_by` bigint UNSIGNED NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  `deleted_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_city_type_status` (`city`, `listing_type`, `status`),
  KEY `idx_property_type_status` (`property_type`, `status`),
  KEY `idx_price_status` (`price`, `status`),
  FULLTEXT KEY `ft_search` (`title`, `description`, `address`, `city`),
  CONSTRAINT `fk_properties_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ── Property Images ──────────────────────────────────────────
CREATE TABLE `property_images` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` bigint UNSIGNED NOT NULL,
  `path` varchar(500) NOT NULL,
  `disk` varchar(50) DEFAULT 'public',
  `is_primary` tinyint(1) DEFAULT 0,
  `sort_order` int DEFAULT 0,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_images_property` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Favorites ────────────────────────────────────────────────
CREATE TABLE `favorites` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` bigint UNSIGNED NOT NULL,
  `property_id` bigint UNSIGNED NOT NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_fav` (`user_id`, `property_id`),
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_property` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Messages ─────────────────────────────────────────────────
CREATE TABLE `messages` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` bigint UNSIGNED NULL,
  `sender_id` bigint UNSIGNED NOT NULL,
  `receiver_id` bigint UNSIGNED NOT NULL,
  `body` text NOT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  KEY `idx_messages_pair` (`sender_id`, `receiver_id`),
  CONSTRAINT `fk_msg_sender` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_msg_receiver` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Visit Requests ───────────────────────────────────────────
CREATE TABLE `visit_requests` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` bigint UNSIGNED NOT NULL,
  `client_id` bigint UNSIGNED NOT NULL,
  `requested_date` datetime NOT NULL,
  `status` enum('pending','approved','rejected','completed') DEFAULT 'pending',
  `notes` text NULL,
  `rejection_reason` text NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_visit_property` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_visit_client` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Rent Requests ────────────────────────────────────────────
CREATE TABLE `rent_requests` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `property_id` bigint UNSIGNED NOT NULL,
  `client_id` bigint UNSIGNED NOT NULL,
  `desired_start_date` date NOT NULL,
  `duration_months` int NULL,
  `status` enum('pending','approved','rejected','active','ended') DEFAULT 'pending',
  `message` text NULL,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_rent_property` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rent_client` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Cities ───────────────────────────────────────────────────
CREATE TABLE `cities` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `name_ar` varchar(100) NULL,
  `name_fr` varchar(100) NULL,
  `name_en` varchar(100) NULL,
  `latitude` decimal(10,8) NULL,
  `longitude` decimal(11,8) NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL,
  `updated_at` timestamp NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── Default cities data ──────────────────────────────────────
INSERT INTO `cities` (`name`, `name_ar`, `name_fr`, `name_en`, `latitude`, `longitude`) VALUES
('Casablanca', 'الدار البيضاء', 'Casablanca', 'Casablanca', 33.57310, -7.58980),
('Rabat',      'الرباط',        'Rabat',      'Rabat',      33.97160, -6.84980),
('Marrakech',  'مراكش',         'Marrakech',  'Marrakech',  31.62950, -7.98110),
('Fès',        'فاس',           'Fès',        'Fez',        34.01810, -5.00780),
('Tanger',     'طنجة',          'Tanger',     'Tangier',    35.76730, -5.79980),
('Agadir',     'أكادير',        'Agadir',     'Agadir',     30.42780, -9.59810),
('Meknès',     'مكناس',         'Meknès',     'Meknes',     33.89350, -5.54730),
('Oujda',      'وجدة',          'Oujda',      'Oujda',      34.68140, -1.90860),
('Tétouan',    'تطوان',         'Tétouan',    'Tetouan',    35.57850, -5.36840),
('Safi',       'آسفي',          'Safi',       'Safi',       32.29940, -9.23720),
('El Jadida',  'الجديدة',       'El Jadida',  'El Jadida',  33.25490, -8.50780),
('Kénitra',    'القنيطرة',      'Kénitra',    'Kenitra',    34.26100, -6.58020);

SET FOREIGN_KEY_CHECKS = 1;
