/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.20-13.0.2-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: anokhagift_db
-- ------------------------------------------------------
-- Server version	13.0.2-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Current Database: `anokhagift_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `anokhagift_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `anokhagift_db`;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) NOT NULL,
  `logs` text DEFAULT NULL,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `applied_steps_count` int(10) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES
('35d6387a-184a-4945-91a1-37a74887fd91','d85dbb9a37fcd49c6fac08581c0e9c27f5583fdab15f438789ec6f0b75ec118e','2026-09-18 12:25:08.121','20260916180000_phase6_checkout_order_payment',NULL,NULL,'2026-09-18 12:25:07.629',1),
('3e2c2cdb-0030-4e67-858e-c9b24aacdca0','4fb41d7cf66f3d4e67e17db53178f7c562aedb47c919e72879364f7f4ac1a5a1','2026-09-18 12:25:07.627','20260916120000_phase5_cart_wishlist_personalization',NULL,NULL,'2026-09-18 12:25:07.290',1),
('8f3c8ab6-d099-4624-b90c-323acc376d91','84e401a326fe1d7679ddcbb06a925b2580bd9aaf596c6e2a926149a0fffbd590','2026-09-18 12:25:07.289','20260916110000_phase4_auth_rbac_admin_management',NULL,NULL,'2026-09-18 12:25:07.140',1),
('bb517b0b-72ad-4a7c-a011-94754f5a203d','7151db7121c1892c2bd706ec55f671433bb49df88c07dbfa28c1703975ff9667','2026-09-18 12:25:07.105','20260916062633_phase2_initial_data_foundation',NULL,NULL,'2026-09-18 12:25:05.534',1),
('eab7dc2b-865d-4d66-90d6-04cb491f4150','c42269654849001d92e06b50b881a256e8a9a07aeef101792e78b097182503c7','2026-09-18 12:25:08.739','20260917120000_phase7_production_fulfilment_shipping_refunds',NULL,NULL,'2026-09-18 12:25:08.122',1),
('fceac76d-de75-4a42-a819-1e499eac210c','f8791339acdf211a68af75219eec35699fad981590e31d036d55af513ad315e2','2026-09-18 12:25:07.138','20260916073216_phase3_storefront_content_foundation',NULL,NULL,'2026-09-18 12:25:07.106',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_addresses`
--

DROP TABLE IF EXISTS `ag_addresses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_addresses` (
  `id` varchar(191) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `type` enum('SHIPPING','BILLING','BOTH') NOT NULL DEFAULT 'SHIPPING',
  `full_name` varchar(150) NOT NULL,
  `mobile` varchar(20) NOT NULL,
  `line_1` varchar(255) NOT NULL,
  `line_2` varchar(255) DEFAULT NULL,
  `landmark` varchar(255) DEFAULT NULL,
  `city` varchar(100) NOT NULL,
  `district` varchar(100) DEFAULT NULL,
  `state` varchar(100) NOT NULL,
  `country` varchar(2) NOT NULL DEFAULT 'IN',
  `pin_code` varchar(12) NOT NULL,
  `gstin` varchar(20) DEFAULT NULL,
  `is_default_billing` tinyint(1) NOT NULL DEFAULT 0,
  `is_default_shipping` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ag_addresses_user_id_idx` (`user_id`),
  CONSTRAINT `ag_addresses_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_addresses`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_addresses` WRITE;
/*!40000 ALTER TABLE `ag_addresses` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_addresses` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_audit_logs`
--

DROP TABLE IF EXISTS `ag_audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_audit_logs` (
  `id` varchar(191) NOT NULL,
  `actor_id` varchar(191) DEFAULT NULL,
  `action` enum('CREATE','UPDATE','DELETE','LOGIN','LOGOUT','STATUS_CHANGE','EXPORT','IMPORT','OTHER') NOT NULL,
  `entity_type` varchar(80) NOT NULL,
  `entity_id` varchar(64) DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `ip_address` varchar(64) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `ag_audit_logs_entity_type_entity_id_idx` (`entity_type`,`entity_id`),
  KEY `ag_audit_logs_actor_id_created_at_idx` (`actor_id`,`created_at`),
  KEY `ag_audit_logs_action_created_at_idx` (`action`,`created_at`),
  CONSTRAINT `ag_audit_logs_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_audit_logs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_audit_logs` WRITE;
/*!40000 ALTER TABLE `ag_audit_logs` DISABLE KEYS */;
INSERT INTO `ag_audit_logs` VALUES
('cmuf1qloa0001umxg6ndcdsmf','cmu6xlrwa009wum8svn9xmduh','LOGIN','User','cmu6xlrwa009wum8svn9xmduh','{\"kind\":\"admin\"}',NULL,NULL,'2026-09-24 04:43:13.594'),
('cmugk90hl0001umhov5k2xcdf','cmu6xlrwa009wum8svn9xmduh','LOGIN','User','cmu6xlrwa009wum8svn9xmduh','{\"kind\":\"admin\"}',NULL,NULL,'2026-09-25 06:09:11.865');
/*!40000 ALTER TABLE `ag_audit_logs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_auth_sessions`
--

DROP TABLE IF EXISTS `ag_auth_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_auth_sessions` (
  `id` varchar(191) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `session_jti` varchar(64) NOT NULL,
  `expires_at` datetime(3) NOT NULL,
  `revoked_at` datetime(3) DEFAULT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `user_agent` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `last_seen_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_auth_sessions_session_jti_key` (`session_jti`),
  KEY `ag_auth_sessions_user_id_revoked_at_idx` (`user_id`,`revoked_at`),
  KEY `ag_auth_sessions_expires_at_idx` (`expires_at`),
  CONSTRAINT `ag_auth_sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_auth_sessions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_auth_sessions` WRITE;
/*!40000 ALTER TABLE `ag_auth_sessions` DISABLE KEYS */;
INSERT INTO `ag_auth_sessions` VALUES
('cmuf1qlog0003umxgvsuobu70','cmu6xlrwa009wum8svn9xmduh','fSCIe0TkmLdWiIbnP_casjJp8V4XPmHb','2026-10-01 04:43:13.598',NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','2026-09-24 04:43:13.600','2026-09-28 08:59:09.030'),
('cmugk90hp0003umho7ibse1qo','cmu6xlrwa009wum8svn9xmduh','mZ0tjZIruJYEaM7GSbej2HSodBETMxhO','2026-10-02 06:09:11.868',NULL,'::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36','2026-09-25 06:09:11.869','2026-09-25 07:25:34.082');
/*!40000 ALTER TABLE `ag_auth_sessions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_auth_tokens`
--

DROP TABLE IF EXISTS `ag_auth_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_auth_tokens` (
  `id` varchar(191) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `purpose` enum('EMAIL_VERIFICATION','PASSWORD_RESET') NOT NULL,
  `token_hash` varchar(128) NOT NULL,
  `expires_at` datetime(3) NOT NULL,
  `used_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_auth_tokens_token_hash_key` (`token_hash`),
  KEY `ag_auth_tokens_user_id_purpose_idx` (`user_id`,`purpose`),
  KEY `ag_auth_tokens_expires_at_idx` (`expires_at`),
  CONSTRAINT `ag_auth_tokens_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_auth_tokens`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_auth_tokens` WRITE;
/*!40000 ALTER TABLE `ag_auth_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_auth_tokens` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_background_job_runs`
--

DROP TABLE IF EXISTS `ag_background_job_runs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_background_job_runs` (
  `id` varchar(191) NOT NULL,
  `job_name` varchar(80) NOT NULL,
  `status` varchar(40) NOT NULL,
  `summary` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`summary`)),
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `finished_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `ag_background_job_runs_job_name_started_at_idx` (`job_name`,`started_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_background_job_runs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_background_job_runs` WRITE;
/*!40000 ALTER TABLE `ag_background_job_runs` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_background_job_runs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_banners`
--

DROP TABLE IF EXISTS `ag_banners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_banners` (
  `id` varchar(191) NOT NULL,
  `title` varchar(180) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `desktop_image_url` varchar(500) DEFAULT NULL,
  `mobile_image_url` varchar(500) DEFAULT NULL,
  `cta_label` varchar(80) DEFAULT NULL,
  `cta_url` varchar(500) DEFAULT NULL,
  `status` enum('DRAFT','PUBLISHED','ARCHIVED','SCHEDULED') NOT NULL DEFAULT 'DRAFT',
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `starts_at` datetime(3) DEFAULT NULL,
  `ends_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ag_banners_status_sort_order_idx` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_banners`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_banners` WRITE;
/*!40000 ALTER TABLE `ag_banners` DISABLE KEYS */;
INSERT INTO `ag_banners` VALUES
('cmu6xlscd00d2um8sjrxykbdx','[DEV] Hero — Thoughtful Gifts','Explore personalized frames, mugs, and more in this development storefront.','/placeholders/hero.svg','/placeholders/hero.svg','Shop categories','/categories','PUBLISHED',1,NULL,NULL,'2026-09-18 12:25:21.085','2026-09-18 12:25:21.085'),
('cmu6xlscf00d3um8skepdy0f8','[DEV] Photo Frame Promo','Sample banner for personalized photo frames.','/placeholders/featured-banner.svg','/placeholders/featured-banner.svg','View frames','/categories/personalized-photo-frames','PUBLISHED',2,NULL,NULL,'2026-09-18 12:25:21.088','2026-09-18 12:25:21.088'),
('cmu6xlsci00d4um8syzmk0nm2','[DEV] Shop by Occasion','Find gifts for birthdays, weddings, and festivals.','/placeholders/occasion-birthday.svg','/placeholders/occasion-birthday.svg','Browse occasions','/occasions','PUBLISHED',3,NULL,NULL,'2026-09-18 12:25:21.090','2026-09-18 12:25:21.090');
/*!40000 ALTER TABLE `ag_banners` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_blog_posts`
--

DROP TABLE IF EXISTS `ag_blog_posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_blog_posts` (
  `id` varchar(191) NOT NULL,
  `author_id` varchar(191) DEFAULT NULL,
  `title` varchar(220) NOT NULL,
  `slug` varchar(240) NOT NULL,
  `excerpt` varchar(500) DEFAULT NULL,
  `content` longtext NOT NULL,
  `featured_image` varchar(500) DEFAULT NULL,
  `status` enum('DRAFT','PUBLISHED','ARCHIVED','SCHEDULED') NOT NULL DEFAULT 'DRAFT',
  `seo_title` varchar(180) DEFAULT NULL,
  `seo_description` varchar(320) DEFAULT NULL,
  `published_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_blog_posts_slug_key` (`slug`),
  KEY `ag_blog_posts_status_published_at_idx` (`status`,`published_at`),
  KEY `ag_blog_posts_author_id_fkey` (`author_id`),
  CONSTRAINT `ag_blog_posts_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_blog_posts`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_blog_posts` WRITE;
/*!40000 ALTER TABLE `ag_blog_posts` DISABLE KEYS */;
INSERT INTO `ag_blog_posts` VALUES
('cmu6xlscy00dcum8s8mfkwdjl',NULL,'[DEV] Gift Ideas with Photo Frames','dev-gift-ideas-photo-frames','Sample blog post about choosing photo frames in development.','Photo frames remain a simple way to share memories. This article is seeded content for layout and SEO testing only.','/placeholders/gallery-1.svg','PUBLISHED','[DEV] Gift Ideas with Photo Frames','Development blog sample about photo frame gifts.','2026-09-18 12:25:21.105','2026-09-18 12:25:21.106','2026-09-18 12:25:21.106'),
('cmu6xlsd100ddum8ssk098vmx',NULL,'[DEV] Personalization Tips for Mugs and Cushions','dev-personalization-tips','How personalization fields appear on sample products.','When products are marked personalizable, customers may upload photos or short text. This post documents expected behaviour in the dev catalogue.','/placeholders/gallery-2.svg','PUBLISHED','[DEV] Personalization Tips','Development blog sample about personalization.','2026-09-18 12:25:21.105','2026-09-18 12:25:21.109','2026-09-18 12:25:21.109'),
('cmu6xlsd300deum8s4gbtr3vl',NULL,'[DEV] Shop Gifts by Occasion','dev-shop-by-occasion','Using occasion filters on the development storefront.','Occasion tags group products for birthdays, weddings, and festivals. Use this seeded content to verify listing pages and navigation.','/placeholders/gallery-3.svg','PUBLISHED','[DEV] Shop by Occasion','Development blog sample about occasion browsing.','2026-09-18 12:25:21.105','2026-09-18 12:25:21.111','2026-09-18 12:25:21.111');
/*!40000 ALTER TABLE `ag_blog_posts` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_cart_items`
--

DROP TABLE IF EXISTS `ag_cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_cart_items` (
  `id` varchar(191) NOT NULL,
  `cart_id` varchar(191) NOT NULL,
  `product_id` varchar(191) NOT NULL,
  `variant_id` varchar(191) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price_snapshot` decimal(12,2) NOT NULL,
  `personalization_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`personalization_data`)),
  `personalization_preview_ref` varchar(500) DEFAULT NULL,
  `customization_fingerprint` varchar(120) NOT NULL,
  `gift_wrapping` tinyint(1) NOT NULL DEFAULT 0,
  `gift_message` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `gift_wrap_charge_snapshot` decimal(12,2) NOT NULL DEFAULT 0.00,
  `line_unavailable` tinyint(1) NOT NULL DEFAULT 0,
  `personalization_charge_snapshot` decimal(12,2) NOT NULL DEFAULT 0.00,
  `personalization_data_hash` varchar(64) DEFAULT NULL,
  `preview_approved_at` datetime(3) DEFAULT NULL,
  `price_calculated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `template_id` varchar(191) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_cart_items_cart_id_variant_id_customization_fingerprint_key` (`cart_id`,`variant_id`,`customization_fingerprint`),
  KEY `ag_cart_items_product_id_idx` (`product_id`),
  KEY `ag_cart_items_variant_id_fkey` (`variant_id`),
  KEY `ag_cart_items_template_id_idx` (`template_id`),
  CONSTRAINT `ag_cart_items_cart_id_fkey` FOREIGN KEY (`cart_id`) REFERENCES `ag_carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_cart_items_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_cart_items_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_cart_items_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_cart_items`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_cart_items` WRITE;
/*!40000 ALTER TABLE `ag_cart_items` DISABLE KEYS */;
INSERT INTO `ag_cart_items` VALUES
('cmuks74iz000bumboxet447ql','cmuks74i90009umbouhja27pj','cmu6xls4w00ayum8s4mqr8yyw','cmu6xls4z00b0um8s2scb8qmk',1,799.00,'{\"message\":\"customized \",\"customerPhotos\":[\"d08b02093e86c8d80defa69be5f04284\",\"c16860c63db865e52a1252b9947fbd42\",\"f86f4644261570801b482ca9bae6c276\",\"89c585941e7ee30985bd074874fe9040\"]}',NULL,'7daef7f8d7ea99dc7f3873ba291392671b73c172cbd32bb09bb8c1dd85d2a84e',0,NULL,'2026-09-28 05:02:45.417','2026-09-28 08:55:41.397',0.00,0,99.00,'740cc994dfeaec53e621ec0a30c58aaa4580ffac09838f0ca4194202aec6f503','2026-09-28 05:02:45.413','2026-09-28 08:55:41.394','cmu6xls4e00apum8sxpp0imtz');
/*!40000 ALTER TABLE `ag_cart_items` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_carts`
--

DROP TABLE IF EXISTS `ag_carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_carts` (
  `id` varchar(191) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `session_token` varchar(120) DEFAULT NULL,
  `status` enum('ACTIVE','CONVERTED','ABANDONED','EXPIRED') NOT NULL DEFAULT 'ACTIVE',
  `currency` varchar(3) NOT NULL DEFAULT 'INR',
  `expires_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `last_activity_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `merged_into_cart_id` varchar(191) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_carts_session_token_key` (`session_token`),
  KEY `ag_carts_user_id_status_idx` (`user_id`,`status`),
  KEY `ag_carts_expires_at_idx` (`expires_at`),
  KEY `ag_carts_last_activity_at_idx` (`last_activity_at`),
  KEY `ag_carts_merged_into_cart_id_fkey` (`merged_into_cart_id`),
  CONSTRAINT `ag_carts_merged_into_cart_id_fkey` FOREIGN KEY (`merged_into_cart_id`) REFERENCES `ag_carts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_carts_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_carts`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_carts` WRITE;
/*!40000 ALTER TABLE `ag_carts` DISABLE KEYS */;
INSERT INTO `ag_carts` VALUES
('cmuks74i90009umbouhja27pj',NULL,'411a09836f4180d8c699c47fc8484b506ba57a7951fe2e0f5a0e65481d1566bc','ACTIVE','INR','2026-10-28 08:59:21.434','2026-09-28 05:02:45.394','2026-09-28 08:59:21.436','2026-09-28 08:59:21.434',NULL),
('cmul0kyi7000dumbojt9pdg5n',NULL,'ebf3d9d729fad59a7b5ae677a1590facc7bae72bd41f41971e14660fecf99dcd','ACTIVE','INR','2026-10-28 08:57:27.745','2026-09-28 08:57:27.727','2026-09-28 08:57:27.748','2026-09-28 08:57:27.745',NULL);
/*!40000 ALTER TABLE `ag_carts` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_categories`
--

DROP TABLE IF EXISTS `ag_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_categories` (
  `id` varchar(191) NOT NULL,
  `parent_id` varchar(191) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('DRAFT','ACTIVE','ARCHIVED','OUT_OF_STOCK') NOT NULL DEFAULT 'DRAFT',
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `seo_title` varchar(180) DEFAULT NULL,
  `seo_description` varchar(320) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_categories_slug_key` (`slug`),
  KEY `ag_categories_parent_id_idx` (`parent_id`),
  KEY `ag_categories_status_sort_order_idx` (`status`,`sort_order`),
  CONSTRAINT `ag_categories_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `ag_categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_categories`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_categories` WRITE;
/*!40000 ALTER TABLE `ag_categories` DISABLE KEYS */;
INSERT INTO `ag_categories` VALUES
('cmu6xls2z00a2um8smq3bhe1k',NULL,'Personalized Photo Frames','personalized-photo-frames','Custom photo frames for memories and milestones.','/placeholders/category-frames.svg','ACTIVE',1,'Personalized Photo Frames | Anokha Gift','Custom photo frames for memories and milestones.','2026-09-18 12:25:20.748','2026-09-18 12:25:20.748',NULL),
('cmu6xls3200a3um8st8w69ua5',NULL,'LED Frames','led-frames','Illuminated frames that highlight your favourite photos.','/placeholders/category-led.svg','ACTIVE',2,'LED Frames | Anokha Gift','Illuminated frames that highlight your favourite photos.','2026-09-18 12:25:20.751','2026-09-18 12:25:20.751',NULL),
('cmu6xls3400a4um8sgpyqxiqh',NULL,'Mugs','mugs','Everyday mugs with optional personalization.','/placeholders/category-mugs.svg','ACTIVE',3,'Mugs | Anokha Gift','Everyday mugs with optional personalization.','2026-09-18 12:25:20.753','2026-09-18 12:25:20.753',NULL),
('cmu6xls3600a5um8sqchvaoxj',NULL,'Cushions','cushions','Soft cushions with photo or text customization.','/placeholders/category-cushions.svg','ACTIVE',4,'Cushions | Anokha Gift','Soft cushions with photo or text customization.','2026-09-18 12:25:20.755','2026-09-18 12:25:20.755',NULL),
('cmu6xls3800a6um8savtb80b3',NULL,'Nameplates','nameplates','Door and desk nameplates for home and office.','/placeholders/category-nameplates.svg','ACTIVE',5,'Nameplates | Anokha Gift','Door and desk nameplates for home and office.','2026-09-18 12:25:20.757','2026-09-18 12:25:20.757',NULL),
('cmu6xls3a00a7um8ssmemj79e',NULL,'Gift Hampers','gift-hampers','Curated hamper-style gift sets for special days.','/placeholders/category-hampers.svg','ACTIVE',6,'Gift Hampers | Anokha Gift','Curated hamper-style gift sets for special days.','2026-09-18 12:25:20.758','2026-09-18 12:25:20.758',NULL);
/*!40000 ALTER TABLE `ag_categories` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_checkout_attempts`
--

DROP TABLE IF EXISTS `ag_checkout_attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_checkout_attempts` (
  `id` varchar(191) NOT NULL,
  `public_id` varchar(40) NOT NULL,
  `idempotency_key` varchar(80) NOT NULL,
  `cart_id` varchar(191) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `guest_token_hash` varchar(128) DEFAULT NULL,
  `status` enum('OPEN','AWAITING_PAYMENT','COMPLETED','FAILED','EXPIRED','CANCELLED') NOT NULL DEFAULT 'OPEN',
  `payment_method` enum('RAZORPAY','UPI','CARD','NETBANKING','WALLET','COD','OTHER') DEFAULT NULL,
  `currency` varchar(3) NOT NULL DEFAULT 'INR',
  `amount` decimal(12,2) NOT NULL,
  `pricing_hash` varchar(64) NOT NULL,
  `cart_snapshot_hash` varchar(64) NOT NULL,
  `contact_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`contact_snapshot`)),
  `shipping_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`shipping_snapshot`)),
  `billing_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`billing_snapshot`)),
  `pricing_breakdown` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`pricing_breakdown`)),
  `coupon_code` varchar(64) DEFAULT NULL,
  `expires_at` datetime(3) NOT NULL,
  `payment_id` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_checkout_attempts_public_id_key` (`public_id`),
  UNIQUE KEY `ag_checkout_attempts_payment_id_key` (`payment_id`),
  UNIQUE KEY `ag_checkout_attempts_user_id_idempotency_key_key` (`user_id`,`idempotency_key`),
  UNIQUE KEY `ag_checkout_attempts_guest_token_hash_idempotency_key_key` (`guest_token_hash`,`idempotency_key`),
  KEY `ag_checkout_attempts_cart_id_status_idx` (`cart_id`,`status`),
  KEY `ag_checkout_attempts_expires_at_idx` (`expires_at`),
  CONSTRAINT `ag_checkout_attempts_cart_id_fkey` FOREIGN KEY (`cart_id`) REFERENCES `ag_carts` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_checkout_attempts_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `ag_payments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_checkout_attempts_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_checkout_attempts`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_checkout_attempts` WRITE;
/*!40000 ALTER TABLE `ag_checkout_attempts` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_checkout_attempts` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_collections`
--

DROP TABLE IF EXISTS `ag_collections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_collections` (
  `id` varchar(191) NOT NULL,
  `name` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('DRAFT','ACTIVE','ARCHIVED','OUT_OF_STOCK') NOT NULL DEFAULT 'DRAFT',
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `seo_title` varchar(180) DEFAULT NULL,
  `seo_description` varchar(320) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_collections_slug_key` (`slug`),
  KEY `ag_collections_status_sort_order_idx` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_collections`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_collections` WRITE;
/*!40000 ALTER TABLE `ag_collections` DISABLE KEYS */;
INSERT INTO `ag_collections` VALUES
('cmu6xls3c00a8um8s22p1bg9j','New Arrivals','new-arrivals','Recently added gifts in the development catalogue.',NULL,'ACTIVE',1,NULL,NULL,'2026-09-18 12:25:20.761','2026-09-18 12:25:20.761',NULL),
('cmu6xls3f00a9um8sy860y3hk','Best Sellers','best-sellers','Popular picks from the sample storefront data.',NULL,'ACTIVE',2,NULL,NULL,'2026-09-18 12:25:20.763','2026-09-18 12:25:20.763',NULL),
('cmu6xls3h00aaum8s9hezxpy0','Wedding Gifts','wedding-gifts','Thoughtful wedding and engagement gift ideas.',NULL,'ACTIVE',3,NULL,NULL,'2026-09-18 12:25:20.765','2026-09-18 12:25:20.765',NULL),
('cmu6xls3j00abum8srt51cjki','Gifts Under ₹999','gifts-under-999','Budget-friendly gifts under nine hundred ninety-nine rupees.',NULL,'ACTIVE',4,NULL,NULL,'2026-09-18 12:25:20.767','2026-09-18 12:25:20.767',NULL),
('cmu6xls3k00acum8stbiga9ns','Anniversary Gifts','anniversary-gifts','Gifts suited for anniversaries and milestones.',NULL,'ACTIVE',5,NULL,NULL,'2026-09-18 12:25:20.769','2026-09-18 12:25:20.769',NULL);
/*!40000 ALTER TABLE `ag_collections` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_contact_submissions`
--

DROP TABLE IF EXISTS `ag_contact_submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_contact_submissions` (
  `id` varchar(191) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `subject` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `status` enum('NEW','IN_PROGRESS','RESOLVED','SPAM') NOT NULL DEFAULT 'NEW',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ag_contact_submissions_status_created_at_idx` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_contact_submissions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_contact_submissions` WRITE;
/*!40000 ALTER TABLE `ag_contact_submissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_contact_submissions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_coupon_reservations`
--

DROP TABLE IF EXISTS `ag_coupon_reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_coupon_reservations` (
  `id` varchar(191) NOT NULL,
  `coupon_id` varchar(191) NOT NULL,
  `checkout_attempt_id` varchar(191) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `guest_fingerprint` varchar(128) DEFAULT NULL,
  `status` enum('RESERVED','FINALIZED','RELEASED','EXPIRED') NOT NULL DEFAULT 'RESERVED',
  `expires_at` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_coupon_reservations_checkout_attempt_id_key` (`checkout_attempt_id`),
  KEY `ag_coupon_reservations_coupon_id_status_idx` (`coupon_id`,`status`),
  KEY `ag_coupon_reservations_expires_at_idx` (`expires_at`),
  KEY `ag_coupon_reservations_user_id_fkey` (`user_id`),
  CONSTRAINT `ag_coupon_reservations_checkout_attempt_id_fkey` FOREIGN KEY (`checkout_attempt_id`) REFERENCES `ag_checkout_attempts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_coupon_reservations_coupon_id_fkey` FOREIGN KEY (`coupon_id`) REFERENCES `ag_coupons` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_coupon_reservations_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_coupon_reservations`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_coupon_reservations` WRITE;
/*!40000 ALTER TABLE `ag_coupon_reservations` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_coupon_reservations` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_coupon_usages`
--

DROP TABLE IF EXISTS `ag_coupon_usages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_coupon_usages` (
  `id` varchar(191) NOT NULL,
  `coupon_id` varchar(191) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `order_id` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_coupon_usages_coupon_id_order_id_key` (`coupon_id`,`order_id`),
  KEY `ag_coupon_usages_user_id_idx` (`user_id`),
  KEY `ag_coupon_usages_order_id_fkey` (`order_id`),
  CONSTRAINT `ag_coupon_usages_coupon_id_fkey` FOREIGN KEY (`coupon_id`) REFERENCES `ag_coupons` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_coupon_usages_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_coupon_usages_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_coupon_usages`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_coupon_usages` WRITE;
/*!40000 ALTER TABLE `ag_coupon_usages` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_coupon_usages` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_coupons`
--

DROP TABLE IF EXISTS `ag_coupons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_coupons` (
  `id` varchar(191) NOT NULL,
  `code` varchar(64) NOT NULL,
  `status` enum('DRAFT','ACTIVE','EXPIRED','DISABLED') NOT NULL DEFAULT 'DRAFT',
  `discount_type` enum('PERCENTAGE','FIXED_AMOUNT','FREE_SHIPPING') NOT NULL,
  `discount_value` decimal(12,2) NOT NULL,
  `minimum_order_amount` decimal(12,2) DEFAULT NULL,
  `maximum_discount_amount` decimal(12,2) DEFAULT NULL,
  `usage_limit` int(11) DEFAULT NULL,
  `per_user_usage_limit` int(11) DEFAULT NULL,
  `starts_at` datetime(3) DEFAULT NULL,
  `ends_at` datetime(3) DEFAULT NULL,
  `applicable_rules` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`applicable_rules`)),
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_coupons_code_key` (`code`),
  KEY `ag_coupons_status_starts_at_ends_at_idx` (`status`,`starts_at`,`ends_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_coupons`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_coupons` WRITE;
/*!40000 ALTER TABLE `ag_coupons` DISABLE KEYS */;
INSERT INTO `ag_coupons` VALUES
('cmu6xlse700dyum8s4cqopgix','[DEV]-FIXED100','ACTIVE','FIXED_AMOUNT',100.00,500.00,NULL,NULL,NULL,'2026-09-11 12:25:21.151','2027-09-18 12:25:21.151',NULL,'2026-09-18 12:25:21.152','2026-09-18 12:25:21.152'),
('cmu6xlsea00dzum8sk3mf9vcw','[DEV]-PCT10','ACTIVE','PERCENTAGE',10.00,300.00,200.00,NULL,NULL,'2026-09-11 12:25:21.151','2027-09-18 12:25:21.151',NULL,'2026-09-18 12:25:21.154','2026-09-18 12:25:21.154'),
('cmu6xlsec00e0um8socvgjqjz','[DEV]-EXPIRED','ACTIVE','FIXED_AMOUNT',50.00,NULL,NULL,NULL,NULL,'2026-09-11 12:25:21.151','2026-09-17 12:25:21.151',NULL,'2026-09-18 12:25:21.157','2026-09-18 12:25:21.157'),
('cmu6xlsef00e1um8sssinxcod','[DEV]-ONCE','ACTIVE','FIXED_AMOUNT',25.00,NULL,NULL,1,1,'2026-09-11 12:25:21.151','2027-09-18 12:25:21.151',NULL,'2026-09-18 12:25:21.159','2026-09-18 12:25:21.159');
/*!40000 ALTER TABLE `ag_coupons` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_inventory_adjustments`
--

DROP TABLE IF EXISTS `ag_inventory_adjustments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_inventory_adjustments` (
  `id` varchar(191) NOT NULL,
  `variant_id` varchar(191) NOT NULL,
  `previous_quantity` int(11) NOT NULL,
  `adjustment_quantity` int(11) NOT NULL,
  `new_quantity` int(11) NOT NULL,
  `reason` varchar(255) NOT NULL,
  `note` varchar(500) DEFAULT NULL,
  `actor_id` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `ag_inventory_adjustments_variant_id_created_at_idx` (`variant_id`,`created_at`),
  KEY `ag_inventory_adjustments_actor_id_created_at_idx` (`actor_id`,`created_at`),
  CONSTRAINT `ag_inventory_adjustments_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_inventory_adjustments_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_inventory_adjustments`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_inventory_adjustments` WRITE;
/*!40000 ALTER TABLE `ag_inventory_adjustments` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_inventory_adjustments` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_inventory_reservations`
--

DROP TABLE IF EXISTS `ag_inventory_reservations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_inventory_reservations` (
  `id` varchar(191) NOT NULL,
  `checkout_attempt_id` varchar(191) NOT NULL,
  `variant_id` varchar(191) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `quantity` int(11) NOT NULL,
  `status` enum('RESERVED','FINALIZED','RELEASED','EXPIRED') NOT NULL DEFAULT 'RESERVED',
  `expires_at` datetime(3) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_inventory_reservations_checkout_attempt_id_variant_id_key` (`checkout_attempt_id`,`variant_id`),
  KEY `ag_inventory_reservations_variant_id_status_idx` (`variant_id`,`status`),
  KEY `ag_inventory_reservations_expires_at_idx` (`expires_at`),
  KEY `ag_inventory_reservations_user_id_fkey` (`user_id`),
  CONSTRAINT `ag_inventory_reservations_checkout_attempt_id_fkey` FOREIGN KEY (`checkout_attempt_id`) REFERENCES `ag_checkout_attempts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_inventory_reservations_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_inventory_reservations_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_inventory_reservations`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_inventory_reservations` WRITE;
/*!40000 ALTER TABLE `ag_inventory_reservations` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_inventory_reservations` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_invoice_sequences`
--

DROP TABLE IF EXISTS `ag_invoice_sequences`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_invoice_sequences` (
  `id` varchar(191) NOT NULL,
  `series` varchar(20) NOT NULL,
  `next_value` int(11) NOT NULL DEFAULT 1,
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_invoice_sequences_series_key` (`series`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_invoice_sequences`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_invoice_sequences` WRITE;
/*!40000 ALTER TABLE `ag_invoice_sequences` DISABLE KEYS */;
INSERT INTO `ag_invoice_sequences` VALUES
('cmu6xlrpv009vum8sgaory1zt','AG',1,'2026-09-18 12:25:20.276');
/*!40000 ALTER TABLE `ag_invoice_sequences` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_newsletter_subscribers`
--

DROP TABLE IF EXISTS `ag_newsletter_subscribers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_newsletter_subscribers` (
  `id` varchar(191) NOT NULL,
  `email` varchar(255) NOT NULL,
  `status` enum('ACTIVE','UNSUBSCRIBED','BOUNCED') NOT NULL DEFAULT 'ACTIVE',
  `consented_at` datetime(3) DEFAULT NULL,
  `unsubscribed_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_newsletter_subscribers_email_key` (`email`),
  KEY `ag_newsletter_subscribers_status_idx` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_newsletter_subscribers`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_newsletter_subscribers` WRITE;
/*!40000 ALTER TABLE `ag_newsletter_subscribers` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_newsletter_subscribers` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_notification_outbox`
--

DROP TABLE IF EXISTS `ag_notification_outbox`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_notification_outbox` (
  `id` varchar(191) NOT NULL,
  `public_id` varchar(40) NOT NULL,
  `dedupe_key` varchar(160) NOT NULL,
  `order_id` varchar(191) DEFAULT NULL,
  `template_id` varchar(191) DEFAULT NULL,
  `template_code` varchar(80) NOT NULL,
  `channel` enum('EMAIL','SMS','WHATSAPP','IN_APP','LOG') NOT NULL DEFAULT 'EMAIL',
  `recipient_masked` varchar(120) NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`payload`)),
  `status` enum('PENDING','PROCESSING','SENT','FAILED','DEAD_LETTER','CANCELLED') NOT NULL DEFAULT 'PENDING',
  `attempt_count` int(11) NOT NULL DEFAULT 0,
  `last_error` varchar(500) DEFAULT NULL,
  `sent_at` datetime(3) DEFAULT NULL,
  `next_attempt_at` datetime(3) DEFAULT NULL,
  `retried_by_id` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_notification_outbox_public_id_key` (`public_id`),
  UNIQUE KEY `ag_notification_outbox_dedupe_key_key` (`dedupe_key`),
  KEY `ag_notification_outbox_status_next_attempt_at_idx` (`status`,`next_attempt_at`),
  KEY `ag_notification_outbox_order_id_idx` (`order_id`),
  KEY `ag_notification_outbox_template_id_fkey` (`template_id`),
  KEY `ag_notification_outbox_retried_by_id_fkey` (`retried_by_id`),
  CONSTRAINT `ag_notification_outbox_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_notification_outbox_retried_by_id_fkey` FOREIGN KEY (`retried_by_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_notification_outbox_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_notification_templates` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_notification_outbox`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_notification_outbox` WRITE;
/*!40000 ALTER TABLE `ag_notification_outbox` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_notification_outbox` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_notification_templates`
--

DROP TABLE IF EXISTS `ag_notification_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_notification_templates` (
  `id` varchar(191) NOT NULL,
  `code` varchar(80) NOT NULL,
  `version` int(11) NOT NULL DEFAULT 1,
  `channel` enum('EMAIL','SMS','WHATSAPP','IN_APP','LOG') NOT NULL DEFAULT 'EMAIL',
  `subject` varchar(200) DEFAULT NULL,
  `body_text` text NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_notification_templates_code_key` (`code`),
  KEY `ag_notification_templates_channel_is_active_idx` (`channel`,`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_notification_templates`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_notification_templates` WRITE;
/*!40000 ALTER TABLE `ag_notification_templates` DISABLE KEYS */;
INSERT INTO `ag_notification_templates` VALUES
('cmu6xlrp3009ium8s5oa8uq00','order_confirmation',1,'EMAIL','Order {{orderNumber}} confirmed','Thank you! Your order {{orderNumber}} is confirmed.',1,'2026-09-18 12:25:20.247','2026-09-18 12:25:20.247'),
('cmu6xlrp5009jum8syfdijqmg','payment_confirmation',1,'EMAIL','Payment received for {{orderNumber}}','We received payment for order {{orderNumber}}.',1,'2026-09-18 12:25:20.250','2026-09-18 12:25:20.250'),
('cmu6xlrp7009kum8skpjq1icj','payment_pending',1,'EMAIL','Payment pending for {{orderNumber}}','Payment for order {{orderNumber}} is still pending.',1,'2026-09-18 12:25:20.252','2026-09-18 12:25:20.252'),
('cmu6xlrpa009lum8sby6cl3kh','cod_confirmation',1,'EMAIL','COD order {{orderNumber}} placed','Your Cash on Delivery order {{orderNumber}} is confirmed. Pay on delivery.',1,'2026-09-18 12:25:20.255','2026-09-18 12:25:20.255'),
('cmu6xlrpc009mum8svp1vf0vn','production_started',1,'EMAIL','Production started — {{orderNumber}}','We started production for order {{orderNumber}}.',1,'2026-09-18 12:25:20.257','2026-09-18 12:25:20.257'),
('cmu6xlrpg009num8s1sbg7s2x','production_completed',1,'EMAIL','Production complete — {{orderNumber}}','Production is complete for order {{orderNumber}}.',1,'2026-09-18 12:25:20.260','2026-09-18 12:25:20.260'),
('cmu6xlrph009oum8sxcix3f3k','order_packed',1,'EMAIL','Order packed — {{orderNumber}}','Your order {{orderNumber}} has been packed.',1,'2026-09-18 12:25:20.262','2026-09-18 12:25:20.262'),
('cmu6xlrpj009pum8s4st6lh6u','shipment_dispatch',1,'EMAIL','Shipped — {{orderNumber}}','Order {{orderNumber}} has been dispatched.',1,'2026-09-18 12:25:20.264','2026-09-18 12:25:20.264'),
('cmu6xlrpl009qum8s5xj2bpez','out_for_delivery',1,'EMAIL','Out for delivery — {{orderNumber}}','Order {{orderNumber}} is out for delivery.',1,'2026-09-18 12:25:20.266','2026-09-18 12:25:20.266'),
('cmu6xlrpn009rum8sosn2x9gs','delivered',1,'EMAIL','Delivered — {{orderNumber}}','Order {{orderNumber}} was delivered.',1,'2026-09-18 12:25:20.268','2026-09-18 12:25:20.268'),
('cmu6xlrpp009sum8snwmh876c','cancellation_update',1,'EMAIL','Cancellation update — {{orderNumber}}','There is an update on cancellation for order {{orderNumber}}.',1,'2026-09-18 12:25:20.270','2026-09-18 12:25:20.270'),
('cmu6xlrpr009tum8sztttf7br','refund_update',1,'EMAIL','Refund update — {{orderNumber}}','Refund status updated for order {{orderNumber}}.',1,'2026-09-18 12:25:20.271','2026-09-18 12:25:20.271'),
('cmu6xlrpt009uum8swxtj7afw','invoice_available',1,'EMAIL','Invoice ready — {{orderNumber}}','Your tax invoice for order {{orderNumber}} is available.',1,'2026-09-18 12:25:20.273','2026-09-18 12:25:20.273');
/*!40000 ALTER TABLE `ag_notification_templates` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_occasions`
--

DROP TABLE IF EXISTS `ag_occasions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_occasions` (
  `id` varchar(191) NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(160) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('DRAFT','ACTIVE','ARCHIVED','OUT_OF_STOCK') NOT NULL DEFAULT 'ACTIVE',
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `description` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_occasions_slug_key` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_occasions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_occasions` WRITE;
/*!40000 ALTER TABLE `ag_occasions` DISABLE KEYS */;
INSERT INTO `ag_occasions` VALUES
('cmu6xls3m00adum8su5h47uc6','Birthday','birthday','/placeholders/occasion-birthday.svg','ACTIVE',1,'2026-09-18 12:25:20.771','2026-09-18 12:25:20.771','Celebrate birthdays with personalized keepsakes.'),
('cmu6xls3o00aeum8s6vwkw7ok','Anniversary','anniversary','/placeholders/occasion-anniversary.svg','ACTIVE',2,'2026-09-18 12:25:20.773','2026-09-18 12:25:20.773','Mark anniversaries with memorable gifts.'),
('cmu6xls3q00afum8s8lx9mfj4','Wedding','wedding','/placeholders/occasion-wedding.svg','ACTIVE',3,'2026-09-18 12:25:20.775','2026-09-18 12:25:20.775','Wedding and engagement gift inspiration.'),
('cmu6xls3t00agum8su1t1zbg2','Baby','baby','/placeholders/occasion-baby.svg','ACTIVE',4,'2026-09-18 12:25:20.777','2026-09-18 12:25:20.777','Welcome new arrivals with gentle, thoughtful gifts.'),
('cmu6xls3v00ahum8sv678g8w5','Housewarming','housewarming','/placeholders/occasion-housewarming.svg','ACTIVE',5,'2026-09-18 12:25:20.779','2026-09-18 12:25:20.779','Gifts for new homes and fresh beginnings.'),
('cmu6xls3x00aium8sbt6a5obd','Festivals','festivals','/placeholders/occasion-festivals.svg','ACTIVE',6,'2026-09-18 12:25:20.781','2026-09-18 12:25:20.781','Seasonal and festival gifting ideas.');
/*!40000 ALTER TABLE `ag_occasions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_order_cancellations`
--

DROP TABLE IF EXISTS `ag_order_cancellations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_order_cancellations` (
  `id` varchar(191) NOT NULL,
  `public_id` varchar(40) NOT NULL,
  `order_id` varchar(191) NOT NULL,
  `status` enum('REQUESTED','APPROVED','REJECTED','IN_PROGRESS','COMPLETED','FAILED','MANUAL_REVIEW') NOT NULL DEFAULT 'REQUESTED',
  `reason` varchar(500) NOT NULL,
  `requested_by_id` varchar(191) DEFAULT NULL,
  `reviewed_by_id` varchar(191) DEFAULT NULL,
  `review_notes` varchar(500) DEFAULT NULL,
  `saga_progress` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`saga_progress`)),
  `idempotency_key` varchar(80) NOT NULL,
  `completed_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_order_cancellations_public_id_key` (`public_id`),
  UNIQUE KEY `ag_order_cancellations_idempotency_key_key` (`idempotency_key`),
  KEY `ag_order_cancellations_order_id_status_idx` (`order_id`,`status`),
  KEY `ag_order_cancellations_requested_by_id_fkey` (`requested_by_id`),
  KEY `ag_order_cancellations_reviewed_by_id_fkey` (`reviewed_by_id`),
  CONSTRAINT `ag_order_cancellations_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_order_cancellations_requested_by_id_fkey` FOREIGN KEY (`requested_by_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_order_cancellations_reviewed_by_id_fkey` FOREIGN KEY (`reviewed_by_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_order_cancellations`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_order_cancellations` WRITE;
/*!40000 ALTER TABLE `ag_order_cancellations` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_order_cancellations` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_order_items`
--

DROP TABLE IF EXISTS `ag_order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_order_items` (
  `id` varchar(191) NOT NULL,
  `order_id` varchar(191) NOT NULL,
  `product_id_snapshot` varchar(36) DEFAULT NULL,
  `variant_id_snapshot` varchar(36) DEFAULT NULL,
  `product_name` varchar(200) NOT NULL,
  `sku` varchar(64) NOT NULL,
  `variant_name` varchar(180) DEFAULT NULL,
  `product_image` varchar(500) DEFAULT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `discount_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `tax_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `line_total` decimal(12,2) NOT NULL,
  `personalization_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`personalization_data`)),
  `personalization_template_version` int(11) DEFAULT NULL,
  `approved_preview_ref` varchar(500) DEFAULT NULL,
  `production_notes` text DEFAULT NULL,
  `production_status` enum('NOT_REQUIRED','PENDING','DESIGN_REVIEW','ARTWORK_READY','APPROVED','PRINTING','FRAMING','IN_PRODUCTION','QUALITY_CHECK','REWORK_REQUIRED','READY_TO_PACK','PACKED','COMPLETED','ON_HOLD','REJECTED','CANCELLED') NOT NULL DEFAULT 'NOT_REQUIRED',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `cgst_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `gift_message` varchar(500) DEFAULT NULL,
  `gift_wrap_charge` decimal(12,2) NOT NULL DEFAULT 0.00,
  `gift_wrapping` tinyint(1) NOT NULL DEFAULT 0,
  `hsn_code_snapshot` varchar(20) DEFAULT NULL,
  `igst_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `personalization_charge` decimal(12,2) NOT NULL DEFAULT 0.00,
  `personalization_data_hash` varchar(64) DEFAULT NULL,
  `personalization_template_code` varchar(80) DEFAULT NULL,
  `personalization_template_id` varchar(64) DEFAULT NULL,
  `preview_approved_at` datetime(3) DEFAULT NULL,
  `product_code_snapshot` varchar(40) DEFAULT NULL,
  `product_slug_snapshot` varchar(220) DEFAULT NULL,
  `sgst_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `tax_rate_percentage` decimal(5,2) NOT NULL DEFAULT 0.00,
  `taxable_value` decimal(12,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (`id`),
  KEY `ag_order_items_order_id_idx` (`order_id`),
  KEY `ag_order_items_sku_idx` (`sku`),
  CONSTRAINT `ag_order_items_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_order_items`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_order_items` WRITE;
/*!40000 ALTER TABLE `ag_order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_order_items` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_order_status_history`
--

DROP TABLE IF EXISTS `ag_order_status_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_order_status_history` (
  `id` varchar(191) NOT NULL,
  `order_id` varchar(191) NOT NULL,
  `previous_status` enum('DRAFT','PENDING_PAYMENT','PAYMENT_FAILED','PAID','CONFIRMED','IN_PRODUCTION','QUALITY_CHECK','PACKED','SHIPPED','DELIVERED','CANCELLED','RETURN_REQUESTED','RETURNED','REFUNDED') DEFAULT NULL,
  `new_status` enum('DRAFT','PENDING_PAYMENT','PAYMENT_FAILED','PAID','CONFIRMED','IN_PRODUCTION','QUALITY_CHECK','PACKED','SHIPPED','DELIVERED','CANCELLED','RETURN_REQUESTED','RETURNED','REFUNDED') NOT NULL,
  `changed_by_user_id` varchar(191) DEFAULT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `is_customer_visible` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  KEY `ag_order_status_history_order_id_created_at_idx` (`order_id`,`created_at`),
  KEY `ag_order_status_history_changed_by_user_id_fkey` (`changed_by_user_id`),
  CONSTRAINT `ag_order_status_history_changed_by_user_id_fkey` FOREIGN KEY (`changed_by_user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_order_status_history_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_order_status_history`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_order_status_history` WRITE;
/*!40000 ALTER TABLE `ag_order_status_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_order_status_history` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_orders`
--

DROP TABLE IF EXISTS `ag_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_orders` (
  `id` varchar(191) NOT NULL,
  `order_number` varchar(40) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `customer_email_snapshot` varchar(255) DEFAULT NULL,
  `customer_mobile_snapshot` varchar(20) DEFAULT NULL,
  `status` enum('DRAFT','PENDING_PAYMENT','PAYMENT_FAILED','PAID','CONFIRMED','IN_PRODUCTION','QUALITY_CHECK','PACKED','SHIPPED','DELIVERED','CANCELLED','RETURN_REQUESTED','RETURNED','REFUNDED') NOT NULL DEFAULT 'DRAFT',
  `production_status` enum('NOT_REQUIRED','PENDING','DESIGN_REVIEW','ARTWORK_READY','APPROVED','PRINTING','FRAMING','IN_PRODUCTION','QUALITY_CHECK','REWORK_REQUIRED','READY_TO_PACK','PACKED','COMPLETED','ON_HOLD','REJECTED','CANCELLED') NOT NULL DEFAULT 'NOT_REQUIRED',
  `currency` varchar(3) NOT NULL DEFAULT 'INR',
  `subtotal` decimal(12,2) NOT NULL,
  `discount_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `shipping_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `tax_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `grand_total` decimal(12,2) NOT NULL,
  `coupon_code_snapshot` varchar(64) DEFAULT NULL,
  `customer_note` text DEFAULT NULL,
  `gift_message` text DEFAULT NULL,
  `billing_address_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`billing_address_snapshot`)),
  `shipping_address_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`shipping_address_snapshot`)),
  `placed_at` datetime(3) DEFAULT NULL,
  `cancelled_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `cart_id` varchar(191) DEFAULT NULL,
  `checkout_attempt_id` varchar(191) DEFAULT NULL,
  `customer_name_snapshot` varchar(200) DEFAULT NULL,
  `guest_access_token_hash` varchar(128) DEFAULT NULL,
  `payment_method_snapshot` enum('RAZORPAY','UPI','CARD','NETBANKING','WALLET','COD','OTHER') DEFAULT NULL,
  `pricing_hash` varchar(64) DEFAULT NULL,
  `shipping_rule_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`shipping_rule_snapshot`)),
  `tax_breakdown` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`tax_breakdown`)),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_orders_order_number_key` (`order_number`),
  UNIQUE KEY `ag_orders_checkout_attempt_id_key` (`checkout_attempt_id`),
  KEY `ag_orders_user_id_idx` (`user_id`),
  KEY `ag_orders_status_idx` (`status`),
  KEY `ag_orders_production_status_idx` (`production_status`),
  KEY `ag_orders_placed_at_idx` (`placed_at`),
  KEY `ag_orders_guest_access_token_hash_idx` (`guest_access_token_hash`),
  KEY `ag_orders_cart_id_fkey` (`cart_id`),
  CONSTRAINT `ag_orders_cart_id_fkey` FOREIGN KEY (`cart_id`) REFERENCES `ag_carts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_orders_checkout_attempt_id_fkey` FOREIGN KEY (`checkout_attempt_id`) REFERENCES `ag_checkout_attempts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_orders_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_orders`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_orders` WRITE;
/*!40000 ALTER TABLE `ag_orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_orders` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_pages`
--

DROP TABLE IF EXISTS `ag_pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_pages` (
  `id` varchar(191) NOT NULL,
  `title` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `content` longtext NOT NULL,
  `status` enum('DRAFT','PUBLISHED','ARCHIVED','SCHEDULED') NOT NULL DEFAULT 'DRAFT',
  `seo_title` varchar(180) DEFAULT NULL,
  `seo_description` varchar(320) DEFAULT NULL,
  `published_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_pages_slug_key` (`slug`),
  KEY `ag_pages_status_idx` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_pages`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_pages` WRITE;
/*!40000 ALTER TABLE `ag_pages` DISABLE KEYS */;
INSERT INTO `ag_pages` VALUES
('cmu6xlsck00d5um8su4awrzma','About Us','about','Anokha Gift is a development storefront used to preview catalogue and content features. This page describes the project purpose only and does not represent a live commercial offer.','PUBLISHED','About | Anokha Gift','About the Anokha Gift development storefront.','2026-09-18 12:25:21.091','2026-09-18 12:25:21.092','2026-09-18 12:25:21.092'),
('cmu6xlscn00d6um8sjqd8dnef','Contact','contact','For development enquiries, use the contact form on this site when enabled. This sample page does not list a verified business address or phone number.','PUBLISHED','Contact | Anokha Gift','Contact information placeholder for development.','2026-09-18 12:25:21.091','2026-09-18 12:25:21.095','2026-09-18 12:25:21.095'),
('cmu6xlsco00d7um8sk4p71cc5','FAQ','faq','Q: Is this a live store?\nA: No. Data is seeded for local development.\n\nQ: Can I place a real order?\nA: Only when checkout is configured in your environment.','PUBLISHED','FAQ | Anokha Gift','Frequently asked questions for the dev storefront.','2026-09-18 12:25:21.091','2026-09-18 12:25:21.097','2026-09-18 12:25:21.097'),
('cmu6xlscq00d8um8s85a2dw8u','Shipping Policy','shipping-policy','<p class=\"cms-meta\">Effective 19 September 2026</p>\r\n<section>\r\n<h2>1. Where we deliver</h2>\r\n<p>AnokhaGift currently ships to serviceable PIN codes in India through third-party courier partners. Serviceability is checked using the delivery PIN code and may change. This policy applies from 19 September 2026.</p>\r\n</section>\r\n<section>\r\n<h2>2. Processing and production time</h2>\r\n<p>Ready-to-ship products are usually processed within 1–3 business days. Personalised, printed, engraved or made-to-order products usually require 2–7 business days after payment and after any required design or file approval. Complex, bulk or festive-season orders may take longer; the applicable estimate will be shown or communicated.</p>\r\n<p>Business days exclude Sundays and public holidays. Orders containing multiple products may ship separately.</p>\r\n</section>\r\n<section>\r\n<h2>3. Transit and delivery estimates</h2>\r\n<p>After dispatch, standard delivery generally takes 3–8 business days, depending on destination and courier service. Remote locations may take longer. Express options, if available, will be shown at checkout.</p>\r\n<p>All dates are estimates, not guarantees. Production approval delays, weather, festivals, transport disruption, courier capacity, force majeure, incorrect addresses or customer unavailability may affect delivery.</p>\r\n</section>\r\n<section>\r\n<h2>4. Shipping charges</h2>\r\n<p>Shipping charges, free-shipping eligibility, COD fees and any remote-area surcharge will be displayed at checkout before payment. Promotions may have separate conditions. Charges may differ for bulky, fragile, bulk or multi-address orders.</p>\r\n</section>\r\n<section>\r\n<h2>5. Tracking</h2>\r\n<p>When tracking is available, we will send the courier name and tracking or AWB number by email, SMS, WhatsApp or in your account. Tracking may take up to 24–48 hours after dispatch to update.</p>\r\n</section>\r\n<section>\r\n<h2>6. Address changes and failed delivery</h2>\r\n<p>Provide a complete address, landmark, PIN code and reachable phone number. Request corrections before dispatch; an address cannot always be changed after shipping.</p>\r\n<p>If delivery fails because of an incorrect address, refusal, recipient unavailability or repeated unsuccessful attempts, the package may be returned to us. Redelivery is subject to product condition, courier availability and payment of additional charges. Personalised items returned to origin are not automatically refundable.</p>\r\n</section>\r\n<section>\r\n<h2>7. Delayed, lost or marked-delivered packages</h2>\r\n<p>If tracking has not moved for 5 business days beyond the expected delivery date, or an order is marked delivered but not received, contact us promptly. We will raise an investigation with the courier. Please also check with household members, reception, neighbours and building security. Courier investigations may take several business days.</p>\r\n<p>For a package confirmed lost in transit, we will offer a replacement or refund for the affected item, subject to verification and applicable law.</p>\r\n</section>\r\n<section>\r\n<h2>8. Damage and tampering</h2>\r\n<p>Do not accept a visibly tampered or open package where refusal is possible. For damage, shortage or an incorrect item, notify us within 48 hours of delivery and provide the order number, packaging photographs, product photographs and a clear unboxing video where reasonably available. Keep the packaging until the claim is resolved. Genuine claims are handled under our Return, Replacement and Refund Policy.</p>\r\n</section>\r\n<section>\r\n<h2>9. Contact</h2>\r\n<p class=\"cms-contact\">Email: anokhagifts1@gmail.com\r\nPhone: +918750416130\r\nSupport hours: Monday to Saturday, 10:00 AM to 7:00 PM IST</p>\r\n</section>','PUBLISHED','Shipping Policy | AnokhaGift','Shipping Policy for AnokhaGift.','2026-09-28 06:16:57.690','2026-09-18 12:25:21.099','2026-09-28 06:16:57.733'),
('cmu6xlscs00d9um8sslqzmhe0','Return Policy','replacement-policy','<p class=\"cms-meta\">Effective 19 September 2026</p>\r\n<section>\r\n<h2>1. Policy overview</h2>\r\n<p>We want your order to arrive as approved and in good condition. This policy applies from 19 September 2026. Because many AnokhaGift products are personalised or made to order, eligibility depends on the reason for the request and the product type.</p>\r\n</section>\r\n<section>\r\n<h2>2. Eligible problems</h2>\r\n<p>Contact us if the item arrives damaged, has a manufacturing defect, is materially different from the confirmed specification, is the wrong product, has a missing paid component, or is lost in transit after courier verification.</p>\r\n<p>Report visible delivery damage, shortage or a wrong item within 48 hours of delivery. Report a manufacturing defect not reasonably visible on delivery within 7 calendar days. These reporting windows help us verify courier and production records and do not remove any non-waivable statutory rights.</p>\r\n</section>\r\n<section>\r\n<h2>3. Non-returnable situations</h2>\r\n<p>Personalised, customised, printed, engraved, made-to-order, perishable, hygiene-sensitive or digital items are not returnable for change of mind, dislike of a correctly produced design, or customer-input errors.</p>\r\n<p>We cannot accept claims based only on reasonable colour differences between screens and printed material, minor handmade variations, or image softness caused by a low-resolution file where a warning was shown or the supplied file was used as instructed.</p>\r\n<p>Items that have been used, altered, damaged after delivery, returned without authorisation, or missing original components and packaging may be ineligible. Gift cards and final-sale items are non-returnable except where required by law.</p>\r\n</section>\r\n<section>\r\n<h2>4. How to raise a request</h2>\r\n<p>Email info@anokhagift.com with the order number, registered contact details, a description of the issue, clear photos of the outer package, shipping label and complete product, and an unboxing video where reasonably available. Do not discard packaging or return anything until we provide instructions.</p>\r\n<p>We may request additional images or a short video, compare the approved design and production record, and arrange reverse pickup where available. If pickup is unavailable, we may ask you to ship the item using an agreed method and will explain any eligible reimbursement.</p>\r\n</section>\r\n<section>\r\n<h2>5. Resolution options</h2>\r\n<p>After verification, we may repair the item, reproduce or replace it, supply the missing component, issue store credit with your agreement, or provide a full or proportionate refund. We generally prioritise replacement for a verified production or transit issue, but you may be entitled to another remedy under applicable consumer law.</p>\r\n<p>A replacement is normally produced to the original approved specification. A change to design, size, product or address may involve additional cost.</p>\r\n</section>\r\n<section>\r\n<h2>6. Refund timing</h2>\r\n<p>Once approved, refunds are initiated to the original payment method, normally within 5–7 business days. Banks and payment providers may require additional time to credit the amount. Shipping or COD fees are refunded when the entire order failed due to our error or verified transit loss; otherwise they may be non-refundable where law permits.</p>\r\n</section>\r\n<section>\r\n<h2>7. Cancellation</h2>\r\n<p>Request cancellation as soon as possible. Ready-to-ship products may be cancelled before dispatch. Personalised or made-to-order items may be cancelled or changed only before production begins. Once design, printing, engraving, cutting or assembly starts, cancellation may be refused or a documented production cost may be deducted where legally permitted and disclosed.</p>\r\n<p>If we cancel because an item is unavailable or cannot be produced, we will initiate a refund for the unfulfilled amount.</p>\r\n</section>\r\n<section>\r\n<h2>8. Return shipping and abuse</h2>\r\n<p>For an approved claim caused by our error or verified damage, we will bear reasonable return shipping or arrange pickup. For any discretionary return we agree to accept, shipping costs and condition requirements will be communicated in advance.</p>\r\n<p>We may reject fraudulent, altered or repetitive claims after review, without limiting genuine consumer rights.</p>\r\n</section>\r\n<section>\r\n<h2>9. Contact</h2>\r\n<p class=\"cms-contact\">Email: anokhagifts1@gmail.com\r\nPhone: +918750416130\r\nReturn address: provided only after approval; do not send packages to the registered address without instructions.\r\nSupport hours: Monday to Saturday, 10:00 AM to 7:00 PM IST</p>\r\n</section>','PUBLISHED','Return Replacement and Refund Policy | AnokhaGift','Return, Replacement and Refund Policy for AnokhaGift.','2026-09-28 06:16:57.690','2026-09-18 12:25:21.101','2026-09-28 06:16:57.730'),
('cmu6xlscu00daum8sxcpf3gam','Privacy Policy','privacy-policy','<p class=\"cms-meta\">Effective 19 September 2026</p>\r\n<section>\r\n<h2>1. About this policy</h2>\r\n<p>This Privacy Policy explains how AnokhaGift (\"we\", \"us\" or \"our\") collects, uses, stores, shares and protects personal data when you visit anokhagift.com, create an account, place an order, upload photographs or other content, contact us, or otherwise use our services. It applies from 19 September 2026.</p>\r\n<p>By using the website or providing information to us, you acknowledge this policy. Where consent is required by applicable law, we will request it separately and you may withdraw it as described below.</p>\r\n</section>\r\n<section>\r\n<h2>2. Information we collect</h2>\r\n<p>Account and contact information, such as your name, email address, mobile number, password or one-time-password records.</p>\r\n<p>Order and delivery information, including billing and shipping addresses, recipient details, gift messages, product choices, invoices, order history and support communications.</p>\r\n<p>Personalisation content, including photographs, artwork, names, text, dates and other files you choose to upload. These files may contain personal data about you or other people.</p>\r\n<p>Payment-related information. Payments may be processed by Razorpay or another displayed payment provider. We generally receive transaction identifiers, payment status and limited payment metadata, not your full card or UPI credentials.</p>\r\n<p>Device and usage information, such as IP address, browser, device identifiers, cookie data, pages visited, referring URLs and approximate location derived from IP address.</p>\r\n<p>Information you provide through reviews, surveys, promotions, appointment requests, WhatsApp, email, telephone or social media.</p>\r\n</section>\r\n<section>\r\n<h2>3. How we use information</h2>\r\n<p>To create accounts, process payments, personalise and manufacture products, deliver orders, issue invoices, handle cancellations, replacements and refunds, and provide customer support.</p>\r\n<p>To verify uploaded content and order instructions, detect fraud, secure accounts, prevent misuse, keep audit records and comply with law.</p>\r\n<p>To improve the website, products, personalisation previews, delivery experience and customer service.</p>\r\n<p>To send service communications about orders, payments, production, shipping, account security, appointments and policy changes.</p>\r\n<p>To send offers or marketing only where permitted. You may opt out through the unsubscribe link or by contacting us; transactional messages may continue.</p>\r\n</section>\r\n<section>\r\n<h2>4. Uploaded photographs and personalisation files</h2>\r\n<p>You retain ownership of content you upload. You give us and our production partners a limited, non-exclusive permission to store, reproduce, crop, resize, colour-correct and otherwise process that content only as needed to preview, produce, quality-check, deliver and support your order.</p>\r\n<p>We will not use private customer photographs in advertising or public samples without separate permission. You must have the rights and permissions necessary to submit the content, including consent from identifiable people where required.</p>\r\n<p>We may refuse or remove content that is illegal, infringing, abusive, sexually exploitative, hateful, deceptive or otherwise unsafe. Personalisation files may be retained for a limited period for order fulfilment, dispute handling, reorders where offered, security and legal compliance, and then deleted or anonymised according to our retention process.</p>\r\n</section>\r\n<section>\r\n<h2>5. Cookies and analytics</h2>\r\n<p>We use essential cookies for login, security, carts and checkout. With your choices where required, we may also use analytics, preference and advertising technologies to understand performance and personalise communications. You can manage cookies through the website banner and browser settings, although disabling essential cookies may prevent parts of the site from working.</p>\r\n</section>\r\n<section>\r\n<h2>6. When we share information</h2>\r\n<p>We may share only the information reasonably necessary with payment processors, hosting and cloud providers, production and printing vendors, shipping and logistics partners, email/SMS/WhatsApp providers, analytics or security vendors, professional advisers and government authorities where legally required.</p>\r\n<p>Service providers must process information for authorised purposes and under appropriate confidentiality and security obligations. We do not sell or rent personal data for third-party marketing. If the business is reorganised, merged or transferred, information may move with the business subject to applicable safeguards.</p>\r\n</section>\r\n<section>\r\n<h2>7. Storage, transfers and security</h2>\r\n<p>Information may be processed in India or other locations used by our service providers, subject to applicable legal requirements. We use reasonable administrative, technical and physical safeguards, including access controls and secure transmission where appropriate. No internet or storage system is completely secure, so we cannot promise absolute security.</p>\r\n</section>\r\n<section>\r\n<h2>8. Retention</h2>\r\n<p>We keep information only as long as reasonably required for the purposes described here, including order fulfilment, warranty and support, accounting and tax records, fraud prevention, dispute resolution and legal obligations. Retention periods vary by record type. We delete, anonymise or securely isolate information when it is no longer required.</p>\r\n</section>\r\n<section>\r\n<h2>9. Your choices and rights</h2>\r\n<p>Subject to applicable law, you may ask for access to or correction, updating, erasure or withdrawal of consent for personal data, and may raise a grievance. We may verify your identity and may retain information where law or legitimate record-keeping requires it. To submit a request, contact the privacy address below from your registered email or provide sufficient order/account details.</p>\r\n</section>\r\n<section>\r\n<h2>10. Children</h2>\r\n<p>The website is intended for people who can lawfully enter into a contract. A parent or lawful guardian should place orders involving a child and must have authority to upload the child\'s photograph or other personal data.</p>\r\n</section>\r\n<section>\r\n<h2>11. Third-party links and policy updates</h2>\r\n<p>Third-party websites and services have their own privacy practices. We are not responsible for their content or policies. We may update this policy and will publish the revised effective date. Material changes may also be communicated through the website or registered contact details where appropriate.</p>\r\n</section>\r\n<section>\r\n<h2>12. Contact and grievance redressal</h2>\r\n<!-- <p class=\"cms-contact\">Data fiduciary/business: AnokhaGift -->\r\nWebsite: https://anokhagift.com\r\n<!-- Grievance Officer: Sanjay Kumar And Bobby Kumar -->\r\nEmail: anokhagifts1@gmail.com\r\nPhone: +918750416130\r\nAddress: Najafgarh, New Delhi - 110043\r\nSupport hours: Monday to Saturday, 10:00 AM to 7:00 PM IST</p>\r\n</section>','PUBLISHED','Privacy Policy | AnokhaGift','Privacy Policy for AnokhaGift.','2026-09-28 06:16:57.690','2026-09-18 12:25:21.103','2026-09-28 06:16:57.712'),
('cmu6xlscw00dbum8sc9nns9wa','Terms & Conditions','terms','<p class=\"cms-meta\">Effective 19 September 2026</p>\r\n<section>\r\n<h2>1. Acceptance and business identity</h2>\r\n<p>These Terms and Conditions govern anokhagift.com and orders placed with AnokhaGift. They apply from 19 September 2026. By browsing the website, creating an account or placing an order, you agree to these Terms, our Privacy Policy, Shipping Policy and Return, Replacement and Refund Policy.</p>\r\n<p>You must be legally competent to contract under applicable law. If you act for another person or organisation, you confirm that you have authority to bind them.</p>\r\n</section>\r\n<section>\r\n<h2>2. Accounts and customer information</h2>\r\n<p>You must provide accurate, current and complete information and protect your login credentials. You are responsible for activity performed through your account unless you promptly report unauthorised access. We may suspend access where we reasonably suspect fraud, abuse, inaccurate information or a security risk.</p>\r\n</section>\r\n<section>\r\n<h2>3. Products, previews and personalisation</h2>\r\n<p>Product photographs and digital previews are illustrative. Screen settings, material texture, printing, engraving, cropping, handmade processes and manufacturing tolerances can cause reasonable variations in colour, placement, size or finish.</p>\r\n<p>You are responsible for reviewing spelling, names, dates, image quality, cropping, size, quantity, delivery address and other choices before confirming an order. A preview is an approximation and not a colour-accurate production proof unless we expressly say otherwise.</p>\r\n<p>We may contact you if an uploaded file is unusable. If you do not respond within a reasonable period, the order may be delayed, cancelled or produced using the instructions available, depending on the circumstances communicated to you.</p>\r\n</section>\r\n<section>\r\n<h2>4. Customer content and permissions</h2>\r\n<p>You retain ownership of photographs, artwork, text and other content you submit. You grant us a limited, non-exclusive licence to process it solely to preview, produce, quality-check, deliver and support your order.</p>\r\n<p>You confirm that you own the content or have all required rights and consents; it does not violate privacy, publicity, copyright, trademark or other rights; and it is not unlawful, harmful, obscene, hateful, deceptive or exploitative. We may reject content or cancel an affected order. If we cancel solely because we cannot lawfully or safely produce it, we will refund the amount paid for the unfulfilled item, subject to lawful deductions disclosed before refund.</p>\r\n<p>We will not use personal photographs for public marketing without separate permission.</p>\r\n</section>\r\n<section>\r\n<h2>5. Orders and acceptance</h2>\r\n<p>Your order is an offer to buy. An automated acknowledgement or payment confirmation does not by itself mean that we have accepted the order. Acceptance occurs when we confirm production or dispatch. We may limit quantities or cancel for stock issues, pricing or technical errors, suspected fraud, inability to fulfil personalisation, serviceability limits or legal reasons.</p>\r\n<p>If we cancel an order after payment, we will initiate the applicable refund to the original payment method, except for any separately agreed non-refundable work already completed where permitted by law.</p>\r\n</section>\r\n<section>\r\n<h2>6. Prices, taxes, coupons and payments</h2>\r\n<p>Displayed prices, shipping charges, taxes and discounts are shown at checkout and may change before an order is placed. Obvious pricing or listing errors may be corrected, and we will seek your approval before charging a higher corrected amount.</p>\r\n<p>Payments may be processed through Razorpay and other displayed methods. You confirm that you are authorised to use the selected payment method. Payment approval, reversals and settlement timing may depend on your bank or payment provider.</p>\r\n<p>Coupons may have separate eligibility, minimum value, expiry, product and usage restrictions. Unless stated otherwise, coupons cannot be exchanged for cash or combined.</p>\r\n</section>\r\n<section>\r\n<h2>7. Cancellation and changes</h2>\r\n<p>Contact us immediately if you need a change or cancellation. Non-personalised items may be cancelled before dispatch where the order status permits. Personalised or made-to-order items may be changed or cancelled only before design, printing, engraving, cutting or production begins. Once production begins, cancellation or changes may not be possible because the item cannot ordinarily be resold.</p>\r\n</section>\r\n<section>\r\n<h2>8. Shipping, delivery and risk</h2>\r\n<p>Production and delivery estimates are not guaranteed. Delays may result from customisation approval, courier operations, remote-area service, weather, public holidays, force majeure, incorrect addresses or customer unavailability.</p>\r\n<p>You must provide a complete serviceable address and reachable phone number. Additional shipping or return-to-origin costs caused by an incorrect address, refusal or repeated failed delivery may be charged before redelivery.</p>\r\n<p>Please inspect the package promptly and follow the evidence and reporting process in our Return, Replacement and Refund Policy. Nothing in these Terms excludes rights that cannot lawfully be excluded.</p>\r\n</section>\r\n<section>\r\n<h2>9. Returns, replacements and refunds</h2>\r\n<p>Eligibility, exclusions, reporting windows, evidence requirements and refund timing are set out in our Return, Replacement and Refund Policy, which forms part of these Terms. Personalised products are generally not returnable for change of mind, but remedies remain available for verified damage, manufacturing defects, missing items or incorrect products.</p>\r\n</section>\r\n<section>\r\n<h2>10. Reviews and communications</h2>\r\n<p>Reviews and feedback must be genuine and lawful. You grant us permission to display submitted reviews and non-private feedback with reasonable formatting. We may moderate content that violates law or platform rules.</p>\r\n<p>You consent to order-related contact by email, SMS, phone or WhatsApp using the details provided. Promotional communications are governed by your preferences and applicable law.</p>\r\n</section>\r\n<section>\r\n<h2>11. Website and intellectual property</h2>\r\n<p>The website, branding, layouts, product descriptions, graphics, software and AnokhaGift materials are owned by or licensed to AnokhaGift and are protected by applicable intellectual-property laws. You may use the website for personal shopping only and may not scrape, reverse engineer, copy, republish, interfere with or exploit it without written permission.</p>\r\n</section>\r\n<section>\r\n<h2>12. Prohibited use</h2>\r\n<p>You must not use the website or products for fraud, unlawful activity, infringement, harassment, malicious code, automated abuse, unauthorised access or interference with services. We may block activity, preserve evidence and cooperate with lawful investigations.</p>\r\n</section>\r\n<section>\r\n<h2>13. Warranties and liability</h2>\r\n<p>We provide products and services with reasonable care and skill. To the maximum extent permitted by law, we do not guarantee uninterrupted website access or that every non-material product variation will match a screen preview exactly.</p>\r\n<p>We are not liable for indirect or consequential loss that was not reasonably foreseeable. Where liability may lawfully be limited, our aggregate liability relating to an order will not exceed the amount paid for the affected product. These limits do not apply where prohibited by law, including liability that cannot be excluded under consumer law.</p>\r\n</section>\r\n<section>\r\n<h2>14. Indemnity</h2>\r\n<p>To the extent permitted by law, you agree to compensate AnokhaGift for third-party claims and reasonable costs arising from content you submit, your infringement of another person\'s rights, unlawful use of the website or material breach of these Terms. This does not apply to loss caused by our own breach or negligence.</p>\r\n</section>\r\n<section>\r\n<h2>15. Force majeure</h2>\r\n<p>Neither party is responsible for delay caused by events reasonably beyond its control, such as natural disasters, epidemic restrictions, strikes, transport disruption, government action, network failure or civil disturbance. We will take reasonable steps to reduce the impact and communicate material delays.</p>\r\n</section>\r\n<section>\r\n<h2>16. Governing law and disputes</h2>\r\n<p>These Terms are governed by the laws of India. The parties should first attempt good-faith resolution through customer support and grievance redressal. Subject to mandatory consumer rights and applicable jurisdiction rules, courts at New Delhi, Delhi will have jurisdiction.</p>\r\n</section>\r\n<section>\r\n<h2>17. Changes, severability and contact</h2>\r\n<p class=\"cms-contact\">We may update these Terms prospectively by posting a revised effective date. If any provision is unenforceable, the remaining provisions continue. A failure to enforce a provision is not a waiver.\r\nBusiness: AnokhaGift\r\nGSTIN: 07ABCFR6555N1ZM\r\nEmail: anokhagifts1@gmail.com\r\nPhone: +918750416130\r\nAddress: Najafgarh, New Delhi - 110043</p>\r\n</section>','PUBLISHED','Terms and Conditions | AnokhaGift','Terms and Conditions for AnokhaGift.','2026-09-28 06:16:57.690','2026-09-18 12:25:21.105','2026-09-28 06:16:57.720'),
('cmukuujyk0004umhgi9ysv1eq','Book an Appointment','book-an-appointment','<p class=\"cms-meta\">Effective 19 September 2026</p>\r\n<section>\r\n<h2>Create something genuinely personal</h2>\r\n<p>Book a complimentary consultation with AnokhaGift for help choosing a gift, checking photo suitability, planning personalisation, arranging a bulk or corporate order, or discussing an occasion-specific design. Appointments may be available by phone, WhatsApp video or another channel confirmed by our team.</p>\r\n</section>\r\n<section>\r\n<h2>What we can help with</h2>\r\n<ul><li>Personalised photo frames and printed gifts</li><li>Name, date, message, engraving and layout guidance</li><li>Wedding, anniversary, birthday, newborn and festival gifts</li><li>Corporate, employee, client and bulk gifting</li><li>Image quality and cropping guidance</li><li>Order timing, packaging and delivery planning</li></ul>\r\n</section>\r\n<section>\r\n<h2>Before you book</h2>\r\n<p>An appointment request is not confirmed until our team sends a confirmation. Consultation availability, duration and communication channel may vary.</p>\r\n<p>Please avoid sending highly sensitive identity, financial or medical documents. Send only content necessary for the gift. You must have permission to share photographs and other materials.</p>\r\n<p>A consultation does not reserve stock, production capacity or a delivery date. An order is confirmed only after final specifications and payment are accepted.</p>\r\n</section>\r\n<section>\r\n<h2>How to request an appointment</h2>\r\n<p>Please share the following details when you contact us:</p>\r\n<ul><li>Full name *</li><li>Mobile number *</li><li>Email address</li><li>Preferred date *</li><li>Preferred time slot *</li><li>Consultation mode: Phone / WhatsApp video / Video meeting</li><li>Occasion</li><li>Product or service interested in</li><li>Quantity</li><li>Required delivery date and PIN code</li><li>Budget range (optional)</li><li>Message or personalisation requirement</li><li>Any reference images or files (optional)</li></ul>\r\n<p>By requesting an appointment you agree that AnokhaGift may contact you about this request and process the information and files you submit according to the <a href=\"/privacy-policy\">Privacy Policy</a>.</p>\r\n</section>\r\n<section>\r\n<h2>What happens next</h2>\r\n<p>Thank you—your consultation request has been received. This is not yet a confirmed appointment. Our team will contact you using the details provided to confirm the time and channel.</p>\r\n</section>\r\n<section>\r\n<h2>Contact</h2>\r\n<p class=\"cms-contact\">Email: anokhagifts1@gmail.com\r\nPhone or WhatsApp: +918750416130\r\nConsultation hours: Monday to Sunday, 24 Hours Available</p>\r\n</section>','PUBLISHED','Book a Gift Consultation | AnokhaGift','Book a Gift Consultation for AnokhaGift.','2026-09-28 06:16:57.690','2026-09-28 06:16:57.741','2026-09-28 06:16:57.741');
/*!40000 ALTER TABLE `ag_pages` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_payment_webhook_events`
--

DROP TABLE IF EXISTS `ag_payment_webhook_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_payment_webhook_events` (
  `id` varchar(191) NOT NULL,
  `provider` varchar(40) NOT NULL DEFAULT 'razorpay',
  `provider_event_id` varchar(160) NOT NULL,
  `event_type` varchar(120) NOT NULL,
  `process_status` enum('RECEIVED','PROCESSED','FAILED','IGNORED') NOT NULL DEFAULT 'RECEIVED',
  `payload_hash` varchar(128) NOT NULL,
  `error_summary` varchar(500) DEFAULT NULL,
  `received_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `processed_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_payment_webhook_events_provider_event_id_key` (`provider_event_id`),
  KEY `ag_payment_webhook_events_process_status_received_at_idx` (`process_status`,`received_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_payment_webhook_events`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_payment_webhook_events` WRITE;
/*!40000 ALTER TABLE `ag_payment_webhook_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_payment_webhook_events` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_payments`
--

DROP TABLE IF EXISTS `ag_payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_payments` (
  `id` varchar(191) NOT NULL,
  `order_id` varchar(191) NOT NULL,
  `provider` varchar(40) NOT NULL DEFAULT 'razorpay',
  `provider_order_id` varchar(120) DEFAULT NULL,
  `provider_payment_id` varchar(120) DEFAULT NULL,
  `provider_signature_ref` varchar(255) DEFAULT NULL,
  `method` enum('RAZORPAY','UPI','CARD','NETBANKING','WALLET','COD','OTHER') NOT NULL DEFAULT 'RAZORPAY',
  `status` enum('CREATED','PENDING','AUTHORIZED','CAPTURED','FAILED','CANCELLED','EXPIRED','REFUNDED','PARTIALLY_REFUNDED') NOT NULL DEFAULT 'CREATED',
  `currency` varchar(3) NOT NULL DEFAULT 'INR',
  `amount` decimal(12,2) NOT NULL,
  `failure_code` varchar(80) DEFAULT NULL,
  `failure_message` varchar(500) DEFAULT NULL,
  `paid_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `needs_review` tinyint(1) NOT NULL DEFAULT 0,
  `public_id` varchar(40) NOT NULL,
  `reconciliation_status` enum('NONE','PENDING','MATCHED','MISMATCH','NEEDS_REVIEW') NOT NULL DEFAULT 'NONE',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_payments_public_id_key` (`public_id`),
  UNIQUE KEY `ag_payments_provider_order_id_key` (`provider_order_id`),
  UNIQUE KEY `ag_payments_provider_payment_id_key` (`provider_payment_id`),
  KEY `ag_payments_order_id_idx` (`order_id`),
  KEY `ag_payments_status_idx` (`status`),
  KEY `ag_payments_reconciliation_status_idx` (`reconciliation_status`),
  CONSTRAINT `ag_payments_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_payments`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_payments` WRITE;
/*!40000 ALTER TABLE `ag_payments` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_payments` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_permissions`
--

DROP TABLE IF EXISTS `ag_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_permissions` (
  `id` varchar(191) NOT NULL,
  `key` varchar(120) NOT NULL,
  `module` varchar(80) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_permissions_key_key` (`key`),
  KEY `ag_permissions_module_idx` (`module`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_permissions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_permissions` WRITE;
/*!40000 ALTER TABLE `ag_permissions` DISABLE KEYS */;
INSERT INTO `ag_permissions` VALUES
('cmu6xlrd8000aum8seezxn09m','catalogue.read','catalogue','View catalogue','2026-09-18 12:25:19.821','2026-09-18 12:25:19.821'),
('cmu6xlrdb000bum8skvb8uthu','catalogue.write','catalogue','Create and update catalogue','2026-09-18 12:25:19.824','2026-09-18 12:25:19.824'),
('cmu6xlrdd000cum8s4ira929z','orders.read','orders','View orders','2026-09-18 12:25:19.826','2026-09-18 12:25:19.826'),
('cmu6xlrdf000dum8scpjq481m','orders.write','orders','Update orders','2026-09-18 12:25:19.827','2026-09-18 12:25:19.827'),
('cmu6xlrdh000eum8sgujaqttg','payments.read','payments','View payments','2026-09-18 12:25:19.829','2026-09-18 12:25:19.829'),
('cmu6xlrdi000fum8sv472rydb','payments.refund','payments','Process refunds','2026-09-18 12:25:19.831','2026-09-18 12:25:19.831'),
('cmu6xlrdk000gum8stcut4584','shipments.read','shipments','View shipments','2026-09-18 12:25:19.833','2026-09-18 12:25:19.833'),
('cmu6xlrdm000hum8stqnzwra3','shipments.write','shipments','Manage shipments','2026-09-18 12:25:19.834','2026-09-18 12:25:19.834'),
('cmu6xlrdo000ium8sdzsm66hd','content.read','content','View CMS content','2026-09-18 12:25:19.836','2026-09-18 12:25:19.836'),
('cmu6xlrdq000jum8s92x5ciga','content.write','content','Manage CMS content','2026-09-18 12:25:19.838','2026-09-18 12:25:19.838'),
('cmu6xlrds000kum8sjzdbv8q0','users.read','users','View users','2026-09-18 12:25:19.840','2026-09-18 12:25:19.840'),
('cmu6xlrdt000lum8slhz8mh2x','users.write','users','Manage users','2026-09-18 12:25:19.842','2026-09-18 12:25:19.842'),
('cmu6xlrdv000mum8sxpc7g1gq','settings.read','settings','View settings','2026-09-18 12:25:19.844','2026-09-18 12:25:19.844'),
('cmu6xlrdx000num8svd4g7buu','settings.write','settings','Manage settings','2026-09-18 12:25:19.845','2026-09-18 12:25:19.845'),
('cmu6xlrdy000oum8s4doyuh8o','admin.dashboard.view','admin','View admin dashboard statistics','2026-09-18 12:25:19.847','2026-09-18 12:25:19.847'),
('cmu6xlre0000pum8ssrtp3yx0','catalogue.product.view','catalogue','View products','2026-09-18 12:25:19.849','2026-09-18 12:25:19.849'),
('cmu6xlre2000qum8shc3x2ui6','catalogue.product.create','catalogue','Create products','2026-09-18 12:25:19.851','2026-09-18 12:25:19.851'),
('cmu6xlre4000rum8s8pymg5po','catalogue.product.update','catalogue','Update products','2026-09-18 12:25:19.852','2026-09-18 12:25:19.852'),
('cmu6xlre6000sum8sckocw0z9','catalogue.product.publish','catalogue','Publish products','2026-09-18 12:25:19.854','2026-09-18 12:25:19.854'),
('cmu6xlre7000tum8sah1ljmlh','catalogue.variant.manage','catalogue','Manage variants','2026-09-18 12:25:19.856','2026-09-18 12:25:19.856'),
('cmu6xlrea000uum8sedl71yye','catalogue.media.manage','catalogue','Manage product media','2026-09-18 12:25:19.858','2026-09-18 12:25:19.858'),
('cmu6xlrec000vum8snbzvc40x','catalogue.category.manage','catalogue','Manage categories','2026-09-18 12:25:19.860','2026-09-18 12:25:19.860'),
('cmu6xlree000wum8s88bk4gc6','catalogue.collection.manage','catalogue','Manage collections','2026-09-18 12:25:19.862','2026-09-18 12:25:19.862'),
('cmu6xlref000xum8sl7mn253g','catalogue.occasion.manage','catalogue','Manage occasions','2026-09-18 12:25:19.864','2026-09-18 12:25:19.864'),
('cmu6xlreh000yum8sq8rqpzb6','catalogue.recipient.manage','catalogue','Manage recipients','2026-09-18 12:25:19.866','2026-09-18 12:25:19.866'),
('cmu6xlrej000zum8stoedj7ky','inventory.view','inventory','View inventory','2026-09-18 12:25:19.868','2026-09-18 12:25:19.868'),
('cmu6xlrel0010um8sbcohqea0','inventory.adjust','inventory','Adjust inventory','2026-09-18 12:25:19.870','2026-09-18 12:25:19.870'),
('cmu6xlren0011um8sqctau5c9','content.banner.manage','content','Manage banners','2026-09-18 12:25:19.872','2026-09-18 12:25:19.872'),
('cmu6xlrep0012um8sr64ddvu2','content.page.manage','content','Manage CMS pages','2026-09-18 12:25:19.873','2026-09-18 12:25:19.873'),
('cmu6xlrer0013um8sk2dbgf6g','content.blog.manage','content','Manage blog posts','2026-09-18 12:25:19.875','2026-09-18 12:25:19.875'),
('cmu6xlret0014um8szu6xri4s','settings.public.manage','settings','Manage public site settings','2026-09-18 12:25:19.877','2026-09-18 12:25:19.877'),
('cmu6xlrev0015um8sbayd86gm','audit.view','audit','View audit logs','2026-09-18 12:25:19.879','2026-09-18 12:25:19.879'),
('cmu6xlrex0016um8sgs027nbf','user.admin.manage','users','Manage administrator users','2026-09-18 12:25:19.881','2026-09-18 12:25:19.881'),
('cmu6xlrez0017um8sksx85h04','personalization.template.view','personalization','View personalization templates','2026-09-18 12:25:19.883','2026-09-18 12:25:19.883'),
('cmu6xlrf10018um8shbo7d6qr','personalization.template.create','personalization','Create personalization templates','2026-09-18 12:25:19.885','2026-09-18 12:25:19.885'),
('cmu6xlrf30019um8sszl4tcgb','personalization.template.update','personalization','Update draft personalization templates','2026-09-18 12:25:19.887','2026-09-18 12:25:19.887'),
('cmu6xlrf5001aum8spgy2bgnl','personalization.template.publish','personalization','Publish personalization templates','2026-09-18 12:25:19.889','2026-09-18 12:25:19.889'),
('cmu6xlrf6001bum8sje6ij0hv','personalization.template.retire','personalization','Retire published personalization templates','2026-09-18 12:25:19.891','2026-09-18 12:25:19.891'),
('cmu6xlrf9001cum8s3hhc1au8','personalization.preview.view','personalization','View personalization previews','2026-09-18 12:25:19.893','2026-09-18 12:25:19.893'),
('cmu6xlrfb001dum8sxcdrlkqc','order.view','orders','View orders (Phase 6 read-only admin)','2026-09-18 12:25:19.895','2026-09-18 12:25:19.895'),
('cmu6xlrfd001eum8s75uqk1v0','payment.view','payments','View payments (Phase 6 read-only admin)','2026-09-18 12:25:19.897','2026-09-18 12:25:19.897'),
('cmu6xlrff001fum8sscnifefq','payment.reconcile','payments','Reconcile payments (Phase 6)','2026-09-18 12:25:19.899','2026-09-18 12:25:19.899'),
('cmu6xlrfh001gum8sa5jtgnkk','production.view','production','View production queue','2026-09-18 12:25:19.901','2026-09-18 12:25:19.901'),
('cmu6xlrfj001hum8sdd6kum32','production.assign','production','Assign production jobs','2026-09-18 12:25:19.903','2026-09-18 12:25:19.903'),
('cmu6xlrfk001ium8s8k9sk93k','production.update','production','Update production job status','2026-09-18 12:25:19.905','2026-09-18 12:25:19.905'),
('cmu6xlrfn001jum8ssdznjyrk','production.quality_check','production','Perform quality checks','2026-09-18 12:25:19.907','2026-09-18 12:25:19.907'),
('cmu6xlrfp001kum8sj3nt1wvx','production.complete','production','Complete production jobs','2026-09-18 12:25:19.909','2026-09-18 12:25:19.909'),
('cmu6xlrfq001lum8sy6g4fjyf','fulfilment.view','fulfilment','View fulfilment and shipments','2026-09-18 12:25:19.911','2026-09-18 12:25:19.911'),
('cmu6xlrft001mum8s73bpfnpv','fulfilment.manage','fulfilment','Manage fulfilment operations','2026-09-18 12:25:19.913','2026-09-18 12:25:19.913'),
('cmu6xlrfv001num8s2la5nh5b','shipment.create','shipments','Create shipments','2026-09-18 12:25:19.915','2026-09-18 12:25:19.915'),
('cmu6xlrfx001oum8sfobimjzq','shipment.assign_awb','shipments','Assign AWB to shipments','2026-09-18 12:25:19.917','2026-09-18 12:25:19.917'),
('cmu6xlrfy001pum8syfnh1x5r','shipment.generate_label','shipments','Generate shipping labels','2026-09-18 12:25:19.919','2026-09-18 12:25:19.919'),
('cmu6xlrg0001qum8sao8b27li','shipment.generate_manifest','shipments','Generate shipping manifests','2026-09-18 12:25:19.921','2026-09-18 12:25:19.921'),
('cmu6xlrg2001rum8skmi3upo1','shipment.schedule_pickup','shipments','Schedule courier pickups','2026-09-18 12:25:19.923','2026-09-18 12:25:19.923'),
('cmu6xlrg4001sum8szpztxydl','shipment.cancel','shipments','Cancel shipments','2026-09-18 12:25:19.925','2026-09-18 12:25:19.925'),
('cmu6xlrg7001tum8sccydn6gp','shipment.reconcile','shipments','Reconcile shipment tracking','2026-09-18 12:25:19.927','2026-09-18 12:25:19.927'),
('cmu6xlrg9001uum8sxs7upg9f','order.cancel','orders','Cancel customer orders','2026-09-18 12:25:19.929','2026-09-18 12:25:19.929'),
('cmu6xlrgb001vum8suxiksayk','refund.view','payments','View refunds','2026-09-18 12:25:19.931','2026-09-18 12:25:19.931'),
('cmu6xlrgd001wum8sdno5p7xs','refund.manage','payments','Initiate and manage refunds','2026-09-18 12:25:19.933','2026-09-18 12:25:19.933'),
('cmu6xlrgf001xum8sbmz8luqg','refund.reconcile','payments','Reconcile refund status','2026-09-18 12:25:19.935','2026-09-18 12:25:19.935'),
('cmu6xlrgg001yum8scaigr9i4','invoice.view','invoices','View tax invoices','2026-09-18 12:25:19.937','2026-09-18 12:25:19.937'),
('cmu6xlrgi001zum8s55asbesw','invoice.generate','invoices','Generate tax invoices','2026-09-18 12:25:19.939','2026-09-18 12:25:19.939'),
('cmu6xlrgk0020um8skbzey3fk','notification.view','notifications','View notification outbox','2026-09-18 12:25:19.941','2026-09-18 12:25:19.941'),
('cmu6xlrgm0021um8svn9grdcm','notification.retry','notifications','Retry failed notifications','2026-09-18 12:25:19.943','2026-09-18 12:25:19.943');
/*!40000 ALTER TABLE `ag_permissions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_personalization_fields`
--

DROP TABLE IF EXISTS `ag_personalization_fields`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_personalization_fields` (
  `id` varchar(191) NOT NULL,
  `template_id` varchar(191) NOT NULL,
  `field_code` varchar(80) NOT NULL,
  `label` varchar(150) NOT NULL,
  `field_type` enum('TEXT','MULTILINE_TEXT','IMAGE','DATE','COLOUR','FONT','SELECT','CHECKBOX') NOT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT 0,
  `min_characters` int(11) DEFAULT NULL,
  `max_characters` int(11) DEFAULT NULL,
  `min_image_width` int(11) DEFAULT NULL,
  `min_image_height` int(11) DEFAULT NULL,
  `allowed_file_types` varchar(255) DEFAULT NULL,
  `position_x` decimal(10,2) DEFAULT NULL,
  `position_y` decimal(10,2) DEFAULT NULL,
  `width` decimal(10,2) DEFAULT NULL,
  `height` decimal(10,2) DEFAULT NULL,
  `default_value` varchar(500) DEFAULT NULL,
  `configuration` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`configuration`)),
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_personalization_fields_template_id_field_code_key` (`template_id`,`field_code`),
  KEY `ag_personalization_fields_template_id_sort_order_idx` (`template_id`,`sort_order`),
  CONSTRAINT `ag_personalization_fields_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_personalization_fields`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_personalization_fields` WRITE;
/*!40000 ALTER TABLE `ag_personalization_fields` DISABLE KEYS */;
INSERT INTO `ag_personalization_fields` VALUES
('cmu6xls4n00atum8sgy34c0nt','cmu6xls4e00apum8sxpp0imtz','photo','Upload Photo','IMAGE',1,NULL,NULL,800,800,'image/jpeg,image/png',NULL,NULL,NULL,NULL,NULL,NULL,1,'2026-09-18 12:25:20.807','2026-09-18 12:25:20.807'),
('cmu6xls4r00avum8sialnqnep','cmu6xls4i00aqum8syoxqyvm6','inscription','Mug inscription','TEXT',1,NULL,40,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,1,'2026-09-18 12:25:20.811','2026-09-18 12:25:20.811'),
('cmu6xls4t00axum8s8jhttqlo','cmu6xls4e00apum8sxpp0imtz','message','Personal Message','TEXT',0,NULL,80,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,2,'2026-09-18 12:25:20.813','2026-09-18 12:25:20.813');
/*!40000 ALTER TABLE `ag_personalization_fields` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_personalization_previews`
--

DROP TABLE IF EXISTS `ag_personalization_previews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_personalization_previews` (
  `id` varchar(191) NOT NULL,
  `public_id` varchar(64) NOT NULL,
  `template_id` varchar(191) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `guest_token_hash` varchar(120) DEFAULT NULL,
  `storage_key` varchar(500) NOT NULL,
  `source_data_hash` varchar(64) NOT NULL,
  `width` int(11) NOT NULL,
  `height` int(11) NOT NULL,
  `approved_at` datetime(3) DEFAULT NULL,
  `approval_ack_version` varchar(40) DEFAULT NULL,
  `expires_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_personalization_previews_public_id_key` (`public_id`),
  KEY `ag_personalization_previews_template_id_idx` (`template_id`),
  KEY `ag_personalization_previews_user_id_idx` (`user_id`),
  KEY `ag_personalization_previews_guest_token_hash_idx` (`guest_token_hash`),
  KEY `ag_personalization_previews_source_data_hash_idx` (`source_data_hash`),
  CONSTRAINT `ag_personalization_previews_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_personalization_previews_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_personalization_previews`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_personalization_previews` WRITE;
/*!40000 ALTER TABLE `ag_personalization_previews` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_personalization_previews` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_personalization_templates`
--

DROP TABLE IF EXISTS `ag_personalization_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_personalization_templates` (
  `id` varchar(191) NOT NULL,
  `name` varchar(150) NOT NULL,
  `code` varchar(80) NOT NULL,
  `description` text DEFAULT NULL,
  `preview_width` int(11) NOT NULL,
  `preview_height` int(11) NOT NULL,
  `canvas_config` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`canvas_config`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `version` int(11) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `family_code` varchar(80) NOT NULL,
  `personalization_charge` decimal(12,2) NOT NULL DEFAULT 0.00,
  `published_at` datetime(3) DEFAULT NULL,
  `status` enum('DRAFT','PUBLISHED','RETIRED') NOT NULL DEFAULT 'DRAFT',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_personalization_templates_code_key` (`code`),
  KEY `ag_personalization_templates_is_active_idx` (`is_active`),
  KEY `ag_personalization_templates_family_code_version_idx` (`family_code`,`version`),
  KEY `ag_personalization_templates_status_idx` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_personalization_templates`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_personalization_templates` WRITE;
/*!40000 ALTER TABLE `ag_personalization_templates` DISABLE KEYS */;
INSERT INTO `ag_personalization_templates` VALUES
('cmu6xls4e00apum8sxpp0imtz','Development Frame Template','DEV_FRAME_V1','Sample personalization template for development products.',1200,900,'{\"background\":\"#FFF9ED\",\"safeArea\":{\"x\":80,\"y\":80,\"w\":1040,\"h\":740}}',1,1,'2026-09-18 12:25:20.798','2026-09-18 12:25:20.798','DEV_FRAME',99.00,'2026-01-01 00:00:00.000','PUBLISHED'),
('cmu6xls4i00aqum8syoxqyvm6','Development Mug Text Template','DEV_MUG_TEXT_V1','Text-only personalization for mug development samples.',800,800,'{\"background\":\"#FFFFFF\",\"safeArea\":{\"x\":60,\"y\":200,\"w\":680,\"h\":400}}',1,1,'2026-09-18 12:25:20.803','2026-09-18 12:25:20.803','DEV_MUG_TEXT',49.00,'2026-01-01 00:00:00.000','PUBLISHED'),
('cmu6xls4l00arum8sq3zv9mqo','Development Frame Template (draft v2)','DEV_FRAME_V2','Draft next version of the frame template family.',1200,900,'{\"background\":\"#FFF9ED\",\"safeArea\":{\"x\":80,\"y\":80,\"w\":1040,\"h\":740}}',1,2,'2026-09-18 12:25:20.805','2026-09-18 12:25:20.805','DEV_FRAME',99.00,NULL,'DRAFT');
/*!40000 ALTER TABLE `ag_personalization_templates` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_personalization_uploads`
--

DROP TABLE IF EXISTS `ag_personalization_uploads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_personalization_uploads` (
  `id` varchar(191) NOT NULL,
  `public_id` varchar(64) NOT NULL,
  `user_id` varchar(191) DEFAULT NULL,
  `guest_token_hash` varchar(120) DEFAULT NULL,
  `storage_key` varchar(500) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `byte_size` int(11) NOT NULL,
  `width` int(11) DEFAULT NULL,
  `height` int(11) DEFAULT NULL,
  `status` enum('PENDING','READY','FAILED','EXPIRED','DELETED') NOT NULL DEFAULT 'PENDING',
  `field_code` varchar(80) DEFAULT NULL,
  `expires_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_personalization_uploads_public_id_key` (`public_id`),
  KEY `ag_personalization_uploads_user_id_status_idx` (`user_id`,`status`),
  KEY `ag_personalization_uploads_guest_token_hash_status_idx` (`guest_token_hash`,`status`),
  KEY `ag_personalization_uploads_expires_at_idx` (`expires_at`),
  CONSTRAINT `ag_personalization_uploads_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_personalization_uploads`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_personalization_uploads` WRITE;
/*!40000 ALTER TABLE `ag_personalization_uploads` DISABLE KEYS */;
INSERT INTO `ag_personalization_uploads` VALUES
('cmuks6h8a0001umbos4q92gsz','d08b02093e86c8d80defa69be5f04284',NULL,'411a09836f4180d8c699c47fc8484b506ba57a7951fe2e0f5a0e65481d1566bc','2026/8cf5d077c90da18771e8141ed69b67ff-f7710896.webp','image/webp',146542,NULL,NULL,'READY','customerPhotos','2026-09-30 05:02:15.217','2026-09-28 05:02:15.221','2026-09-28 05:02:15.221'),
('cmuks6hh90003umbon08mede6','c16860c63db865e52a1252b9947fbd42',NULL,'411a09836f4180d8c699c47fc8484b506ba57a7951fe2e0f5a0e65481d1566bc','2026/d9042732192734f08d827ddb955c09b9-764ed724.jpg','image/jpeg',37536,NULL,NULL,'READY','customerPhotos','2026-09-30 05:02:15.548','2026-09-28 05:02:15.550','2026-09-28 05:02:15.550'),
('cmuks6hkd0005umbolll6l2t7','f86f4644261570801b482ca9bae6c276',NULL,'411a09836f4180d8c699c47fc8484b506ba57a7951fe2e0f5a0e65481d1566bc','2026/e1f1eee5e875308096d8fbdad9c14612-8240cb23.jpg','image/jpeg',569960,NULL,NULL,'READY','customerPhotos','2026-09-30 05:02:15.658','2026-09-28 05:02:15.661','2026-09-28 05:02:15.661'),
('cmuks6hp10007umbo1ny765km','89c585941e7ee30985bd074874fe9040',NULL,'411a09836f4180d8c699c47fc8484b506ba57a7951fe2e0f5a0e65481d1566bc','2026/3954831839aa2863bfdfd104bd6c527b-5b2f3424.png','image/png',1784581,NULL,NULL,'READY','customerPhotos','2026-09-30 05:02:15.827','2026-09-28 05:02:15.829','2026-09-28 05:02:15.829');
/*!40000 ALTER TABLE `ag_personalization_uploads` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_product_categories`
--

DROP TABLE IF EXISTS `ag_product_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_product_categories` (
  `product_id` varchar(191) NOT NULL,
  `category_id` varchar(191) NOT NULL,
  PRIMARY KEY (`product_id`,`category_id`),
  KEY `ag_product_categories_category_id_fkey` (`category_id`),
  CONSTRAINT `ag_product_categories_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `ag_categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_product_categories_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_product_categories`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_product_categories` WRITE;
/*!40000 ALTER TABLE `ag_product_categories` DISABLE KEYS */;
INSERT INTO `ag_product_categories` VALUES
('cmu6xls4w00ayum8s4mqr8yyw','cmu6xls2z00a2um8smq3bhe1k'),
('cmu6xls9100c2um8soj19y0v4','cmu6xls2z00a2um8smq3bhe1k'),
('cmu6xls6j00bcum8syom30yjn','cmu6xls3200a3um8st8w69ua5'),
('cmu6xlsa200ceum8skx3xyiru','cmu6xls3200a3um8st8w69ua5'),
('cmu6xls5t00b5um8s7zcztbww','cmu6xls3400a4um8sgpyqxiqh'),
('cmu6xls9l00c9um8smw6yhp41','cmu6xls3400a4um8sgpyqxiqh'),
('cmu6xls7600bjum8sditx2emm','cmu6xls3600a5um8sqchvaoxj'),
('cmu6xlsap00clum8s5hbfrwwk','cmu6xls3600a5um8sqchvaoxj'),
('cmu6xls7t00bqum8sqx84qina','cmu6xls3800a6um8savtb80b3'),
('cmu6xlsb500cqum8sn89z28k9','cmu6xls3800a6um8savtb80b3'),
('cmu6xls8c00bxum8sagtw5i3b','cmu6xls3a00a7um8ssmemj79e'),
('cmu6xlsbq00cxum8sd0jh6zv9','cmu6xls3a00a7um8ssmemj79e');
/*!40000 ALTER TABLE `ag_product_categories` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_product_collections`
--

DROP TABLE IF EXISTS `ag_product_collections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_product_collections` (
  `product_id` varchar(191) NOT NULL,
  `collection_id` varchar(191) NOT NULL,
  PRIMARY KEY (`product_id`,`collection_id`),
  KEY `ag_product_collections_collection_id_fkey` (`collection_id`),
  CONSTRAINT `ag_product_collections_collection_id_fkey` FOREIGN KEY (`collection_id`) REFERENCES `ag_collections` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_product_collections_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_product_collections`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_product_collections` WRITE;
/*!40000 ALTER TABLE `ag_product_collections` DISABLE KEYS */;
INSERT INTO `ag_product_collections` VALUES
('cmu6xls4w00ayum8s4mqr8yyw','cmu6xls3c00a8um8s22p1bg9j'),
('cmu6xls6j00bcum8syom30yjn','cmu6xls3c00a8um8s22p1bg9j'),
('cmu6xls7600bjum8sditx2emm','cmu6xls3c00a8um8s22p1bg9j'),
('cmu6xlsb500cqum8sn89z28k9','cmu6xls3c00a8um8s22p1bg9j'),
('cmu6xls4w00ayum8s4mqr8yyw','cmu6xls3f00a9um8sy860y3hk'),
('cmu6xls5t00b5um8s7zcztbww','cmu6xls3f00a9um8sy860y3hk'),
('cmu6xlsa200ceum8skx3xyiru','cmu6xls3f00a9um8sy860y3hk'),
('cmu6xlsbq00cxum8sd0jh6zv9','cmu6xls3f00a9um8sy860y3hk'),
('cmu6xls8c00bxum8sagtw5i3b','cmu6xls3h00aaum8s9hezxpy0'),
('cmu6xls9l00c9um8smw6yhp41','cmu6xls3h00aaum8s9hezxpy0'),
('cmu6xls5t00b5um8s7zcztbww','cmu6xls3j00abum8srt51cjki'),
('cmu6xls7t00bqum8sqx84qina','cmu6xls3j00abum8srt51cjki'),
('cmu6xlsap00clum8s5hbfrwwk','cmu6xls3j00abum8srt51cjki'),
('cmu6xlsbq00cxum8sd0jh6zv9','cmu6xls3j00abum8srt51cjki'),
('cmu6xls6j00bcum8syom30yjn','cmu6xls3k00acum8stbiga9ns'),
('cmu6xls8c00bxum8sagtw5i3b','cmu6xls3k00acum8stbiga9ns'),
('cmu6xls9100c2um8soj19y0v4','cmu6xls3k00acum8stbiga9ns');
/*!40000 ALTER TABLE `ag_product_collections` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_product_media`
--

DROP TABLE IF EXISTS `ag_product_media`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_product_media` (
  `id` varchar(191) NOT NULL,
  `product_id` varchar(191) NOT NULL,
  `variant_id` varchar(191) DEFAULT NULL,
  `media_type` enum('IMAGE','VIDEO','DOCUMENT','THREE_D') NOT NULL DEFAULT 'IMAGE',
  `url` varchar(500) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `width` int(11) DEFAULT NULL,
  `height` int(11) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ag_product_media_product_id_sort_order_idx` (`product_id`,`sort_order`),
  KEY `ag_product_media_variant_id_idx` (`variant_id`),
  CONSTRAINT `ag_product_media_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_product_media_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_product_media`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_product_media` WRITE;
/*!40000 ALTER TABLE `ag_product_media` DISABLE KEYS */;
INSERT INTO `ag_product_media` VALUES
('cmu6xls5500b2um8so4x97ren','cmu6xls4w00ayum8s4mqr8yyw','cmu6xls4z00b0um8s2scb8qmk','IMAGE','/placeholders/product-1.svg','[DEV] Classic Photo Frame',NULL,NULL,0,1,'2026-09-18 12:25:20.825','2026-09-18 12:25:20.825'),
('cmu6xls5y00b9um8s5uuaxhcd','cmu6xls5t00b5um8s7zcztbww','cmu6xls5v00b7um8sa6bhsw8v','IMAGE','/placeholders/product-2.svg','[DEV] Heartfelt Message Mug',NULL,NULL,0,1,'2026-09-18 12:25:20.854','2026-09-18 12:25:20.854'),
('cmu6xls6o00bgum8skfur51e8','cmu6xls6j00bcum8syom30yjn','cmu6xls6l00beum8sn9i2q72h','IMAGE','/placeholders/product-3.svg','[DEV] LED Memory Frame',NULL,NULL,0,1,'2026-09-18 12:25:20.881','2026-09-18 12:25:20.881'),
('cmu6xls7b00bnum8sr33wp1op','cmu6xls7600bjum8sditx2emm','cmu6xls7800blum8s0iu1ymz2','IMAGE','/placeholders/product-4.svg','[DEV] Photo Print Cushion',NULL,NULL,0,1,'2026-09-18 12:25:20.903','2026-09-18 12:25:20.903'),
('cmu6xls7x00buum8s3kwcgwc2','cmu6xls7t00bqum8sqx84qina','cmu6xls7v00bsum8s4n2b6fxd','IMAGE','/placeholders/product-5.svg','[DEV] Wooden Nameplate',NULL,NULL,0,1,'2026-09-18 12:25:20.926','2026-09-18 12:25:20.926'),
('cmu6xls8h00c1um8s2gpma9qm','cmu6xls8c00bxum8sagtw5i3b','cmu6xls8f00bzum8s4l2pir4w','IMAGE','/placeholders/product-6.svg','[DEV] Celebration Hamper',NULL,NULL,0,1,'2026-09-18 12:25:20.946','2026-09-18 12:25:20.946'),
('cmu6xls9700c6um8sr16gxrac','cmu6xls9100c2um8soj19y0v4','cmu6xls9400c4um8sf1bkly52','IMAGE','/placeholders/product-7.svg','[DEV] Collage Photo Frame',NULL,NULL,0,1,'2026-09-18 12:25:20.971','2026-09-18 12:25:20.971'),
('cmu6xls9q00cdum8sfwvg5ok1','cmu6xls9l00c9um8smw6yhp41','cmu6xls9n00cbum8s29rdf3v5','IMAGE','/placeholders/product-8.svg','[DEV] Couple Mug Set',NULL,NULL,0,1,'2026-09-18 12:25:20.990','2026-09-18 12:25:20.990'),
('cmu6xlsa700cium8sw04ar468','cmu6xlsa200ceum8skx3xyiru','cmu6xlsa400cgum8sssc37poa','IMAGE','/placeholders/product-1.svg','[DEV] RGB LED Desk Frame',NULL,NULL,0,1,'2026-09-18 12:25:21.007','2026-09-18 12:25:21.007'),
('cmu6xlsau00cpum8s0fuxmraq','cmu6xlsap00clum8s5hbfrwwk','cmu6xlsar00cnum8sm6xjx0x7','IMAGE','/placeholders/product-2.svg','[DEV] Quote Cushion',NULL,NULL,0,1,'2026-09-18 12:25:21.030','2026-09-18 12:25:21.030'),
('cmu6xlsba00cuum8skljxet30','cmu6xlsb500cqum8sn89z28k9','cmu6xlsb700csum8ssioa15es','IMAGE','/placeholders/product-3.svg','[DEV] Brass Nameplate',NULL,NULL,0,1,'2026-09-18 12:25:21.046','2026-09-18 12:25:21.046'),
('cmu6xlsbv00d1um8sjh8doiys','cmu6xlsbq00cxum8sd0jh6zv9','cmu6xlsbs00czum8sm6w7hpxj','IMAGE','/placeholders/product-4.svg','[DEV] Festive Snack Hamper',NULL,NULL,0,1,'2026-09-18 12:25:21.067','2026-09-18 12:25:21.067');
/*!40000 ALTER TABLE `ag_product_media` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_product_occasions`
--

DROP TABLE IF EXISTS `ag_product_occasions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_product_occasions` (
  `product_id` varchar(191) NOT NULL,
  `occasion_id` varchar(191) NOT NULL,
  PRIMARY KEY (`product_id`,`occasion_id`),
  KEY `ag_product_occasions_occasion_id_fkey` (`occasion_id`),
  CONSTRAINT `ag_product_occasions_occasion_id_fkey` FOREIGN KEY (`occasion_id`) REFERENCES `ag_occasions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_product_occasions_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_product_occasions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_product_occasions` WRITE;
/*!40000 ALTER TABLE `ag_product_occasions` DISABLE KEYS */;
INSERT INTO `ag_product_occasions` VALUES
('cmu6xls4w00ayum8s4mqr8yyw','cmu6xls3m00adum8su5h47uc6'),
('cmu6xls5t00b5um8s7zcztbww','cmu6xls3m00adum8su5h47uc6'),
('cmu6xls7600bjum8sditx2emm','cmu6xls3m00adum8su5h47uc6'),
('cmu6xlsa200ceum8skx3xyiru','cmu6xls3m00adum8su5h47uc6'),
('cmu6xls4w00ayum8s4mqr8yyw','cmu6xls3o00aeum8s6vwkw7ok'),
('cmu6xls6j00bcum8syom30yjn','cmu6xls3o00aeum8s6vwkw7ok'),
('cmu6xls9100c2um8soj19y0v4','cmu6xls3o00aeum8s6vwkw7ok'),
('cmu6xls6j00bcum8syom30yjn','cmu6xls3q00afum8s8lx9mfj4'),
('cmu6xls8c00bxum8sagtw5i3b','cmu6xls3q00afum8s8lx9mfj4'),
('cmu6xls9l00c9um8smw6yhp41','cmu6xls3q00afum8s8lx9mfj4'),
('cmu6xlsbq00cxum8sd0jh6zv9','cmu6xls3t00agum8su1t1zbg2'),
('cmu6xls7600bjum8sditx2emm','cmu6xls3v00ahum8sv678g8w5'),
('cmu6xls7t00bqum8sqx84qina','cmu6xls3v00ahum8sv678g8w5'),
('cmu6xlsb500cqum8sn89z28k9','cmu6xls3v00ahum8sv678g8w5'),
('cmu6xls8c00bxum8sagtw5i3b','cmu6xls3x00aium8sbt6a5obd'),
('cmu6xlsa200ceum8skx3xyiru','cmu6xls3x00aium8sbt6a5obd'),
('cmu6xlsap00clum8s5hbfrwwk','cmu6xls3x00aium8sbt6a5obd'),
('cmu6xlsbq00cxum8sd0jh6zv9','cmu6xls3x00aium8sbt6a5obd');
/*!40000 ALTER TABLE `ag_product_occasions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_product_personalization_templates`
--

DROP TABLE IF EXISTS `ag_product_personalization_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_product_personalization_templates` (
  `id` varchar(191) NOT NULL,
  `product_id` varchar(191) NOT NULL,
  `variant_id` varchar(191) DEFAULT NULL,
  `template_id` varchar(191) NOT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_product_personalization_templates_product_id_variant_id_t_key` (`product_id`,`variant_id`,`template_id`),
  KEY `ag_product_personalization_templates_template_id_idx` (`template_id`),
  KEY `ag_product_personalization_templates_variant_id_fkey` (`variant_id`),
  CONSTRAINT `ag_product_personalization_templates_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_product_personalization_templates_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_product_personalization_templates_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_product_personalization_templates`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_product_personalization_templates` WRITE;
/*!40000 ALTER TABLE `ag_product_personalization_templates` DISABLE KEYS */;
INSERT INTO `ag_product_personalization_templates` VALUES
('cmu6xls5q00b4um8svr55qk1p','cmu6xls4w00ayum8s4mqr8yyw','cmu6xls4z00b0um8s2scb8qmk','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:20.846'),
('cmu6xls6f00bbum8s744gaoou','cmu6xls5t00b5um8s7zcztbww','cmu6xls5v00b7um8sa6bhsw8v','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:20.872'),
('cmu6xls7300bium8sg5fi9fi1','cmu6xls6j00bcum8syom30yjn','cmu6xls6l00beum8sn9i2q72h','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:20.895'),
('cmu6xls7q00bpum8sogqsia0y','cmu6xls7600bjum8sditx2emm','cmu6xls7800blum8s0iu1ymz2','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:20.919'),
('cmu6xls8900bwum8ssukw30xe','cmu6xls7t00bqum8sqx84qina','cmu6xls7v00bsum8s4n2b6fxd','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:20.938'),
('cmu6xls9i00c8um8stmsgxrfr','cmu6xls9100c2um8soj19y0v4','cmu6xls9400c4um8sf1bkly52','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:20.982'),
('cmu6xlsam00ckum8s1xm8fj2a','cmu6xlsa200ceum8skx3xyiru','cmu6xlsa400cgum8sssc37poa','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:21.022'),
('cmu6xlsbn00cwum8snfn6q0cq','cmu6xlsb500cqum8sn89z28k9','cmu6xlsb700csum8ssioa15es','cmu6xls4e00apum8sxpp0imtz',1,'2026-09-18 12:25:21.059');
/*!40000 ALTER TABLE `ag_product_personalization_templates` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_product_recipients`
--

DROP TABLE IF EXISTS `ag_product_recipients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_product_recipients` (
  `product_id` varchar(191) NOT NULL,
  `recipient_id` varchar(191) NOT NULL,
  PRIMARY KEY (`product_id`,`recipient_id`),
  KEY `ag_product_recipients_recipient_id_fkey` (`recipient_id`),
  CONSTRAINT `ag_product_recipients_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_product_recipients_recipient_id_fkey` FOREIGN KEY (`recipient_id`) REFERENCES `ag_recipients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_product_recipients`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_product_recipients` WRITE;
/*!40000 ALTER TABLE `ag_product_recipients` DISABLE KEYS */;
INSERT INTO `ag_product_recipients` VALUES
('cmu6xls4w00ayum8s4mqr8yyw','cmu6xls3z00ajum8s9l69r3zm'),
('cmu6xls5t00b5um8s7zcztbww','cmu6xls3z00ajum8s9l69r3zm'),
('cmu6xlsap00clum8s5hbfrwwk','cmu6xls3z00ajum8s9l69r3zm'),
('cmu6xls5t00b5um8s7zcztbww','cmu6xls4200akum8sr39uznzn'),
('cmu6xlsa200ceum8skx3xyiru','cmu6xls4200akum8sr39uznzn'),
('cmu6xlsb500cqum8sn89z28k9','cmu6xls4200akum8sr39uznzn'),
('cmu6xls6j00bcum8syom30yjn','cmu6xls4400alum8so4wxv1s5'),
('cmu6xls8c00bxum8sagtw5i3b','cmu6xls4400alum8so4wxv1s5'),
('cmu6xls9100c2um8soj19y0v4','cmu6xls4400alum8so4wxv1s5'),
('cmu6xls9l00c9um8smw6yhp41','cmu6xls4400alum8so4wxv1s5'),
('cmu6xls7600bjum8sditx2emm','cmu6xls4600amum8sngkrkvv6'),
('cmu6xls7t00bqum8sqx84qina','cmu6xls4600amum8sngkrkvv6'),
('cmu6xlsb500cqum8sn89z28k9','cmu6xls4600amum8sngkrkvv6'),
('cmu6xlsa200ceum8skx3xyiru','cmu6xls4800anum8s6h1sseuu'),
('cmu6xlsbq00cxum8sd0jh6zv9','cmu6xls4800anum8s6h1sseuu'),
('cmu6xls4w00ayum8s4mqr8yyw','cmu6xls4a00aoum8sy39ex5ky'),
('cmu6xls7600bjum8sditx2emm','cmu6xls4a00aoum8sy39ex5ky'),
('cmu6xls8c00bxum8sagtw5i3b','cmu6xls4a00aoum8sy39ex5ky'),
('cmu6xlsbq00cxum8sd0jh6zv9','cmu6xls4a00aoum8sy39ex5ky');
/*!40000 ALTER TABLE `ag_product_recipients` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_product_variants`
--

DROP TABLE IF EXISTS `ag_product_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_product_variants` (
  `id` varchar(191) NOT NULL,
  `product_id` varchar(191) NOT NULL,
  `sku` varchar(64) NOT NULL,
  `barcode` varchar(64) DEFAULT NULL,
  `name` varchar(180) NOT NULL,
  `size` varchar(60) DEFAULT NULL,
  `colour` varchar(60) DEFAULT NULL,
  `material` varchar(80) DEFAULT NULL,
  `orientation` varchar(40) DEFAULT NULL,
  `finish` varchar(60) DEFAULT NULL,
  `price` decimal(12,2) NOT NULL,
  `compare_at_price` decimal(12,2) DEFAULT NULL,
  `cost_price` decimal(12,2) DEFAULT NULL,
  `weight_grams` int(11) DEFAULT NULL,
  `length_cm` decimal(8,2) DEFAULT NULL,
  `width_cm` decimal(8,2) DEFAULT NULL,
  `height_cm` decimal(8,2) DEFAULT NULL,
  `inventory_quantity` int(11) NOT NULL DEFAULT 0,
  `low_stock_threshold` int(11) NOT NULL DEFAULT 5,
  `inventory_policy` enum('DENY','CONTINUE') NOT NULL DEFAULT 'DENY',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_product_variants_sku_key` (`sku`),
  KEY `ag_product_variants_product_id_is_active_idx` (`product_id`,`is_active`),
  CONSTRAINT `ag_product_variants_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_product_variants`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_product_variants` WRITE;
/*!40000 ALTER TABLE `ag_product_variants` DISABLE KEYS */;
INSERT INTO `ag_product_variants` VALUES
('cmu6xls4z00b0um8s2scb8qmk','cmu6xls4w00ayum8s4mqr8yyw','DEV-FRAME-001-STD',NULL,'Standard',NULL,NULL,NULL,NULL,NULL,799.00,1199.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.819','2026-09-18 12:25:20.819'),
('cmu6xls5v00b7um8sa6bhsw8v','cmu6xls5t00b5um8s7zcztbww','DEV-MUG-001-STD',NULL,'Standard',NULL,NULL,NULL,NULL,NULL,449.00,699.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.851','2026-09-18 12:25:20.851'),
('cmu6xls6l00beum8sn9i2q72h','cmu6xls6j00bcum8syom30yjn','DEV-LED-001-STD',NULL,'Standard',NULL,NULL,NULL,NULL,NULL,1499.00,1999.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.878','2026-09-18 12:25:20.878'),
('cmu6xls7800blum8s0iu1ymz2','cmu6xls7600bjum8sditx2emm','DEV-CUSH-001-STD',NULL,'16 inch',NULL,NULL,NULL,NULL,NULL,899.00,1299.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.901','2026-09-18 12:25:20.901'),
('cmu6xls7v00bsum8s4n2b6fxd','cmu6xls7t00bqum8sqx84qina','DEV-NAME-001-STD',NULL,'Standard',NULL,NULL,NULL,NULL,NULL,649.00,899.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.923','2026-09-18 12:25:20.923'),
('cmu6xls8f00bzum8s4l2pir4w','cmu6xls8c00bxum8sagtw5i3b','DEV-HAMP-001-STD',NULL,'Standard',NULL,NULL,NULL,NULL,NULL,1299.00,1599.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.943','2026-09-18 12:25:20.943'),
('cmu6xls9400c4um8sf1bkly52','cmu6xls9100c2um8soj19y0v4','DEV-FRAME-002-STD',NULL,'Triple slot',NULL,NULL,NULL,NULL,NULL,999.00,1399.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.969','2026-09-18 12:25:20.969'),
('cmu6xls9n00cbum8s29rdf3v5','cmu6xls9l00c9um8smw6yhp41','DEV-MUG-002-STD',NULL,'Set of 2',NULL,NULL,NULL,NULL,NULL,799.00,999.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:20.987','2026-09-18 12:25:20.987'),
('cmu6xlsa400cgum8sssc37poa','cmu6xlsa200ceum8skx3xyiru','DEV-LED-002-STD',NULL,'Desk size',NULL,NULL,NULL,NULL,NULL,1799.00,2299.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:21.004','2026-09-18 12:25:21.004'),
('cmu6xlsar00cnum8sm6xjx0x7','cmu6xlsap00clum8s5hbfrwwk','DEV-CUSH-002-STD',NULL,'Standard',NULL,NULL,NULL,NULL,NULL,549.00,799.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:21.027','2026-09-18 12:25:21.027'),
('cmu6xlsb700csum8ssioa15es','cmu6xlsb500cqum8sn89z28k9','DEV-NAME-002-STD',NULL,'Brass finish',NULL,NULL,NULL,NULL,NULL,899.00,1199.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:21.043','2026-09-18 12:25:21.043'),
('cmu6xlsbs00czum8sm6w7hpxj','cmu6xlsbq00cxum8sd0jh6zv9','DEV-HAMP-002-STD',NULL,'Standard',NULL,NULL,NULL,NULL,NULL,949.00,1199.00,NULL,NULL,NULL,NULL,NULL,25,5,'DENY',1,0,'2026-09-18 12:25:21.064','2026-09-18 12:25:21.064');
/*!40000 ALTER TABLE `ag_product_variants` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_production_jobs`
--

DROP TABLE IF EXISTS `ag_production_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_production_jobs` (
  `id` varchar(191) NOT NULL,
  `order_item_id` varchar(191) NOT NULL,
  `assigned_to_id` varchar(191) DEFAULT NULL,
  `status` enum('NOT_REQUIRED','PENDING','DESIGN_REVIEW','ARTWORK_READY','APPROVED','PRINTING','FRAMING','IN_PRODUCTION','QUALITY_CHECK','REWORK_REQUIRED','READY_TO_PACK','PACKED','COMPLETED','ON_HOLD','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  `priority` int(11) NOT NULL DEFAULT 3,
  `due_at` datetime(3) DEFAULT NULL,
  `internal_notes` text DEFAULT NULL,
  `started_at` datetime(3) DEFAULT NULL,
  `completed_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `public_id` varchar(40) NOT NULL,
  `qc_notes` varchar(500) DEFAULT NULL,
  `qc_result` enum('PENDING','PASSED','FAILED') NOT NULL DEFAULT 'PENDING',
  `rework_count` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_production_jobs_public_id_key` (`public_id`),
  KEY `ag_production_jobs_order_item_id_idx` (`order_item_id`),
  KEY `ag_production_jobs_status_priority_idx` (`status`,`priority`),
  KEY `ag_production_jobs_assigned_to_id_idx` (`assigned_to_id`),
  CONSTRAINT `ag_production_jobs_assigned_to_id_fkey` FOREIGN KEY (`assigned_to_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_production_jobs_order_item_id_fkey` FOREIGN KEY (`order_item_id`) REFERENCES `ag_order_items` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_production_jobs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_production_jobs` WRITE;
/*!40000 ALTER TABLE `ag_production_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_production_jobs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_products`
--

DROP TABLE IF EXISTS `ag_products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_products` (
  `id` varchar(191) NOT NULL,
  `public_code` varchar(40) NOT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `short_description` varchar(500) DEFAULT NULL,
  `description` longtext DEFAULT NULL,
  `product_type` enum('STANDARD','PERSONALIZED','BUNDLE','DIGITAL','SERVICE') NOT NULL DEFAULT 'STANDARD',
  `status` enum('DRAFT','ACTIVE','ARCHIVED','OUT_OF_STOCK') NOT NULL DEFAULT 'DRAFT',
  `base_price` decimal(12,2) NOT NULL,
  `compare_at_price` decimal(12,2) DEFAULT NULL,
  `cost_price` decimal(12,2) DEFAULT NULL,
  `tax_percentage` decimal(5,2) NOT NULL DEFAULT 0.00,
  `hsn_code` varchar(20) DEFAULT NULL,
  `is_personalizable` tinyint(1) NOT NULL DEFAULT 0,
  `is_made_to_order` tinyint(1) NOT NULL DEFAULT 0,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `seo_title` varchar(180) DEFAULT NULL,
  `seo_description` varchar(320) DEFAULT NULL,
  `published_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_products_public_code_key` (`public_code`),
  UNIQUE KEY `ag_products_slug_key` (`slug`),
  KEY `ag_products_status_published_at_idx` (`status`,`published_at`),
  KEY `ag_products_product_type_idx` (`product_type`),
  KEY `ag_products_is_featured_idx` (`is_featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_products`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_products` WRITE;
/*!40000 ALTER TABLE `ag_products` DISABLE KEYS */;
INSERT INTO `ag_products` VALUES
('cmu6xls4w00ayum8s4mqr8yyw','DEV-FRAME-001','[DEV] Classic Photo Frame','dev-classic-photo-frame','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',799.00,1199.00,NULL,18.00,NULL,1,0,1,'[DEV] Classic Photo Frame | Anokha Gift','Development storefront sample: [DEV] Classic Photo Frame.','2026-09-18 12:25:20.815','2026-09-18 12:25:20.816','2026-09-18 12:25:20.816',NULL),
('cmu6xls5t00b5um8s7zcztbww','DEV-MUG-001','[DEV] Heartfelt Message Mug','dev-message-mug','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',449.00,699.00,NULL,18.00,NULL,1,0,1,'[DEV] Heartfelt Message Mug | Anokha Gift','Development storefront sample: [DEV] Heartfelt Message Mug.','2026-09-18 12:25:20.848','2026-09-18 12:25:20.849','2026-09-18 12:25:20.849',NULL),
('cmu6xls6j00bcum8syom30yjn','DEV-LED-001','[DEV] LED Memory Frame','dev-led-memory-frame','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',1499.00,1999.00,NULL,18.00,NULL,1,1,1,'[DEV] LED Memory Frame | Anokha Gift','Development storefront sample: [DEV] LED Memory Frame.','2026-09-18 12:25:20.874','2026-09-18 12:25:20.875','2026-09-18 12:25:20.875',NULL),
('cmu6xls7600bjum8sditx2emm','DEV-CUSH-001','[DEV] Photo Print Cushion','dev-photo-cushion','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',899.00,1299.00,NULL,18.00,NULL,1,0,0,'[DEV] Photo Print Cushion | Anokha Gift','Development storefront sample: [DEV] Photo Print Cushion.','2026-09-18 12:25:20.897','2026-09-18 12:25:20.898','2026-09-18 12:25:20.898',NULL),
('cmu6xls7t00bqum8sqx84qina','DEV-NAME-001','[DEV] Wooden Nameplate','dev-wooden-nameplate','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',649.00,899.00,NULL,18.00,NULL,1,1,0,'[DEV] Wooden Nameplate | Anokha Gift','Development storefront sample: [DEV] Wooden Nameplate.','2026-09-18 12:25:20.920','2026-09-18 12:25:20.921','2026-09-18 12:25:20.921',NULL),
('cmu6xls8c00bxum8sagtw5i3b','DEV-HAMP-001','[DEV] Celebration Hamper','dev-celebration-hamper','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','STANDARD','ACTIVE',1299.00,1599.00,NULL,18.00,NULL,0,0,1,'[DEV] Celebration Hamper | Anokha Gift','Development storefront sample: [DEV] Celebration Hamper.','2026-09-18 12:25:20.939','2026-09-18 12:25:20.941','2026-09-18 12:25:20.941',NULL),
('cmu6xls9100c2um8soj19y0v4','DEV-FRAME-002','[DEV] Collage Photo Frame','dev-collage-frame','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',999.00,1399.00,NULL,18.00,NULL,1,1,0,'[DEV] Collage Photo Frame | Anokha Gift','Development storefront sample: [DEV] Collage Photo Frame.','2026-09-18 12:25:20.965','2026-09-18 12:25:20.966','2026-09-18 12:25:20.966',NULL),
('cmu6xls9l00c9um8smw6yhp41','DEV-MUG-002','[DEV] Couple Mug Set','dev-couple-mug-set','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','STANDARD','ACTIVE',799.00,999.00,NULL,18.00,NULL,0,0,0,'[DEV] Couple Mug Set | Anokha Gift','Development storefront sample: [DEV] Couple Mug Set.','2026-09-18 12:25:20.984','2026-09-18 12:25:20.985','2026-09-18 12:25:20.985',NULL),
('cmu6xlsa200ceum8skx3xyiru','DEV-LED-002','[DEV] RGB LED Desk Frame','dev-rgb-led-frame','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',1799.00,2299.00,NULL,18.00,NULL,1,1,1,'[DEV] RGB LED Desk Frame | Anokha Gift','Development storefront sample: [DEV] RGB LED Desk Frame.','2026-09-18 12:25:21.001','2026-09-18 12:25:21.002','2026-09-18 12:25:21.002',NULL),
('cmu6xlsap00clum8s5hbfrwwk','DEV-CUSH-002','[DEV] Quote Cushion','dev-quote-cushion','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','STANDARD','ACTIVE',549.00,799.00,NULL,18.00,NULL,0,0,0,'[DEV] Quote Cushion | Anokha Gift','Development storefront sample: [DEV] Quote Cushion.','2026-09-18 12:25:21.024','2026-09-18 12:25:21.025','2026-09-18 12:25:21.025',NULL),
('cmu6xlsb500cqum8sn89z28k9','DEV-NAME-002','[DEV] Brass Nameplate','dev-brass-nameplate','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','PERSONALIZED','ACTIVE',899.00,1199.00,NULL,18.00,NULL,1,1,0,'[DEV] Brass Nameplate | Anokha Gift','Development storefront sample: [DEV] Brass Nameplate.','2026-09-18 12:25:21.040','2026-09-18 12:25:21.041','2026-09-18 12:25:21.041',NULL),
('cmu6xlsbq00cxum8sd0jh6zv9','DEV-HAMP-002','[DEV] Festive Snack Hamper','dev-festive-snack-hamper','Development sample record for local storefront testing. Not offered for sale.','Development sample record for local storefront testing. Not offered for sale.','STANDARD','ACTIVE',949.00,1199.00,NULL,18.00,NULL,0,0,1,'[DEV] Festive Snack Hamper | Anokha Gift','Development storefront sample: [DEV] Festive Snack Hamper.','2026-09-18 12:25:21.061','2026-09-18 12:25:21.062','2026-09-18 12:25:21.062',NULL);
/*!40000 ALTER TABLE `ag_products` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_recipients`
--

DROP TABLE IF EXISTS `ag_recipients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_recipients` (
  `id` varchar(191) NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(160) NOT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `status` enum('DRAFT','ACTIVE','ARCHIVED','OUT_OF_STOCK') NOT NULL DEFAULT 'ACTIVE',
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `description` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_recipients_slug_key` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_recipients`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_recipients` WRITE;
/*!40000 ALTER TABLE `ag_recipients` DISABLE KEYS */;
INSERT INTO `ag_recipients` VALUES
('cmu6xls3z00ajum8s9l69r3zm','For Her','for-her','/placeholders/recipient-her.svg','ACTIVE',1,'2026-09-18 12:25:20.783','2026-09-18 12:25:20.783','Gift ideas curated for her.'),
('cmu6xls4200akum8sr39uznzn','For Him','for-him','/placeholders/recipient-him.svg','ACTIVE',2,'2026-09-18 12:25:20.786','2026-09-18 12:25:20.786','Gift ideas curated for him.'),
('cmu6xls4400alum8so4wxv1s5','Couples','couples','/placeholders/recipient-couples.svg','ACTIVE',3,'2026-09-18 12:25:20.788','2026-09-18 12:25:20.788','Gifts for couples and partners.'),
('cmu6xls4600amum8sngkrkvv6','Parents','parents','/placeholders/recipient-parents.svg','ACTIVE',4,'2026-09-18 12:25:20.790','2026-09-18 12:25:20.790','Thoughtful gifts for parents and elders.'),
('cmu6xls4800anum8s6h1sseuu','Kids','kids','/placeholders/recipient-kids.svg','ACTIVE',5,'2026-09-18 12:25:20.792','2026-09-18 12:25:20.792','Age-appropriate gifts for children.'),
('cmu6xls4a00aoum8sy39ex5ky','Friends','friends','/placeholders/recipient-friends.svg','ACTIVE',6,'2026-09-18 12:25:20.794','2026-09-18 12:25:20.794','Casual and fun gifts for friends.');
/*!40000 ALTER TABLE `ag_recipients` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_refunds`
--

DROP TABLE IF EXISTS `ag_refunds`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_refunds` (
  `id` varchar(191) NOT NULL,
  `payment_id` varchar(191) NOT NULL,
  `order_id` varchar(191) NOT NULL,
  `provider_refund_id` varchar(120) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `status` enum('REQUESTED','PENDING','PROCESSING','PROCESSED','FAILED','CANCELLED','MANUAL_REVIEW') NOT NULL DEFAULT 'REQUESTED',
  `reason` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `currency` varchar(3) NOT NULL DEFAULT 'INR',
  `idempotency_key` varchar(80) NOT NULL,
  `initiated_by_id` varchar(191) DEFAULT NULL,
  `needs_review` tinyint(1) NOT NULL DEFAULT 0,
  `processed_at` datetime(3) DEFAULT NULL,
  `public_id` varchar(40) NOT NULL,
  `reconciliation_status` enum('NONE','PENDING','MATCHED','MISMATCH','NEEDS_REVIEW') NOT NULL DEFAULT 'NONE',
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_refunds_public_id_key` (`public_id`),
  UNIQUE KEY `ag_refunds_idempotency_key_key` (`idempotency_key`),
  UNIQUE KEY `ag_refunds_provider_refund_id_key` (`provider_refund_id`),
  KEY `ag_refunds_order_id_idx` (`order_id`),
  KEY `ag_refunds_status_idx` (`status`),
  KEY `ag_refunds_payment_id_fkey` (`payment_id`),
  KEY `ag_refunds_initiated_by_id_fkey` (`initiated_by_id`),
  CONSTRAINT `ag_refunds_initiated_by_id_fkey` FOREIGN KEY (`initiated_by_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_refunds_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_refunds_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `ag_payments` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_refunds`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_refunds` WRITE;
/*!40000 ALTER TABLE `ag_refunds` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_refunds` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_role_permissions`
--

DROP TABLE IF EXISTS `ag_role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_role_permissions` (
  `id` varchar(191) NOT NULL,
  `role_id` varchar(191) NOT NULL,
  `permission_id` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_role_permissions_role_id_permission_id_key` (`role_id`,`permission_id`),
  KEY `ag_role_permissions_permission_id_fkey` (`permission_id`),
  CONSTRAINT `ag_role_permissions_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `ag_permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_role_permissions_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `ag_roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_role_permissions`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_role_permissions` WRITE;
/*!40000 ALTER TABLE `ag_role_permissions` DISABLE KEYS */;
INSERT INTO `ag_role_permissions` VALUES
('cmu6xlrgr0023um8sj0gge8xu','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrd8000aum8seezxn09m','2026-09-18 12:25:19.946'),
('cmu6xlrgu0025um8sxxtpdeoq','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdb000bum8skvb8uthu','2026-09-18 12:25:19.950'),
('cmu6xlrgv0027um8sjse9br3j','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdd000cum8s4ira929z','2026-09-18 12:25:19.952'),
('cmu6xlrgx0029um8srawjjbq0','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdf000dum8scpjq481m','2026-09-18 12:25:19.953'),
('cmu6xlrgz002bum8seyr8de7j','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdh000eum8sgujaqttg','2026-09-18 12:25:19.955'),
('cmu6xlrh1002dum8shphu7j5u','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdi000fum8sv472rydb','2026-09-18 12:25:19.957'),
('cmu6xlrh2002fum8sx8wlfv0g','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdk000gum8stcut4584','2026-09-18 12:25:19.959'),
('cmu6xlrh5002hum8s1gehn8bu','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdm000hum8stqnzwra3','2026-09-18 12:25:19.961'),
('cmu6xlrh6002jum8s19jgj5vt','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdo000ium8sdzsm66hd','2026-09-18 12:25:19.963'),
('cmu6xlrh9002lum8s28w34430','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdq000jum8s92x5ciga','2026-09-18 12:25:19.965'),
('cmu6xlrhc002num8sx06y4pj2','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrds000kum8sjzdbv8q0','2026-09-18 12:25:19.968'),
('cmu6xlrhf002pum8ssapoyegh','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdt000lum8slhz8mh2x','2026-09-18 12:25:19.972'),
('cmu6xlrhi002rum8skb0xzqw2','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdv000mum8sxpc7g1gq','2026-09-18 12:25:19.974'),
('cmu6xlrhl002tum8shtjpdqcq','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdx000num8svd4g7buu','2026-09-18 12:25:19.977'),
('cmu6xlrhn002vum8suw6pgnzn','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrdy000oum8s4doyuh8o','2026-09-18 12:25:19.979'),
('cmu6xlrhp002xum8skybymia8','cmu6xlrc70000um8s4d1eyd5w','cmu6xlre0000pum8ssrtp3yx0','2026-09-18 12:25:19.981'),
('cmu6xlrhr002zum8sxx5m89n2','cmu6xlrc70000um8s4d1eyd5w','cmu6xlre2000qum8shc3x2ui6','2026-09-18 12:25:19.983'),
('cmu6xlrhs0031um8stwtvdy9f','cmu6xlrc70000um8s4d1eyd5w','cmu6xlre4000rum8s8pymg5po','2026-09-18 12:25:19.985'),
('cmu6xlrhu0033um8sviybi4n2','cmu6xlrc70000um8s4d1eyd5w','cmu6xlre6000sum8sckocw0z9','2026-09-18 12:25:19.987'),
('cmu6xlrhw0035um8s285egbvr','cmu6xlrc70000um8s4d1eyd5w','cmu6xlre7000tum8sah1ljmlh','2026-09-18 12:25:19.988'),
('cmu6xlrhy0037um8sen5zwhrz','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrea000uum8sedl71yye','2026-09-18 12:25:19.991'),
('cmu6xlri00039um8sv1lncjl4','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrec000vum8snbzvc40x','2026-09-18 12:25:19.993'),
('cmu6xlri2003bum8s4bnmy9vb','cmu6xlrc70000um8s4d1eyd5w','cmu6xlree000wum8s88bk4gc6','2026-09-18 12:25:19.994'),
('cmu6xlri4003dum8sfdbfr6ha','cmu6xlrc70000um8s4d1eyd5w','cmu6xlref000xum8sl7mn253g','2026-09-18 12:25:19.997'),
('cmu6xlri6003fum8sejsxcgv0','cmu6xlrc70000um8s4d1eyd5w','cmu6xlreh000yum8sq8rqpzb6','2026-09-18 12:25:19.999'),
('cmu6xlri8003hum8sj7gbveqz','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrej000zum8stoedj7ky','2026-09-18 12:25:20.001'),
('cmu6xlria003jum8sxd6gjcjk','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrel0010um8sbcohqea0','2026-09-18 12:25:20.002'),
('cmu6xlric003lum8sd6d185z6','cmu6xlrc70000um8s4d1eyd5w','cmu6xlren0011um8sqctau5c9','2026-09-18 12:25:20.004'),
('cmu6xlrie003num8sfq4mn15r','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrep0012um8sr64ddvu2','2026-09-18 12:25:20.006'),
('cmu6xlrif003pum8sopbr3i6w','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrer0013um8sk2dbgf6g','2026-09-18 12:25:20.008'),
('cmu6xlrih003rum8sakz16307','cmu6xlrc70000um8s4d1eyd5w','cmu6xlret0014um8szu6xri4s','2026-09-18 12:25:20.010'),
('cmu6xlrij003tum8sm6ewcbc3','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrev0015um8sbayd86gm','2026-09-18 12:25:20.012'),
('cmu6xlril003vum8sg8ny981s','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrex0016um8sgs027nbf','2026-09-18 12:25:20.014'),
('cmu6xlrin003xum8s1tanhu19','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrez0017um8sksx85h04','2026-09-18 12:25:20.016'),
('cmu6xlrip003zum8s4yfgqr2y','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrf10018um8shbo7d6qr','2026-09-18 12:25:20.018'),
('cmu6xlrir0041um8shlczc6f1','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrf30019um8sszl4tcgb','2026-09-18 12:25:20.020'),
('cmu6xlrit0043um8ssah8pem4','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrf5001aum8spgy2bgnl','2026-09-18 12:25:20.022'),
('cmu6xlriv0045um8stichzxyx','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrf6001bum8sje6ij0hv','2026-09-18 12:25:20.024'),
('cmu6xlrix0047um8scnfdiu70','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrf9001cum8s3hhc1au8','2026-09-18 12:25:20.026'),
('cmu6xlriz0049um8s8mo32qrh','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfb001dum8sxcdrlkqc','2026-09-18 12:25:20.028'),
('cmu6xlrj1004bum8so0hlitod','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfd001eum8s75uqk1v0','2026-09-18 12:25:20.030'),
('cmu6xlrj3004dum8s6gpsw4xz','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrff001fum8sscnifefq','2026-09-18 12:25:20.032'),
('cmu6xlrj5004fum8s6tcy0gdv','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfh001gum8sa5jtgnkk','2026-09-18 12:25:20.034'),
('cmu6xlrj7004hum8slltuq0fn','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfj001hum8sdd6kum32','2026-09-18 12:25:20.036'),
('cmu6xlrj9004jum8ssc13la96','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfk001ium8s8k9sk93k','2026-09-18 12:25:20.038'),
('cmu6xlrjb004lum8sx3xqd78n','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfn001jum8ssdznjyrk','2026-09-18 12:25:20.040'),
('cmu6xlrjd004num8su6og1qmu','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfp001kum8sj3nt1wvx','2026-09-18 12:25:20.041'),
('cmu6xlrjf004pum8sa11ubp2l','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfq001lum8sy6g4fjyf','2026-09-18 12:25:20.043'),
('cmu6xlrjh004rum8s700is3na','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrft001mum8s73bpfnpv','2026-09-18 12:25:20.046'),
('cmu6xlrjj004tum8sg7i1o5os','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfv001num8s2la5nh5b','2026-09-18 12:25:20.048'),
('cmu6xlrjl004vum8sohv4x4of','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfx001oum8sfobimjzq','2026-09-18 12:25:20.050'),
('cmu6xlrjo004xum8s19tzdkmd','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrfy001pum8syfnh1x5r','2026-09-18 12:25:20.052'),
('cmu6xlrjq004zum8st4gz2adl','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrg0001qum8sao8b27li','2026-09-18 12:25:20.055'),
('cmu6xlrjs0051um8skz7401ao','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrg2001rum8skmi3upo1','2026-09-18 12:25:20.057'),
('cmu6xlrju0053um8sdz3zsx6b','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrg4001sum8szpztxydl','2026-09-18 12:25:20.059'),
('cmu6xlrjw0055um8ss4m76eo0','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrg7001tum8sccydn6gp','2026-09-18 12:25:20.061'),
('cmu6xlrjy0057um8s7o179t0p','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrg9001uum8sxs7upg9f','2026-09-18 12:25:20.062'),
('cmu6xlrk00059um8spxt98jxv','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrgb001vum8suxiksayk','2026-09-18 12:25:20.064'),
('cmu6xlrk2005bum8sy1q2hy4d','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrgd001wum8sdno5p7xs','2026-09-18 12:25:20.067'),
('cmu6xlrk5005dum8sadiriz8u','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrgf001xum8sbmz8luqg','2026-09-18 12:25:20.069'),
('cmu6xlrk6005fum8slc3rdcbr','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrgg001yum8scaigr9i4','2026-09-18 12:25:20.071'),
('cmu6xlrk8005hum8sf9hscx2l','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrgi001zum8s55asbesw','2026-09-18 12:25:20.073'),
('cmu6xlrka005jum8sl2eusnhm','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrgk0020um8skbzey3fk','2026-09-18 12:25:20.075'),
('cmu6xlrkc005lum8sy978cw8u','cmu6xlrc70000um8s4d1eyd5w','cmu6xlrgm0021um8svn9grdcm','2026-09-18 12:25:20.076'),
('cmu6xlrkf005num8sorm2mvil','cmu6xlrcq0001um8sh2zb62od','cmu6xlrdy000oum8s4doyuh8o','2026-09-18 12:25:20.080'),
('cmu6xlrkh005pum8s8socai6f','cmu6xlrcq0001um8sh2zb62od','cmu6xlrd8000aum8seezxn09m','2026-09-18 12:25:20.082'),
('cmu6xlrkk005rum8s3sqxaafc','cmu6xlrcq0001um8sh2zb62od','cmu6xlrdb000bum8skvb8uthu','2026-09-18 12:25:20.084'),
('cmu6xlrkm005tum8slsl4cepa','cmu6xlrcq0001um8sh2zb62od','cmu6xlre0000pum8ssrtp3yx0','2026-09-18 12:25:20.087'),
('cmu6xlrko005vum8sgfs09oa8','cmu6xlrcq0001um8sh2zb62od','cmu6xlre2000qum8shc3x2ui6','2026-09-18 12:25:20.089'),
('cmu6xlrkq005xum8swefto7hr','cmu6xlrcq0001um8sh2zb62od','cmu6xlre4000rum8s8pymg5po','2026-09-18 12:25:20.091'),
('cmu6xlrkt005zum8s8o3nyx9e','cmu6xlrcq0001um8sh2zb62od','cmu6xlre6000sum8sckocw0z9','2026-09-18 12:25:20.093'),
('cmu6xlrkv0061um8s7u39vzu7','cmu6xlrcq0001um8sh2zb62od','cmu6xlre7000tum8sah1ljmlh','2026-09-18 12:25:20.095'),
('cmu6xlrkx0063um8s13f61o95','cmu6xlrcq0001um8sh2zb62od','cmu6xlrea000uum8sedl71yye','2026-09-18 12:25:20.098'),
('cmu6xlrkz0065um8sa7fo660d','cmu6xlrcq0001um8sh2zb62od','cmu6xlrec000vum8snbzvc40x','2026-09-18 12:25:20.100'),
('cmu6xlrl20067um8s2igp1oom','cmu6xlrcq0001um8sh2zb62od','cmu6xlree000wum8s88bk4gc6','2026-09-18 12:25:20.103'),
('cmu6xlrl50069um8sk9i3oqsh','cmu6xlrcq0001um8sh2zb62od','cmu6xlref000xum8sl7mn253g','2026-09-18 12:25:20.105'),
('cmu6xlrl7006bum8sxfn2bzh5','cmu6xlrcq0001um8sh2zb62od','cmu6xlreh000yum8sq8rqpzb6','2026-09-18 12:25:20.107'),
('cmu6xlrl9006dum8sncfpbn2k','cmu6xlrcq0001um8sh2zb62od','cmu6xlrej000zum8stoedj7ky','2026-09-18 12:25:20.109'),
('cmu6xlrlb006fum8sr3sxq4f2','cmu6xlrcq0001um8sh2zb62od','cmu6xlrel0010um8sbcohqea0','2026-09-18 12:25:20.112'),
('cmu6xlrle006hum8sipwpy4sc','cmu6xlrcq0001um8sh2zb62od','cmu6xlrez0017um8sksx85h04','2026-09-18 12:25:20.114'),
('cmu6xlrlg006jum8ssc5al52y','cmu6xlrcq0001um8sh2zb62od','cmu6xlrf10018um8shbo7d6qr','2026-09-18 12:25:20.116'),
('cmu6xlrli006lum8s8uwkgpgy','cmu6xlrcq0001um8sh2zb62od','cmu6xlrf30019um8sszl4tcgb','2026-09-18 12:25:20.118'),
('cmu6xlrlk006num8suf9bxlgq','cmu6xlrcq0001um8sh2zb62od','cmu6xlrf5001aum8spgy2bgnl','2026-09-18 12:25:20.121'),
('cmu6xlrln006pum8sn6h0x04z','cmu6xlrcq0001um8sh2zb62od','cmu6xlrf6001bum8sje6ij0hv','2026-09-18 12:25:20.123'),
('cmu6xlrlp006rum8stf6hx0r4','cmu6xlrcq0001um8sh2zb62od','cmu6xlrf9001cum8s3hhc1au8','2026-09-18 12:25:20.125'),
('cmu6xlrlr006tum8smg4scr9q','cmu6xlrcs0002um8sod42e1sc','cmu6xlrdy000oum8s4doyuh8o','2026-09-18 12:25:20.128'),
('cmu6xlrlt006vum8sq9hbzx0s','cmu6xlrcs0002um8sod42e1sc','cmu6xlrdo000ium8sdzsm66hd','2026-09-18 12:25:20.130'),
('cmu6xlrlv006xum8si56zl3d5','cmu6xlrcs0002um8sod42e1sc','cmu6xlrdq000jum8s92x5ciga','2026-09-18 12:25:20.132'),
('cmu6xlrly006zum8skeqpp70m','cmu6xlrcs0002um8sod42e1sc','cmu6xlren0011um8sqctau5c9','2026-09-18 12:25:20.134'),
('cmu6xlrm00071um8su21u312g','cmu6xlrcs0002um8sod42e1sc','cmu6xlrep0012um8sr64ddvu2','2026-09-18 12:25:20.137'),
('cmu6xlrm30073um8sii39pumy','cmu6xlrcs0002um8sod42e1sc','cmu6xlrer0013um8sk2dbgf6g','2026-09-18 12:25:20.139'),
('cmu6xlrm50075um8szu2s0hjd','cmu6xlrcs0002um8sod42e1sc','cmu6xlret0014um8szu6xri4s','2026-09-18 12:25:20.141'),
('cmu6xlrm80077um8srcc05drc','cmu6xlrcu0003um8sca57xo2s','cmu6xlrdy000oum8s4doyuh8o','2026-09-18 12:25:20.144'),
('cmu6xlrma0079um8s7ais2i9h','cmu6xlrcu0003um8sca57xo2s','cmu6xlrdd000cum8s4ira929z','2026-09-18 12:25:20.146'),
('cmu6xlrmc007bum8sokggjnlu','cmu6xlrcu0003um8sca57xo2s','cmu6xlrfb001dum8sxcdrlkqc','2026-09-18 12:25:20.149'),
('cmu6xlrmf007dum8se9x7dfyc','cmu6xlrcu0003um8sca57xo2s','cmu6xlrg9001uum8sxs7upg9f','2026-09-18 12:25:20.152'),
('cmu6xlrmi007fum8sy6acfdxs','cmu6xlrcu0003um8sca57xo2s','cmu6xlrdh000eum8sgujaqttg','2026-09-18 12:25:20.154'),
('cmu6xlrmk007hum8sv94hp6pm','cmu6xlrcu0003um8sca57xo2s','cmu6xlrfd001eum8s75uqk1v0','2026-09-18 12:25:20.157'),
('cmu6xlrmn007jum8ssesnwid5','cmu6xlrcu0003um8sca57xo2s','cmu6xlrff001fum8sscnifefq','2026-09-18 12:25:20.159'),
('cmu6xlrmo007lum8syfh18t87','cmu6xlrcu0003um8sca57xo2s','cmu6xlrfq001lum8sy6g4fjyf','2026-09-18 12:25:20.161'),
('cmu6xlrmr007num8sy0u9iylk','cmu6xlrcu0003um8sca57xo2s','cmu6xlrfh001gum8sa5jtgnkk','2026-09-18 12:25:20.163'),
('cmu6xlrmt007pum8sfqvbgms7','cmu6xlrcu0003um8sca57xo2s','cmu6xlrgk0020um8skbzey3fk','2026-09-18 12:25:20.166'),
('cmu6xlrmw007rum8saj6y4diy','cmu6xlrd10006um8snch3lv0m','cmu6xlrdy000oum8s4doyuh8o','2026-09-18 12:25:20.169'),
('cmu6xlrmz007tum8sagajg2ix','cmu6xlrd10006um8snch3lv0m','cmu6xlrdh000eum8sgujaqttg','2026-09-18 12:25:20.171'),
('cmu6xlrn1007vum8sf9jfw4ig','cmu6xlrd10006um8snch3lv0m','cmu6xlrfd001eum8s75uqk1v0','2026-09-18 12:25:20.174'),
('cmu6xlrn4007xum8sqi3lsqgl','cmu6xlrd10006um8snch3lv0m','cmu6xlrff001fum8sscnifefq','2026-09-18 12:25:20.176'),
('cmu6xlrn6007zum8sknuspjht','cmu6xlrd10006um8snch3lv0m','cmu6xlrdd000cum8s4ira929z','2026-09-18 12:25:20.179'),
('cmu6xlrn90081um8sp5o5i2vk','cmu6xlrd10006um8snch3lv0m','cmu6xlrfb001dum8sxcdrlkqc','2026-09-18 12:25:20.181'),
('cmu6xlrnb0083um8s8ad65yqw','cmu6xlrd10006um8snch3lv0m','cmu6xlrgb001vum8suxiksayk','2026-09-18 12:25:20.183'),
('cmu6xlrnd0085um8syki4xrmq','cmu6xlrd10006um8snch3lv0m','cmu6xlrgd001wum8sdno5p7xs','2026-09-18 12:25:20.186'),
('cmu6xlrng0087um8s7i91allb','cmu6xlrd10006um8snch3lv0m','cmu6xlrgf001xum8sbmz8luqg','2026-09-18 12:25:20.188'),
('cmu6xlrni0089um8sd1pmmtyi','cmu6xlrd10006um8snch3lv0m','cmu6xlrgg001yum8scaigr9i4','2026-09-18 12:25:20.190'),
('cmu6xlrnk008bum8sdr50t3wo','cmu6xlrd10006um8snch3lv0m','cmu6xlrgi001zum8s55asbesw','2026-09-18 12:25:20.193'),
('cmu6xlrnn008dum8sjnwv2fzx','cmu6xlrcz0005um8srp83x5qe','cmu6xlrdy000oum8s4doyuh8o','2026-09-18 12:25:20.196'),
('cmu6xlrnq008fum8s1g04g9ft','cmu6xlrcz0005um8srp83x5qe','cmu6xlrfb001dum8sxcdrlkqc','2026-09-18 12:25:20.198'),
('cmu6xlrns008hum8sir9qyr1p','cmu6xlrcz0005um8srp83x5qe','cmu6xlrfh001gum8sa5jtgnkk','2026-09-18 12:25:20.200'),
('cmu6xlrnu008jum8sa2ul1vun','cmu6xlrcz0005um8srp83x5qe','cmu6xlrfj001hum8sdd6kum32','2026-09-18 12:25:20.202'),
('cmu6xlrnx008lum8s78kgr6to','cmu6xlrcz0005um8srp83x5qe','cmu6xlrfk001ium8s8k9sk93k','2026-09-18 12:25:20.205'),
('cmu6xlrnz008num8s0lmcmgp1','cmu6xlrcz0005um8srp83x5qe','cmu6xlrfn001jum8ssdznjyrk','2026-09-18 12:25:20.207'),
('cmu6xlro1008pum8s2hj6yktb','cmu6xlrcz0005um8srp83x5qe','cmu6xlrfp001kum8sj3nt1wvx','2026-09-18 12:25:20.210'),
('cmu6xlro5008rum8se6s7bu8o','cmu6xlrd30007um8sag0ap89d','cmu6xlrdy000oum8s4doyuh8o','2026-09-18 12:25:20.213'),
('cmu6xlro7008tum8sfle3gpf3','cmu6xlrd30007um8sag0ap89d','cmu6xlrfb001dum8sxcdrlkqc','2026-09-18 12:25:20.216'),
('cmu6xlroa008vum8s6slyuutq','cmu6xlrd30007um8sag0ap89d','cmu6xlrgg001yum8scaigr9i4','2026-09-18 12:25:20.218'),
('cmu6xlroc008xum8s481tc6s6','cmu6xlrd30007um8sag0ap89d','cmu6xlrfq001lum8sy6g4fjyf','2026-09-18 12:25:20.221'),
('cmu6xlroe008zum8so70whqmv','cmu6xlrd30007um8sag0ap89d','cmu6xlrft001mum8s73bpfnpv','2026-09-18 12:25:20.223'),
('cmu6xlroh0091um8sggwe58hp','cmu6xlrd30007um8sag0ap89d','cmu6xlrfv001num8s2la5nh5b','2026-09-18 12:25:20.225'),
('cmu6xlroj0093um8shtkfqjk7','cmu6xlrd30007um8sag0ap89d','cmu6xlrfx001oum8sfobimjzq','2026-09-18 12:25:20.228'),
('cmu6xlrol0095um8sjaexavcp','cmu6xlrd30007um8sag0ap89d','cmu6xlrfy001pum8syfnh1x5r','2026-09-18 12:25:20.230'),
('cmu6xlroo0097um8ssgrx8yz7','cmu6xlrd30007um8sag0ap89d','cmu6xlrg0001qum8sao8b27li','2026-09-18 12:25:20.232'),
('cmu6xlroq0099um8smi846g6q','cmu6xlrd30007um8sag0ap89d','cmu6xlrg2001rum8skmi3upo1','2026-09-18 12:25:20.234'),
('cmu6xlros009bum8s6cbmr15g','cmu6xlrd30007um8sag0ap89d','cmu6xlrg4001sum8szpztxydl','2026-09-18 12:25:20.237'),
('cmu6xlrov009dum8sl4x09y8w','cmu6xlrd30007um8sag0ap89d','cmu6xlrg7001tum8sccydn6gp','2026-09-18 12:25:20.239'),
('cmu6xlroy009fum8s9oj2f7mk','cmu6xlrd50008um8sbixf4wf2','cmu6xlrfb001dum8sxcdrlkqc','2026-09-18 12:25:20.242'),
('cmu6xlrp0009hum8sm9pxu2o4','cmu6xlrd50008um8sbixf4wf2','cmu6xlrgk0020um8skbzey3fk','2026-09-18 12:25:20.245');
/*!40000 ALTER TABLE `ag_role_permissions` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_roles`
--

DROP TABLE IF EXISTS `ag_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_roles` (
  `id` varchar(191) NOT NULL,
  `code` varchar(64) NOT NULL,
  `name` varchar(120) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_roles_code_key` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_roles`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_roles` WRITE;
/*!40000 ALTER TABLE `ag_roles` DISABLE KEYS */;
INSERT INTO `ag_roles` VALUES
('cmu6xlrc70000um8s4d1eyd5w','SUPER_ADMIN','Super Admin','Full platform access',1,'2026-09-18 12:25:19.782','2026-09-18 12:25:19.782'),
('cmu6xlrcq0001um8sh2zb62od','CATALOGUE_MANAGER','Catalogue Manager','Manage products and collections',1,'2026-09-18 12:25:19.802','2026-09-18 12:25:19.802'),
('cmu6xlrcs0002um8sod42e1sc','CONTENT_MANAGER','Content Manager','Manage CMS, banners and blog',1,'2026-09-18 12:25:19.804','2026-09-18 12:25:19.804'),
('cmu6xlrcu0003um8sca57xo2s','ORDER_MANAGER','Order Manager','Manage orders and fulfilment',1,'2026-09-18 12:25:19.807','2026-09-18 12:25:19.807'),
('cmu6xlrcx0004um8smthxfjg4','DESIGNER','Designer','Review personalization artwork',1,'2026-09-18 12:25:19.809','2026-09-18 12:25:19.809'),
('cmu6xlrcz0005um8srp83x5qe','PRODUCTION','Production','Manage production jobs',1,'2026-09-18 12:25:19.811','2026-09-18 12:25:19.811'),
('cmu6xlrd10006um8snch3lv0m','ACCOUNTS','Accounts','Payments and refunds',1,'2026-09-18 12:25:19.813','2026-09-18 12:25:19.813'),
('cmu6xlrd30007um8sag0ap89d','DISPATCH','Dispatch','Shipments and logistics',1,'2026-09-18 12:25:19.815','2026-09-18 12:25:19.815'),
('cmu6xlrd50008um8sbixf4wf2','CUSTOMER_SUPPORT','Customer Support','Customer service',1,'2026-09-18 12:25:19.817','2026-09-18 12:25:19.817'),
('cmu6xlrd60009um8sugkzsunm','CUSTOMER','Customer','Storefront customer role',1,'2026-09-18 12:25:19.819','2026-09-18 12:25:19.819');
/*!40000 ALTER TABLE `ag_roles` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_shipment_tracking_events`
--

DROP TABLE IF EXISTS `ag_shipment_tracking_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_shipment_tracking_events` (
  `id` varchar(191) NOT NULL,
  `shipment_id` varchar(191) NOT NULL,
  `provider_event_id` varchar(160) NOT NULL,
  `status` varchar(80) NOT NULL,
  `location` varchar(200) DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL,
  `event_at` datetime(3) NOT NULL,
  `received_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `is_customer_visible` tinyint(1) NOT NULL DEFAULT 1,
  `normalized_status` varchar(80) DEFAULT NULL,
  `payload_hash` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_shipment_tracking_events_shipment_id_provider_event_id_key` (`shipment_id`,`provider_event_id`),
  KEY `ag_shipment_tracking_events_event_at_idx` (`event_at`),
  CONSTRAINT `ag_shipment_tracking_events_shipment_id_fkey` FOREIGN KEY (`shipment_id`) REFERENCES `ag_shipments` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_shipment_tracking_events`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_shipment_tracking_events` WRITE;
/*!40000 ALTER TABLE `ag_shipment_tracking_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_shipment_tracking_events` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_shipments`
--

DROP TABLE IF EXISTS `ag_shipments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_shipments` (
  `id` varchar(191) NOT NULL,
  `order_id` varchar(191) NOT NULL,
  `shipping_provider` varchar(60) NOT NULL DEFAULT 'shiprocket',
  `provider_shipment_id` varchar(120) DEFAULT NULL,
  `awb_number` varchar(80) DEFAULT NULL,
  `courier_name` varchar(120) DEFAULT NULL,
  `status` enum('PENDING','SERVICEABILITY_PENDING','READY_TO_SHIP','CREATED','AWB_ASSIGNED','LABEL_CREATED','PICKUP_SCHEDULED','PICKED_UP','IN_TRANSIT','OUT_FOR_DELIVERY','DELIVERED','DELIVERY_FAILED','FAILED','RTO_INITIATED','RTO_IN_TRANSIT','RTO_DELIVERED','RETURNED','CANCELLED','EXCEPTION') NOT NULL DEFAULT 'PENDING',
  `weight_grams` int(11) DEFAULT NULL,
  `length_cm` decimal(8,2) DEFAULT NULL,
  `width_cm` decimal(8,2) DEFAULT NULL,
  `height_cm` decimal(8,2) DEFAULT NULL,
  `shipping_cost` decimal(12,2) DEFAULT NULL,
  `label_url` varchar(500) DEFAULT NULL,
  `manifest_url` varchar(500) DEFAULT NULL,
  `estimated_delivery_at` datetime(3) DEFAULT NULL,
  `picked_up_at` datetime(3) DEFAULT NULL,
  `shipped_at` datetime(3) DEFAULT NULL,
  `delivered_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `courier_id` varchar(40) DEFAULT NULL,
  `idempotency_key` varchar(80) NOT NULL,
  `label_storage_key` varchar(500) DEFAULT NULL,
  `last_error_summary` varchar(500) DEFAULT NULL,
  `manifest_storage_key` varchar(500) DEFAULT NULL,
  `package_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`package_snapshot`)),
  `pickup_reference` varchar(120) DEFAULT NULL,
  `pickup_scheduled_at` datetime(3) DEFAULT NULL,
  `provider_order_id` varchar(120) DEFAULT NULL,
  `public_id` varchar(40) NOT NULL,
  `request_fingerprint` varchar(64) DEFAULT NULL,
  `volumetric_weight_grams` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_shipments_public_id_key` (`public_id`),
  UNIQUE KEY `ag_shipments_idempotency_key_key` (`idempotency_key`),
  UNIQUE KEY `ag_shipments_provider_shipment_id_key` (`provider_shipment_id`),
  UNIQUE KEY `ag_shipments_awb_number_key` (`awb_number`),
  KEY `ag_shipments_order_id_idx` (`order_id`),
  KEY `ag_shipments_status_idx` (`status`),
  KEY `ag_shipments_provider_order_id_idx` (`provider_order_id`),
  CONSTRAINT `ag_shipments_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_shipments`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_shipments` WRITE;
/*!40000 ALTER TABLE `ag_shipments` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_shipments` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_shipping_webhook_events`
--

DROP TABLE IF EXISTS `ag_shipping_webhook_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_shipping_webhook_events` (
  `id` varchar(191) NOT NULL,
  `provider` varchar(40) NOT NULL DEFAULT 'shiprocket',
  `provider_event_id` varchar(190) NOT NULL,
  `event_type` varchar(120) NOT NULL,
  `process_status` enum('RECEIVED','PROCESSED','FAILED','IGNORED') NOT NULL DEFAULT 'RECEIVED',
  `payload_hash` varchar(128) NOT NULL,
  `error_summary` varchar(500) DEFAULT NULL,
  `received_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `processed_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_shipping_webhook_events_provider_event_id_key` (`provider_event_id`),
  KEY `ag_shipping_webhook_events_process_status_received_at_idx` (`process_status`,`received_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_shipping_webhook_events`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_shipping_webhook_events` WRITE;
/*!40000 ALTER TABLE `ag_shipping_webhook_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_shipping_webhook_events` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_site_settings`
--

DROP TABLE IF EXISTS `ag_site_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_site_settings` (
  `id` varchar(191) NOT NULL,
  `key` varchar(120) NOT NULL,
  `value` text NOT NULL,
  `value_type` enum('STRING','NUMBER','BOOLEAN','JSON') NOT NULL DEFAULT 'STRING',
  `group_name` varchar(80) NOT NULL DEFAULT 'general',
  `is_public` tinyint(1) NOT NULL DEFAULT 0,
  `description` varchar(500) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_site_settings_key_key` (`key`),
  KEY `ag_site_settings_group_name_idx` (`group_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_site_settings`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_site_settings` WRITE;
/*!40000 ALTER TABLE `ag_site_settings` DISABLE KEYS */;
INSERT INTO `ag_site_settings` VALUES
('cmu6xlsd500dfum8sdrc7wjlm','brand.name','Anokha Gift','STRING','brand',1,NULL,'2026-09-18 12:25:21.113','2026-09-18 12:25:21.113'),
('cmu6xlsd700dgum8sgb1cu8mx','brand.tagline','Thoughtful Gifts • Happy Moments','STRING','brand',1,NULL,'2026-09-18 12:25:21.115','2026-09-18 12:25:21.115'),
('cmu6xlsd900dhum8s61fhxdbc','shipping.free_threshold_inr','999','NUMBER','shipping',1,NULL,'2026-09-18 12:25:21.117','2026-09-18 12:25:21.117'),
('cmu6xlsda00dium8swbv5s0s1','shipping.flat_charge_inr','79','NUMBER','shipping',0,NULL,'2026-09-18 12:25:21.119','2026-09-18 12:25:21.119'),
('cmu6xlsdd00djum8sn7ma3880','shipping.pin_deny_list','[\"000000\"]','JSON','shipping',0,NULL,'2026-09-18 12:25:21.121','2026-09-18 12:25:21.121'),
('cmu6xlsdf00dkum8sd2g6da32','shipping.taxable','false','BOOLEAN','shipping',0,NULL,'2026-09-18 12:25:21.123','2026-09-18 12:25:21.123'),
('cmu6xlsdg00dlum8sog273dak','cod.enabled','true','BOOLEAN','checkout',0,NULL,'2026-09-18 12:25:21.125','2026-09-18 12:25:21.125'),
('cmu6xlsdi00dmum8syd247emd','cod.min_order_inr','1','NUMBER','checkout',0,NULL,'2026-09-18 12:25:21.127','2026-09-18 12:25:21.127'),
('cmu6xlsdl00dnum8smaw0zr0r','cod.max_order_inr','25000','NUMBER','checkout',0,NULL,'2026-09-18 12:25:21.129','2026-09-18 12:25:21.129'),
('cmu6xlsdn00doum8ss55cpn9s','cod.surcharge_inr','40','NUMBER','checkout',0,NULL,'2026-09-18 12:25:21.131','2026-09-18 12:25:21.131'),
('cmu6xlsdo00dpum8s9jh5mge5','cod.pin_deny_list','[]','JSON','checkout',0,NULL,'2026-09-18 12:25:21.133','2026-09-18 12:25:21.133'),
('cmu6xlsdq00dqum8ststfco1x','cod.allow_personalized','true','BOOLEAN','checkout',0,NULL,'2026-09-18 12:25:21.135','2026-09-18 12:25:21.135'),
('cmu6xlsds00drum8sp5lidrur','seller.gst_state','MH','STRING','tax',0,NULL,'2026-09-18 12:25:21.137','2026-09-18 12:25:21.137'),
('cmu6xlsdu00dsum8slh49xh82','tax.pricing_policy','TAX_EXCLUSIVE','STRING','tax',0,NULL,'2026-09-18 12:25:21.139','2026-09-18 12:25:21.139'),
('cmu6xlsdw00dtum8sq1dhsi9j','support.whatsapp','+910000000000','STRING','support',1,NULL,'2026-09-18 12:25:21.141','2026-09-18 12:25:21.141'),
('cmu6xlsdy00duum8sa6cts0kj','catalogue.show_dev_samples','true','BOOLEAN','catalogue',0,NULL,'2026-09-18 12:25:21.143','2026-09-18 12:25:21.143'),
('cmu6xlse000dvum8sxzwjzbit','gift_wrap_charge_inr','49.00','NUMBER','cart',1,NULL,'2026-09-18 12:25:21.145','2026-09-18 12:25:21.145'),
('cmu6xlse200dwum8sijcdfwe3','fulfilment.packaging_defaults','{\"packagingWeightGrams\":50,\"packagingLengthCm\":20,\"packagingWidthCm\":15,\"packagingHeightCm\":10,\"volumetricDivisor\":5000}','JSON','fulfilment',0,NULL,'2026-09-18 12:25:21.147','2026-09-18 12:25:21.147'),
('cmu6xlse500dxum8sbrfise31','fulfilment.cancellation_policy','{\"allowCustomerCancelBeforeProduction\":true,\"allowCustomerCancelBeforeShip\":true,\"personalizedRequiresReviewAfterProductionStart\":true}','JSON','fulfilment',0,NULL,'2026-09-18 12:25:21.149','2026-09-18 12:25:21.149');
/*!40000 ALTER TABLE `ag_site_settings` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_tax_invoices`
--

DROP TABLE IF EXISTS `ag_tax_invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_tax_invoices` (
  `id` varchar(191) NOT NULL,
  `invoice_number` varchar(40) NOT NULL,
  `order_id` varchar(191) NOT NULL,
  `status` enum('DRAFT','ISSUED','VOID') NOT NULL DEFAULT 'ISSUED',
  `currency` varchar(3) NOT NULL DEFAULT 'INR',
  `grand_total` decimal(12,2) NOT NULL,
  `snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`snapshot`)),
  `snapshot_hash` varchar(64) NOT NULL,
  `storage_key` varchar(500) DEFAULT NULL,
  `issued_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `generated_by_id` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_tax_invoices_invoice_number_key` (`invoice_number`),
  UNIQUE KEY `ag_tax_invoices_order_id_status_key` (`order_id`,`status`),
  KEY `ag_tax_invoices_issued_at_idx` (`issued_at`),
  KEY `ag_tax_invoices_generated_by_id_fkey` (`generated_by_id`),
  CONSTRAINT `ag_tax_invoices_generated_by_id_fkey` FOREIGN KEY (`generated_by_id`) REFERENCES `ag_users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ag_tax_invoices_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_tax_invoices`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_tax_invoices` WRITE;
/*!40000 ALTER TABLE `ag_tax_invoices` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_tax_invoices` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_user_roles`
--

DROP TABLE IF EXISTS `ag_user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_user_roles` (
  `id` varchar(191) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `role_id` varchar(191) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_user_roles_user_id_role_id_key` (`user_id`,`role_id`),
  KEY `ag_user_roles_role_id_idx` (`role_id`),
  CONSTRAINT `ag_user_roles_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `ag_roles` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ag_user_roles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_user_roles`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_user_roles` WRITE;
/*!40000 ALTER TABLE `ag_user_roles` DISABLE KEYS */;
INSERT INTO `ag_user_roles` VALUES
('cmu6xlrwh009yum8syd7y45w6','cmu6xlrwa009wum8svn9xmduh','cmu6xlrc70000um8s4d1eyd5w','2026-09-18 12:25:20.513'),
('cmu6xls2w00a1um8scpbkh0yl','cmu6xls2o009zum8ssuibe1en','cmu6xlrd60009um8sugkzsunm','2026-09-18 12:25:20.745');
/*!40000 ALTER TABLE `ag_user_roles` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_users`
--

DROP TABLE IF EXISTS `ag_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_users` (
  `id` varchar(191) NOT NULL,
  `public_customer_code` varchar(32) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `email_normalized` varchar(255) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `mobile_normalized` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `email_verified_at` datetime(3) DEFAULT NULL,
  `mobile_verified_at` datetime(3) DEFAULT NULL,
  `status` enum('ACTIVE','INACTIVE','SUSPENDED','PENDING_VERIFICATION') NOT NULL DEFAULT 'PENDING_VERIFICATION',
  `last_login_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  `deleted_at` datetime(3) DEFAULT NULL,
  `privacy_accepted_at` datetime(3) DEFAULT NULL,
  `terms_accepted_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_users_public_customer_code_key` (`public_customer_code`),
  UNIQUE KEY `ag_users_email_normalized_key` (`email_normalized`),
  UNIQUE KEY `ag_users_mobile_normalized_key` (`mobile_normalized`),
  KEY `ag_users_status_idx` (`status`),
  KEY `ag_users_created_at_idx` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_users`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_users` WRITE;
/*!40000 ALTER TABLE `ag_users` DISABLE KEYS */;
INSERT INTO `ag_users` VALUES
('cmu6xlrwa009wum8svn9xmduh','AG-ADMIN-001','Seed','Admin','admin@anokhagift.local','admin@anokhagift.local',NULL,NULL,'$2b$12$cIn68iPRm8Jk1sZX9HW5HewswWNdy5XpAICewauG1qCx0gxBH/24S','2026-09-18 12:25:20.504',NULL,'ACTIVE','2026-09-25 06:09:11.820','2026-09-18 12:25:20.506','2026-09-25 06:09:11.822',NULL,NULL,NULL),
('cmu6xls2o009zum8ssuibe1en','AG-CUST-001','Dev','Customer',NULL,NULL,'9999999999','9999999999','$2b$12$1w3al9Jex4pZFrium1TLNOpjYMRWijluAjGXC/OtQo5mo2sVRtR7i',NULL,'2026-09-18 12:25:20.735','ACTIVE',NULL,'2026-09-18 12:25:20.736','2026-09-18 12:25:20.736',NULL,NULL,NULL);
/*!40000 ALTER TABLE `ag_users` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_wishlist_items`
--

DROP TABLE IF EXISTS `ag_wishlist_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_wishlist_items` (
  `id` varchar(191) NOT NULL,
  `wishlist_id` varchar(191) NOT NULL,
  `product_id` varchar(191) NOT NULL,
  `variant_id` varchar(191) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_wishlist_items_wishlist_id_product_id_variant_id_key` (`wishlist_id`,`product_id`,`variant_id`),
  KEY `ag_wishlist_items_product_id_fkey` (`product_id`),
  KEY `ag_wishlist_items_variant_id_fkey` (`variant_id`),
  CONSTRAINT `ag_wishlist_items_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_wishlist_items_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ag_wishlist_items_wishlist_id_fkey` FOREIGN KEY (`wishlist_id`) REFERENCES `ag_wishlists` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_wishlist_items`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_wishlist_items` WRITE;
/*!40000 ALTER TABLE `ag_wishlist_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_wishlist_items` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `ag_wishlists`
--

DROP TABLE IF EXISTS `ag_wishlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ag_wishlists` (
  `id` varchar(191) NOT NULL,
  `user_id` varchar(191) NOT NULL,
  `name` varchar(120) NOT NULL DEFAULT 'Default',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ag_wishlists_user_id_name_key` (`user_id`,`name`),
  CONSTRAINT `ag_wishlists_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ag_wishlists`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `ag_wishlists` WRITE;
/*!40000 ALTER TABLE `ag_wishlists` DISABLE KEYS */;
/*!40000 ALTER TABLE `ag_wishlists` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Dumping routines for database 'anokhagift_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-11-30 10:10:47
