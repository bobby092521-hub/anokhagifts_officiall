-- CreateTable
CREATE TABLE `ag_users` (
    `id` VARCHAR(191) NOT NULL,
    `public_customer_code` VARCHAR(32) NOT NULL,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(255) NULL,
    `email_normalized` VARCHAR(255) NULL,
    `mobile` VARCHAR(20) NULL,
    `mobile_normalized` VARCHAR(20) NULL,
    `password_hash` VARCHAR(255) NULL,
    `email_verified_at` DATETIME(3) NULL,
    `mobile_verified_at` DATETIME(3) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION') NOT NULL DEFAULT 'PENDING_VERIFICATION',
    `last_login_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    UNIQUE INDEX `ag_users_public_customer_code_key`(`public_customer_code`),
    UNIQUE INDEX `ag_users_email_normalized_key`(`email_normalized`),
    UNIQUE INDEX `ag_users_mobile_normalized_key`(`mobile_normalized`),
    INDEX `ag_users_status_idx`(`status`),
    INDEX `ag_users_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_addresses` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `type` ENUM('SHIPPING', 'BILLING', 'BOTH') NOT NULL DEFAULT 'SHIPPING',
    `full_name` VARCHAR(150) NOT NULL,
    `mobile` VARCHAR(20) NOT NULL,
    `line_1` VARCHAR(255) NOT NULL,
    `line_2` VARCHAR(255) NULL,
    `landmark` VARCHAR(255) NULL,
    `city` VARCHAR(100) NOT NULL,
    `district` VARCHAR(100) NULL,
    `state` VARCHAR(100) NOT NULL,
    `country` VARCHAR(2) NOT NULL DEFAULT 'IN',
    `pin_code` VARCHAR(12) NOT NULL,
    `gstin` VARCHAR(20) NULL,
    `is_default_billing` BOOLEAN NOT NULL DEFAULT false,
    `is_default_shipping` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_addresses_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_roles` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(64) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` VARCHAR(500) NULL,
    `is_system` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_roles_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_permissions` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(120) NOT NULL,
    `module` VARCHAR(80) NOT NULL,
    `description` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_permissions_key_key`(`key`),
    INDEX `ag_permissions_module_idx`(`module`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_user_roles` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `role_id` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_user_roles_role_id_idx`(`role_id`),
    UNIQUE INDEX `ag_user_roles_user_id_role_id_key`(`user_id`, `role_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_role_permissions` (
    `id` VARCHAR(191) NOT NULL,
    `role_id` VARCHAR(191) NOT NULL,
    `permission_id` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ag_role_permissions_role_id_permission_id_key`(`role_id`, `permission_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_categories` (
    `id` VARCHAR(191) NOT NULL,
    `parent_id` VARCHAR(191) NULL,
    `name` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(180) NOT NULL,
    `description` TEXT NULL,
    `image_url` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'ARCHIVED', 'OUT_OF_STOCK') NOT NULL DEFAULT 'DRAFT',
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `seo_title` VARCHAR(180) NULL,
    `seo_description` VARCHAR(320) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    UNIQUE INDEX `ag_categories_slug_key`(`slug`),
    INDEX `ag_categories_parent_id_idx`(`parent_id`),
    INDEX `ag_categories_status_sort_order_idx`(`status`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_collections` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(180) NOT NULL,
    `description` TEXT NULL,
    `image_url` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'ARCHIVED', 'OUT_OF_STOCK') NOT NULL DEFAULT 'DRAFT',
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `seo_title` VARCHAR(180) NULL,
    `seo_description` VARCHAR(320) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    UNIQUE INDEX `ag_collections_slug_key`(`slug`),
    INDEX `ag_collections_status_sort_order_idx`(`status`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_occasions` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(160) NOT NULL,
    `image_url` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'ARCHIVED', 'OUT_OF_STOCK') NOT NULL DEFAULT 'ACTIVE',
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_occasions_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_recipients` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(160) NOT NULL,
    `image_url` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'ARCHIVED', 'OUT_OF_STOCK') NOT NULL DEFAULT 'ACTIVE',
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_recipients_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_products` (
    `id` VARCHAR(191) NOT NULL,
    `public_code` VARCHAR(40) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(220) NOT NULL,
    `short_description` VARCHAR(500) NULL,
    `description` LONGTEXT NULL,
    `product_type` ENUM('STANDARD', 'PERSONALIZED', 'BUNDLE', 'DIGITAL', 'SERVICE') NOT NULL DEFAULT 'STANDARD',
    `status` ENUM('DRAFT', 'ACTIVE', 'ARCHIVED', 'OUT_OF_STOCK') NOT NULL DEFAULT 'DRAFT',
    `base_price` DECIMAL(12, 2) NOT NULL,
    `compare_at_price` DECIMAL(12, 2) NULL,
    `cost_price` DECIMAL(12, 2) NULL,
    `tax_percentage` DECIMAL(5, 2) NOT NULL DEFAULT 0,
    `hsn_code` VARCHAR(20) NULL,
    `is_personalizable` BOOLEAN NOT NULL DEFAULT false,
    `is_made_to_order` BOOLEAN NOT NULL DEFAULT false,
    `is_featured` BOOLEAN NOT NULL DEFAULT false,
    `seo_title` VARCHAR(180) NULL,
    `seo_description` VARCHAR(320) NULL,
    `published_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,

    UNIQUE INDEX `ag_products_public_code_key`(`public_code`),
    UNIQUE INDEX `ag_products_slug_key`(`slug`),
    INDEX `ag_products_status_published_at_idx`(`status`, `published_at`),
    INDEX `ag_products_product_type_idx`(`product_type`),
    INDEX `ag_products_is_featured_idx`(`is_featured`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_product_variants` (
    `id` VARCHAR(191) NOT NULL,
    `product_id` VARCHAR(191) NOT NULL,
    `sku` VARCHAR(64) NOT NULL,
    `barcode` VARCHAR(64) NULL,
    `name` VARCHAR(180) NOT NULL,
    `size` VARCHAR(60) NULL,
    `colour` VARCHAR(60) NULL,
    `material` VARCHAR(80) NULL,
    `orientation` VARCHAR(40) NULL,
    `finish` VARCHAR(60) NULL,
    `price` DECIMAL(12, 2) NOT NULL,
    `compare_at_price` DECIMAL(12, 2) NULL,
    `cost_price` DECIMAL(12, 2) NULL,
    `weight_grams` INTEGER NULL,
    `length_cm` DECIMAL(8, 2) NULL,
    `width_cm` DECIMAL(8, 2) NULL,
    `height_cm` DECIMAL(8, 2) NULL,
    `inventory_quantity` INTEGER NOT NULL DEFAULT 0,
    `low_stock_threshold` INTEGER NOT NULL DEFAULT 5,
    `inventory_policy` ENUM('DENY', 'CONTINUE') NOT NULL DEFAULT 'DENY',
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_product_variants_sku_key`(`sku`),
    INDEX `ag_product_variants_product_id_is_active_idx`(`product_id`, `is_active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_product_media` (
    `id` VARCHAR(191) NOT NULL,
    `product_id` VARCHAR(191) NOT NULL,
    `variant_id` VARCHAR(191) NULL,
    `media_type` ENUM('IMAGE', 'VIDEO', 'DOCUMENT', 'THREE_D') NOT NULL DEFAULT 'IMAGE',
    `url` VARCHAR(500) NOT NULL,
    `alt_text` VARCHAR(255) NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_primary` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_product_media_product_id_sort_order_idx`(`product_id`, `sort_order`),
    INDEX `ag_product_media_variant_id_idx`(`variant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_product_categories` (
    `product_id` VARCHAR(191) NOT NULL,
    `category_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`product_id`, `category_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_product_collections` (
    `product_id` VARCHAR(191) NOT NULL,
    `collection_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`product_id`, `collection_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_product_occasions` (
    `product_id` VARCHAR(191) NOT NULL,
    `occasion_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`product_id`, `occasion_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_product_recipients` (
    `product_id` VARCHAR(191) NOT NULL,
    `recipient_id` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`product_id`, `recipient_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_personalization_templates` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `code` VARCHAR(80) NOT NULL,
    `description` TEXT NULL,
    `preview_width` INTEGER NOT NULL,
    `preview_height` INTEGER NOT NULL,
    `canvas_config` JSON NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `version` INTEGER NOT NULL DEFAULT 1,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_personalization_templates_code_key`(`code`),
    INDEX `ag_personalization_templates_is_active_idx`(`is_active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_personalization_fields` (
    `id` VARCHAR(191) NOT NULL,
    `template_id` VARCHAR(191) NOT NULL,
    `field_code` VARCHAR(80) NOT NULL,
    `label` VARCHAR(150) NOT NULL,
    `field_type` ENUM('TEXT', 'MULTILINE_TEXT', 'IMAGE', 'DATE', 'COLOUR', 'FONT', 'SELECT', 'CHECKBOX') NOT NULL,
    `is_required` BOOLEAN NOT NULL DEFAULT false,
    `min_characters` INTEGER NULL,
    `max_characters` INTEGER NULL,
    `min_image_width` INTEGER NULL,
    `min_image_height` INTEGER NULL,
    `allowed_file_types` VARCHAR(255) NULL,
    `position_x` DECIMAL(10, 2) NULL,
    `position_y` DECIMAL(10, 2) NULL,
    `width` DECIMAL(10, 2) NULL,
    `height` DECIMAL(10, 2) NULL,
    `default_value` VARCHAR(500) NULL,
    `configuration` JSON NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_personalization_fields_template_id_sort_order_idx`(`template_id`, `sort_order`),
    UNIQUE INDEX `ag_personalization_fields_template_id_field_code_key`(`template_id`, `field_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_product_personalization_templates` (
    `id` VARCHAR(191) NOT NULL,
    `product_id` VARCHAR(191) NOT NULL,
    `variant_id` VARCHAR(191) NULL,
    `template_id` VARCHAR(191) NOT NULL,
    `is_default` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_product_personalization_templates_template_id_idx`(`template_id`),
    UNIQUE INDEX `ag_product_personalization_templates_product_id_variant_id_t_key`(`product_id`, `variant_id`, `template_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_carts` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `session_token` VARCHAR(120) NULL,
    `status` ENUM('ACTIVE', 'CONVERTED', 'ABANDONED', 'EXPIRED') NOT NULL DEFAULT 'ACTIVE',
    `currency` VARCHAR(3) NOT NULL DEFAULT 'INR',
    `expires_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_carts_session_token_key`(`session_token`),
    INDEX `ag_carts_user_id_status_idx`(`user_id`, `status`),
    INDEX `ag_carts_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_cart_items` (
    `id` VARCHAR(191) NOT NULL,
    `cart_id` VARCHAR(191) NOT NULL,
    `product_id` VARCHAR(191) NOT NULL,
    `variant_id` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `unit_price_snapshot` DECIMAL(12, 2) NOT NULL,
    `personalization_data` JSON NULL,
    `personalization_preview_ref` VARCHAR(500) NULL,
    `customization_fingerprint` VARCHAR(120) NOT NULL,
    `gift_wrapping` BOOLEAN NOT NULL DEFAULT false,
    `gift_message` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_cart_items_product_id_idx`(`product_id`),
    UNIQUE INDEX `ag_cart_items_cart_id_variant_id_customization_fingerprint_key`(`cart_id`, `variant_id`, `customization_fingerprint`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_wishlists` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(120) NOT NULL DEFAULT 'Default',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_wishlists_user_id_name_key`(`user_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_wishlist_items` (
    `id` VARCHAR(191) NOT NULL,
    `wishlist_id` VARCHAR(191) NOT NULL,
    `product_id` VARCHAR(191) NOT NULL,
    `variant_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ag_wishlist_items_wishlist_id_product_id_variant_id_key`(`wishlist_id`, `product_id`, `variant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_orders` (
    `id` VARCHAR(191) NOT NULL,
    `order_number` VARCHAR(40) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `customer_email_snapshot` VARCHAR(255) NULL,
    `customer_mobile_snapshot` VARCHAR(20) NULL,
    `status` ENUM('DRAFT', 'PENDING_PAYMENT', 'PAYMENT_FAILED', 'PAID', 'CONFIRMED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED', 'REFUNDED') NOT NULL DEFAULT 'DRAFT',
    `production_status` ENUM('NOT_REQUIRED', 'PENDING', 'DESIGN_REVIEW', 'APPROVED', 'PRINTING', 'FRAMING', 'QUALITY_CHECK', 'READY_TO_PACK', 'COMPLETED', 'ON_HOLD', 'REJECTED') NOT NULL DEFAULT 'NOT_REQUIRED',
    `currency` VARCHAR(3) NOT NULL DEFAULT 'INR',
    `subtotal` DECIMAL(12, 2) NOT NULL,
    `discount_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `shipping_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `tax_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `grand_total` DECIMAL(12, 2) NOT NULL,
    `coupon_code_snapshot` VARCHAR(64) NULL,
    `customer_note` TEXT NULL,
    `gift_message` TEXT NULL,
    `billing_address_snapshot` JSON NULL,
    `shipping_address_snapshot` JSON NULL,
    `placed_at` DATETIME(3) NULL,
    `cancelled_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_orders_order_number_key`(`order_number`),
    INDEX `ag_orders_user_id_idx`(`user_id`),
    INDEX `ag_orders_status_idx`(`status`),
    INDEX `ag_orders_production_status_idx`(`production_status`),
    INDEX `ag_orders_placed_at_idx`(`placed_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_order_items` (
    `id` VARCHAR(191) NOT NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `product_id_snapshot` VARCHAR(36) NULL,
    `variant_id_snapshot` VARCHAR(36) NULL,
    `product_name` VARCHAR(200) NOT NULL,
    `sku` VARCHAR(64) NOT NULL,
    `variant_name` VARCHAR(180) NULL,
    `product_image` VARCHAR(500) NULL,
    `quantity` INTEGER NOT NULL,
    `unit_price` DECIMAL(12, 2) NOT NULL,
    `discount_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `tax_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `line_total` DECIMAL(12, 2) NOT NULL,
    `personalization_data` JSON NULL,
    `personalization_template_version` INTEGER NULL,
    `approved_preview_ref` VARCHAR(500) NULL,
    `production_notes` TEXT NULL,
    `production_status` ENUM('NOT_REQUIRED', 'PENDING', 'DESIGN_REVIEW', 'APPROVED', 'PRINTING', 'FRAMING', 'QUALITY_CHECK', 'READY_TO_PACK', 'COMPLETED', 'ON_HOLD', 'REJECTED') NOT NULL DEFAULT 'NOT_REQUIRED',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_order_items_order_id_idx`(`order_id`),
    INDEX `ag_order_items_sku_idx`(`sku`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_order_status_history` (
    `id` VARCHAR(191) NOT NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `previous_status` ENUM('DRAFT', 'PENDING_PAYMENT', 'PAYMENT_FAILED', 'PAID', 'CONFIRMED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED', 'REFUNDED') NULL,
    `new_status` ENUM('DRAFT', 'PENDING_PAYMENT', 'PAYMENT_FAILED', 'PAID', 'CONFIRMED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED', 'REFUNDED') NOT NULL,
    `changed_by_user_id` VARCHAR(191) NULL,
    `reason` VARCHAR(500) NULL,
    `is_customer_visible` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_order_status_history_order_id_created_at_idx`(`order_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_production_jobs` (
    `id` VARCHAR(191) NOT NULL,
    `order_item_id` VARCHAR(191) NOT NULL,
    `assigned_to_id` VARCHAR(191) NULL,
    `status` ENUM('NOT_REQUIRED', 'PENDING', 'DESIGN_REVIEW', 'APPROVED', 'PRINTING', 'FRAMING', 'QUALITY_CHECK', 'READY_TO_PACK', 'COMPLETED', 'ON_HOLD', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `priority` INTEGER NOT NULL DEFAULT 3,
    `due_at` DATETIME(3) NULL,
    `internal_notes` TEXT NULL,
    `started_at` DATETIME(3) NULL,
    `completed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_production_jobs_order_item_id_idx`(`order_item_id`),
    INDEX `ag_production_jobs_status_priority_idx`(`status`, `priority`),
    INDEX `ag_production_jobs_assigned_to_id_idx`(`assigned_to_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_coupons` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(64) NOT NULL,
    `status` ENUM('DRAFT', 'ACTIVE', 'EXPIRED', 'DISABLED') NOT NULL DEFAULT 'DRAFT',
    `discount_type` ENUM('PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING') NOT NULL,
    `discount_value` DECIMAL(12, 2) NOT NULL,
    `minimum_order_amount` DECIMAL(12, 2) NULL,
    `maximum_discount_amount` DECIMAL(12, 2) NULL,
    `usage_limit` INTEGER NULL,
    `per_user_usage_limit` INTEGER NULL,
    `starts_at` DATETIME(3) NULL,
    `ends_at` DATETIME(3) NULL,
    `applicable_rules` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_coupons_code_key`(`code`),
    INDEX `ag_coupons_status_starts_at_ends_at_idx`(`status`, `starts_at`, `ends_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_coupon_usages` (
    `id` VARCHAR(191) NOT NULL,
    `coupon_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_coupon_usages_user_id_idx`(`user_id`),
    UNIQUE INDEX `ag_coupon_usages_coupon_id_order_id_key`(`coupon_id`, `order_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_payments` (
    `id` VARCHAR(191) NOT NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(40) NOT NULL DEFAULT 'razorpay',
    `provider_order_id` VARCHAR(120) NULL,
    `provider_payment_id` VARCHAR(120) NULL,
    `provider_signature_ref` VARCHAR(255) NULL,
    `method` ENUM('RAZORPAY', 'UPI', 'CARD', 'NETBANKING', 'WALLET', 'COD', 'OTHER') NOT NULL DEFAULT 'RAZORPAY',
    `status` ENUM('CREATED', 'PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'CANCELLED', 'REFUNDED', 'PARTIALLY_REFUNDED') NOT NULL DEFAULT 'CREATED',
    `currency` VARCHAR(3) NOT NULL DEFAULT 'INR',
    `amount` DECIMAL(12, 2) NOT NULL,
    `failure_code` VARCHAR(80) NULL,
    `failure_message` VARCHAR(500) NULL,
    `paid_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_payments_provider_order_id_key`(`provider_order_id`),
    UNIQUE INDEX `ag_payments_provider_payment_id_key`(`provider_payment_id`),
    INDEX `ag_payments_order_id_idx`(`order_id`),
    INDEX `ag_payments_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_payment_webhook_events` (
    `id` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(40) NOT NULL DEFAULT 'razorpay',
    `provider_event_id` VARCHAR(160) NOT NULL,
    `event_type` VARCHAR(120) NOT NULL,
    `process_status` ENUM('RECEIVED', 'PROCESSED', 'FAILED', 'IGNORED') NOT NULL DEFAULT 'RECEIVED',
    `payload_hash` VARCHAR(128) NOT NULL,
    `error_summary` VARCHAR(500) NULL,
    `received_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `processed_at` DATETIME(3) NULL,

    UNIQUE INDEX `ag_payment_webhook_events_provider_event_id_key`(`provider_event_id`),
    INDEX `ag_payment_webhook_events_process_status_received_at_idx`(`process_status`, `received_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_refunds` (
    `id` VARCHAR(191) NOT NULL,
    `payment_id` VARCHAR(191) NOT NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `provider_refund_id` VARCHAR(120) NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `status` ENUM('REQUESTED', 'PENDING', 'PROCESSED', 'FAILED', 'CANCELLED') NOT NULL DEFAULT 'REQUESTED',
    `reason` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_refunds_provider_refund_id_key`(`provider_refund_id`),
    INDEX `ag_refunds_order_id_idx`(`order_id`),
    INDEX `ag_refunds_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_shipments` (
    `id` VARCHAR(191) NOT NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `shipping_provider` VARCHAR(60) NOT NULL,
    `provider_shipment_id` VARCHAR(120) NULL,
    `awb_number` VARCHAR(80) NULL,
    `courier_name` VARCHAR(120) NULL,
    `status` ENUM('PENDING', 'LABEL_CREATED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RETURNED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `weight_grams` INTEGER NULL,
    `length_cm` DECIMAL(8, 2) NULL,
    `width_cm` DECIMAL(8, 2) NULL,
    `height_cm` DECIMAL(8, 2) NULL,
    `shipping_cost` DECIMAL(12, 2) NULL,
    `label_url` VARCHAR(500) NULL,
    `manifest_url` VARCHAR(500) NULL,
    `estimated_delivery_at` DATETIME(3) NULL,
    `picked_up_at` DATETIME(3) NULL,
    `shipped_at` DATETIME(3) NULL,
    `delivered_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_shipments_provider_shipment_id_key`(`provider_shipment_id`),
    UNIQUE INDEX `ag_shipments_awb_number_key`(`awb_number`),
    INDEX `ag_shipments_order_id_idx`(`order_id`),
    INDEX `ag_shipments_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_shipment_tracking_events` (
    `id` VARCHAR(191) NOT NULL,
    `shipment_id` VARCHAR(191) NOT NULL,
    `provider_event_id` VARCHAR(160) NOT NULL,
    `status` VARCHAR(80) NOT NULL,
    `location` VARCHAR(200) NULL,
    `description` VARCHAR(500) NULL,
    `event_at` DATETIME(3) NOT NULL,
    `received_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_shipment_tracking_events_event_at_idx`(`event_at`),
    UNIQUE INDEX `ag_shipment_tracking_events_shipment_id_provider_event_id_key`(`shipment_id`, `provider_event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_site_settings` (
    `id` VARCHAR(191) NOT NULL,
    `key` VARCHAR(120) NOT NULL,
    `value` TEXT NOT NULL,
    `value_type` ENUM('STRING', 'NUMBER', 'BOOLEAN', 'JSON') NOT NULL DEFAULT 'STRING',
    `group_name` VARCHAR(80) NOT NULL DEFAULT 'general',
    `is_public` BOOLEAN NOT NULL DEFAULT false,
    `description` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_site_settings_key_key`(`key`),
    INDEX `ag_site_settings_group_name_idx`(`group_name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_banners` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(180) NOT NULL,
    `subtitle` VARCHAR(255) NULL,
    `desktop_image_url` VARCHAR(500) NULL,
    `mobile_image_url` VARCHAR(500) NULL,
    `cta_label` VARCHAR(80) NULL,
    `cta_url` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED', 'SCHEDULED') NOT NULL DEFAULT 'DRAFT',
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `starts_at` DATETIME(3) NULL,
    `ends_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_banners_status_sort_order_idx`(`status`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_pages` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(220) NOT NULL,
    `content` LONGTEXT NOT NULL,
    `status` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED', 'SCHEDULED') NOT NULL DEFAULT 'DRAFT',
    `seo_title` VARCHAR(180) NULL,
    `seo_description` VARCHAR(320) NULL,
    `published_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_pages_slug_key`(`slug`),
    INDEX `ag_pages_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_blog_posts` (
    `id` VARCHAR(191) NOT NULL,
    `author_id` VARCHAR(191) NULL,
    `title` VARCHAR(220) NOT NULL,
    `slug` VARCHAR(240) NOT NULL,
    `excerpt` VARCHAR(500) NULL,
    `content` LONGTEXT NOT NULL,
    `featured_image` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED', 'SCHEDULED') NOT NULL DEFAULT 'DRAFT',
    `seo_title` VARCHAR(180) NULL,
    `seo_description` VARCHAR(320) NULL,
    `published_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_blog_posts_slug_key`(`slug`),
    INDEX `ag_blog_posts_status_published_at_idx`(`status`, `published_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_contact_submissions` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `mobile` VARCHAR(20) NULL,
    `subject` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `status` ENUM('NEW', 'IN_PROGRESS', 'RESOLVED', 'SPAM') NOT NULL DEFAULT 'NEW',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_contact_submissions_status_created_at_idx`(`status`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_newsletter_subscribers` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `status` ENUM('ACTIVE', 'UNSUBSCRIBED', 'BOUNCED') NOT NULL DEFAULT 'ACTIVE',
    `consented_at` DATETIME(3) NULL,
    `unsubscribed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_newsletter_subscribers_email_key`(`email`),
    INDEX `ag_newsletter_subscribers_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_audit_logs` (
    `id` VARCHAR(191) NOT NULL,
    `actor_id` VARCHAR(191) NULL,
    `action` ENUM('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'STATUS_CHANGE', 'EXPORT', 'IMPORT', 'OTHER') NOT NULL,
    `entity_type` VARCHAR(80) NOT NULL,
    `entity_id` VARCHAR(64) NULL,
    `metadata` JSON NULL,
    `ip_address` VARCHAR(64) NULL,
    `user_agent` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_audit_logs_entity_type_entity_id_idx`(`entity_type`, `entity_id`),
    INDEX `ag_audit_logs_actor_id_created_at_idx`(`actor_id`, `created_at`),
    INDEX `ag_audit_logs_action_created_at_idx`(`action`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ag_addresses` ADD CONSTRAINT `ag_addresses_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_user_roles` ADD CONSTRAINT `ag_user_roles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_user_roles` ADD CONSTRAINT `ag_user_roles_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `ag_roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_role_permissions` ADD CONSTRAINT `ag_role_permissions_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `ag_roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_role_permissions` ADD CONSTRAINT `ag_role_permissions_permission_id_fkey` FOREIGN KEY (`permission_id`) REFERENCES `ag_permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_categories` ADD CONSTRAINT `ag_categories_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `ag_categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_variants` ADD CONSTRAINT `ag_product_variants_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_media` ADD CONSTRAINT `ag_product_media_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_media` ADD CONSTRAINT `ag_product_media_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_categories` ADD CONSTRAINT `ag_product_categories_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_categories` ADD CONSTRAINT `ag_product_categories_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `ag_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_collections` ADD CONSTRAINT `ag_product_collections_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_collections` ADD CONSTRAINT `ag_product_collections_collection_id_fkey` FOREIGN KEY (`collection_id`) REFERENCES `ag_collections`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_occasions` ADD CONSTRAINT `ag_product_occasions_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_occasions` ADD CONSTRAINT `ag_product_occasions_occasion_id_fkey` FOREIGN KEY (`occasion_id`) REFERENCES `ag_occasions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_recipients` ADD CONSTRAINT `ag_product_recipients_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_recipients` ADD CONSTRAINT `ag_product_recipients_recipient_id_fkey` FOREIGN KEY (`recipient_id`) REFERENCES `ag_recipients`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_personalization_fields` ADD CONSTRAINT `ag_personalization_fields_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_personalization_templates` ADD CONSTRAINT `ag_product_personalization_templates_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_personalization_templates` ADD CONSTRAINT `ag_product_personalization_templates_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_product_personalization_templates` ADD CONSTRAINT `ag_product_personalization_templates_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_carts` ADD CONSTRAINT `ag_carts_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_cart_items` ADD CONSTRAINT `ag_cart_items_cart_id_fkey` FOREIGN KEY (`cart_id`) REFERENCES `ag_carts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_cart_items` ADD CONSTRAINT `ag_cart_items_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_cart_items` ADD CONSTRAINT `ag_cart_items_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_wishlists` ADD CONSTRAINT `ag_wishlists_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_wishlist_items` ADD CONSTRAINT `ag_wishlist_items_wishlist_id_fkey` FOREIGN KEY (`wishlist_id`) REFERENCES `ag_wishlists`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_wishlist_items` ADD CONSTRAINT `ag_wishlist_items_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `ag_products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_wishlist_items` ADD CONSTRAINT `ag_wishlist_items_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_orders` ADD CONSTRAINT `ag_orders_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_order_items` ADD CONSTRAINT `ag_order_items_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_order_status_history` ADD CONSTRAINT `ag_order_status_history_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_order_status_history` ADD CONSTRAINT `ag_order_status_history_changed_by_user_id_fkey` FOREIGN KEY (`changed_by_user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_production_jobs` ADD CONSTRAINT `ag_production_jobs_order_item_id_fkey` FOREIGN KEY (`order_item_id`) REFERENCES `ag_order_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_production_jobs` ADD CONSTRAINT `ag_production_jobs_assigned_to_id_fkey` FOREIGN KEY (`assigned_to_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_coupon_usages` ADD CONSTRAINT `ag_coupon_usages_coupon_id_fkey` FOREIGN KEY (`coupon_id`) REFERENCES `ag_coupons`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_coupon_usages` ADD CONSTRAINT `ag_coupon_usages_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_coupon_usages` ADD CONSTRAINT `ag_coupon_usages_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_payments` ADD CONSTRAINT `ag_payments_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_refunds` ADD CONSTRAINT `ag_refunds_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `ag_payments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_refunds` ADD CONSTRAINT `ag_refunds_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_shipments` ADD CONSTRAINT `ag_shipments_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_shipment_tracking_events` ADD CONSTRAINT `ag_shipment_tracking_events_shipment_id_fkey` FOREIGN KEY (`shipment_id`) REFERENCES `ag_shipments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_blog_posts` ADD CONSTRAINT `ag_blog_posts_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_audit_logs` ADD CONSTRAINT `ag_audit_logs_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
