-- Phase 5: cart lifecycle, personalization versioning, private uploads/previews (additive)

ALTER TABLE `ag_cart_items`
  ADD COLUMN `gift_wrap_charge_snapshot` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN `line_unavailable` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `personalization_charge_snapshot` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN `personalization_data_hash` VARCHAR(64) NULL,
  ADD COLUMN `preview_approved_at` DATETIME(3) NULL,
  ADD COLUMN `price_calculated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `template_id` VARCHAR(191) NULL;

ALTER TABLE `ag_carts`
  ADD COLUMN `last_activity_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  ADD COLUMN `merged_into_cart_id` VARCHAR(191) NULL;

ALTER TABLE `ag_personalization_templates`
  ADD COLUMN `family_code` VARCHAR(80) NULL,
  ADD COLUMN `personalization_charge` DECIMAL(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN `published_at` DATETIME(3) NULL,
  ADD COLUMN `status` ENUM('DRAFT', 'PUBLISHED', 'RETIRED') NOT NULL DEFAULT 'DRAFT';

UPDATE `ag_personalization_templates` SET `family_code` = `code` WHERE `family_code` IS NULL;
UPDATE `ag_personalization_templates` SET `status` = 'PUBLISHED', `published_at` = COALESCE(`published_at`, `created_at`) WHERE `is_active` = true AND `status` = 'DRAFT';

ALTER TABLE `ag_personalization_templates` MODIFY `family_code` VARCHAR(80) NOT NULL;

CREATE TABLE `ag_personalization_uploads` (
    `id` VARCHAR(191) NOT NULL,
    `public_id` VARCHAR(64) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `guest_token_hash` VARCHAR(120) NULL,
    `storage_key` VARCHAR(500) NOT NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `byte_size` INTEGER NOT NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `status` ENUM('PENDING', 'READY', 'FAILED', 'EXPIRED', 'DELETED') NOT NULL DEFAULT 'PENDING',
    `field_code` VARCHAR(80) NULL,
    `expires_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_personalization_uploads_public_id_key`(`public_id`),
    INDEX `ag_personalization_uploads_user_id_status_idx`(`user_id`, `status`),
    INDEX `ag_personalization_uploads_guest_token_hash_status_idx`(`guest_token_hash`, `status`),
    INDEX `ag_personalization_uploads_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `ag_personalization_previews` (
    `id` VARCHAR(191) NOT NULL,
    `public_id` VARCHAR(64) NOT NULL,
    `template_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `guest_token_hash` VARCHAR(120) NULL,
    `storage_key` VARCHAR(500) NOT NULL,
    `source_data_hash` VARCHAR(64) NOT NULL,
    `width` INTEGER NOT NULL,
    `height` INTEGER NOT NULL,
    `approved_at` DATETIME(3) NULL,
    `approval_ack_version` VARCHAR(40) NULL,
    `expires_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_personalization_previews_public_id_key`(`public_id`),
    INDEX `ag_personalization_previews_template_id_idx`(`template_id`),
    INDEX `ag_personalization_previews_user_id_idx`(`user_id`),
    INDEX `ag_personalization_previews_guest_token_hash_idx`(`guest_token_hash`),
    INDEX `ag_personalization_previews_source_data_hash_idx`(`source_data_hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE INDEX `ag_cart_items_template_id_idx` ON `ag_cart_items`(`template_id`);
CREATE INDEX `ag_carts_last_activity_at_idx` ON `ag_carts`(`last_activity_at`);
CREATE INDEX `ag_personalization_templates_family_code_version_idx` ON `ag_personalization_templates`(`family_code`, `version`);
CREATE INDEX `ag_personalization_templates_status_idx` ON `ag_personalization_templates`(`status`);

ALTER TABLE `ag_carts` ADD CONSTRAINT `ag_carts_merged_into_cart_id_fkey` FOREIGN KEY (`merged_into_cart_id`) REFERENCES `ag_carts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `ag_cart_items` ADD CONSTRAINT `ag_cart_items_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ag_personalization_uploads` ADD CONSTRAINT `ag_personalization_uploads_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `ag_personalization_previews` ADD CONSTRAINT `ag_personalization_previews_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_personalization_templates`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `ag_personalization_previews` ADD CONSTRAINT `ag_personalization_previews_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
