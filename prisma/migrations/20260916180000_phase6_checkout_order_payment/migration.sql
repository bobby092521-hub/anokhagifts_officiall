-- Phase 6: checkout, order and payment foundation (additive only)
-- Reviewed: no DROP TABLE / DROP COLUMN; financial columns remain DECIMAL.

-- AlterTable OrderItem snapshots
ALTER TABLE `ag_order_items` ADD COLUMN `cgst_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `gift_message` VARCHAR(500) NULL,
    ADD COLUMN `gift_wrap_charge` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `gift_wrapping` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `hsn_code_snapshot` VARCHAR(20) NULL,
    ADD COLUMN `igst_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `personalization_charge` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `personalization_data_hash` VARCHAR(64) NULL,
    ADD COLUMN `personalization_template_code` VARCHAR(80) NULL,
    ADD COLUMN `personalization_template_id` VARCHAR(64) NULL,
    ADD COLUMN `preview_approved_at` DATETIME(3) NULL,
    ADD COLUMN `product_code_snapshot` VARCHAR(40) NULL,
    ADD COLUMN `product_slug_snapshot` VARCHAR(220) NULL,
    ADD COLUMN `sgst_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `tax_rate_percentage` DECIMAL(5, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `taxable_value` DECIMAL(12, 2) NOT NULL DEFAULT 0;

-- AlterTable Order checkout linkage + snapshots
ALTER TABLE `ag_orders` ADD COLUMN `cart_id` VARCHAR(191) NULL,
    ADD COLUMN `checkout_attempt_id` VARCHAR(191) NULL,
    ADD COLUMN `customer_name_snapshot` VARCHAR(200) NULL,
    ADD COLUMN `guest_access_token_hash` VARCHAR(128) NULL,
    ADD COLUMN `payment_method_snapshot` ENUM('RAZORPAY', 'UPI', 'CARD', 'NETBANKING', 'WALLET', 'COD', 'OTHER') NULL,
    ADD COLUMN `pricing_hash` VARCHAR(64) NULL,
    ADD COLUMN `shipping_rule_snapshot` JSON NULL,
    ADD COLUMN `tax_breakdown` JSON NULL;

-- AlterTable Payment status + reconciliation
ALTER TABLE `ag_payments` ADD COLUMN `needs_review` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `public_id` VARCHAR(40) NOT NULL,
    ADD COLUMN `reconciliation_status` ENUM('NONE', 'PENDING', 'MATCHED', 'MISMATCH', 'NEEDS_REVIEW') NOT NULL DEFAULT 'NONE',
    MODIFY `status` ENUM('CREATED', 'PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'CANCELLED', 'EXPIRED', 'REFUNDED', 'PARTIALLY_REFUNDED') NOT NULL DEFAULT 'CREATED';

-- CreateTable CouponReservation
CREATE TABLE `ag_coupon_reservations` (
    `id` VARCHAR(191) NOT NULL,
    `coupon_id` VARCHAR(191) NOT NULL,
    `checkout_attempt_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `guest_fingerprint` VARCHAR(128) NULL,
    `status` ENUM('RESERVED', 'FINALIZED', 'RELEASED', 'EXPIRED') NOT NULL DEFAULT 'RESERVED',
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_coupon_reservations_checkout_attempt_id_key`(`checkout_attempt_id`),
    INDEX `ag_coupon_reservations_coupon_id_status_idx`(`coupon_id`, `status`),
    INDEX `ag_coupon_reservations_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable CheckoutAttempt
