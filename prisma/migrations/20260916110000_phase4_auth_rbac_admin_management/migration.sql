-- Phase 4: auth tokens/sessions, consent timestamps, inventory adjustments (additive only)

ALTER TABLE `ag_users` ADD COLUMN `privacy_accepted_at` DATETIME(3) NULL,
    ADD COLUMN `terms_accepted_at` DATETIME(3) NULL;

CREATE TABLE `ag_inventory_adjustments` (
    `id` VARCHAR(191) NOT NULL,
    `variant_id` VARCHAR(191) NOT NULL,
    `previous_quantity` INTEGER NOT NULL,
    `adjustment_quantity` INTEGER NOT NULL,
    `new_quantity` INTEGER NOT NULL,
    `reason` VARCHAR(255) NOT NULL,
    `note` VARCHAR(500) NULL,
    `actor_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_inventory_adjustments_variant_id_created_at_idx`(`variant_id`, `created_at`),
    INDEX `ag_inventory_adjustments_actor_id_created_at_idx`(`actor_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `ag_auth_tokens` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `purpose` ENUM('EMAIL_VERIFICATION', 'PASSWORD_RESET') NOT NULL,
    `token_hash` VARCHAR(128) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `used_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_auth_tokens_user_id_purpose_idx`(`user_id`, `purpose`),
    INDEX `ag_auth_tokens_expires_at_idx`(`expires_at`),
    UNIQUE INDEX `ag_auth_tokens_token_hash_key`(`token_hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `ag_auth_sessions` (
    `id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `session_jti` VARCHAR(64) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `revoked_at` DATETIME(3) NULL,
    `ip_address` VARCHAR(64) NULL,
    `user_agent` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `last_seen_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ag_auth_sessions_session_jti_key`(`session_jti`),
    INDEX `ag_auth_sessions_user_id_revoked_at_idx`(`user_id`, `revoked_at`),
    INDEX `ag_auth_sessions_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `ag_inventory_adjustments` ADD CONSTRAINT `ag_inventory_adjustments_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `ag_inventory_adjustments` ADD CONSTRAINT `ag_inventory_adjustments_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `ag_auth_tokens` ADD CONSTRAINT `ag_auth_tokens_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `ag_auth_sessions` ADD CONSTRAINT `ag_auth_sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;