CREATE TABLE `ag_checkout_attempts` (
    `id` VARCHAR(191) NOT NULL,
    `public_id` VARCHAR(40) NOT NULL,
    `idempotency_key` VARCHAR(80) NOT NULL,
    `cart_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `guest_token_hash` VARCHAR(128) NULL,
    `status` ENUM('OPEN', 'AWAITING_PAYMENT', 'COMPLETED', 'FAILED', 'EXPIRED', 'CANCELLED') NOT NULL DEFAULT 'OPEN',
    `payment_method` ENUM('RAZORPAY', 'UPI', 'CARD', 'NETBANKING', 'WALLET', 'COD', 'OTHER') NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'INR',
    `amount` DECIMAL(12, 2) NOT NULL,
    `pricing_hash` VARCHAR(64) NOT NULL,
    `cart_snapshot_hash` VARCHAR(64) NOT NULL,
    `contact_snapshot` JSON NULL,
    `shipping_snapshot` JSON NULL,
    `billing_snapshot` JSON NULL,
    `pricing_breakdown` JSON NULL,
    `coupon_code` VARCHAR(64) NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `payment_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_checkout_attempts_public_id_key`(`public_id`),
    UNIQUE INDEX `ag_checkout_attempts_payment_id_key`(`payment_id`),
    INDEX `ag_checkout_attempts_cart_id_status_idx`(`cart_id`, `status`),
    INDEX `ag_checkout_attempts_expires_at_idx`(`expires_at`),
    UNIQUE INDEX `ag_checkout_attempts_user_id_idempotency_key_key`(`user_id`, `idempotency_key`),
    UNIQUE INDEX `ag_checkout_attempts_guest_token_hash_idempotency_key_key`(`guest_token_hash`, `idempotency_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable InventoryReservation
CREATE TABLE `ag_inventory_reservations` (
    `id` VARCHAR(191) NOT NULL,
    `checkout_attempt_id` VARCHAR(191) NOT NULL,
    `variant_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `quantity` INTEGER NOT NULL,
    `status` ENUM('RESERVED', 'FINALIZED', 'RELEASED', 'EXPIRED') NOT NULL DEFAULT 'RESERVED',
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `ag_inventory_reservations_variant_id_status_idx`(`variant_id`, `status`),
    INDEX `ag_inventory_reservations_expires_at_idx`(`expires_at`),
    UNIQUE INDEX `ag_inventory_reservations_checkout_attempt_id_variant_id_key`(`checkout_attempt_id`, `variant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `ag_orders_checkout_attempt_id_key` ON `ag_orders`(`checkout_attempt_id`);

-- CreateIndex
CREATE INDEX `ag_orders_guest_access_token_hash_idx` ON `ag_orders`(`guest_access_token_hash`);

-- CreateIndex
CREATE UNIQUE INDEX `ag_payments_public_id_key` ON `ag_payments`(`public_id`);

-- CreateIndex
CREATE INDEX `ag_payments_reconciliation_status_idx` ON `ag_payments`(`reconciliation_status`);

-- AddForeignKey
ALTER TABLE `ag_orders` ADD CONSTRAINT `ag_orders_cart_id_fkey` FOREIGN KEY (`cart_id`) REFERENCES `ag_carts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_orders` ADD CONSTRAINT `ag_orders_checkout_attempt_id_fkey` FOREIGN KEY (`checkout_attempt_id`) REFERENCES `ag_checkout_attempts`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_coupon_reservations` ADD CONSTRAINT `ag_coupon_reservations_coupon_id_fkey` FOREIGN KEY (`coupon_id`) REFERENCES `ag_coupons`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_coupon_reservations` ADD CONSTRAINT `ag_coupon_reservations_checkout_attempt_id_fkey` FOREIGN KEY (`checkout_attempt_id`) REFERENCES `ag_checkout_attempts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_coupon_reservations` ADD CONSTRAINT `ag_coupon_reservations_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_checkout_attempts` ADD CONSTRAINT `ag_checkout_attempts_cart_id_fkey` FOREIGN KEY (`cart_id`) REFERENCES `ag_carts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_checkout_attempts` ADD CONSTRAINT `ag_checkout_attempts_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_checkout_attempts` ADD CONSTRAINT `ag_checkout_attempts_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `ag_payments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_inventory_reservations` ADD CONSTRAINT `ag_inventory_reservations_checkout_attempt_id_fkey` FOREIGN KEY (`checkout_attempt_id`) REFERENCES `ag_checkout_attempts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_inventory_reservations` ADD CONSTRAINT `ag_inventory_reservations_variant_id_fkey` FOREIGN KEY (`variant_id`) REFERENCES `ag_product_variants`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_inventory_reservations` ADD CONSTRAINT `ag_inventory_reservations_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
