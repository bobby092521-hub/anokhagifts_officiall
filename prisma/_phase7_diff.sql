-- AlterTable
ALTER TABLE `ag_audit_logs` MODIFY `metadata` JSON NULL;

-- AlterTable
ALTER TABLE `ag_cart_items` MODIFY `personalization_data` JSON NULL;

-- AlterTable
ALTER TABLE `ag_checkout_attempts` MODIFY `contact_snapshot` JSON NULL,
    MODIFY `shipping_snapshot` JSON NULL,
    MODIFY `billing_snapshot` JSON NULL,
    MODIFY `pricing_breakdown` JSON NULL;

-- AlterTable
ALTER TABLE `ag_coupons` MODIFY `applicable_rules` JSON NULL;

-- AlterTable
ALTER TABLE `ag_order_items` MODIFY `personalization_data` JSON NULL,
    MODIFY `production_status` ENUM('NOT_REQUIRED', 'PENDING', 'DESIGN_REVIEW', 'ARTWORK_READY', 'APPROVED', 'PRINTING', 'FRAMING', 'IN_PRODUCTION', 'QUALITY_CHECK', 'REWORK_REQUIRED', 'READY_TO_PACK', 'PACKED', 'COMPLETED', 'ON_HOLD', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'NOT_REQUIRED';

-- AlterTable
ALTER TABLE `ag_orders` MODIFY `production_status` ENUM('NOT_REQUIRED', 'PENDING', 'DESIGN_REVIEW', 'ARTWORK_READY', 'APPROVED', 'PRINTING', 'FRAMING', 'IN_PRODUCTION', 'QUALITY_CHECK', 'REWORK_REQUIRED', 'READY_TO_PACK', 'PACKED', 'COMPLETED', 'ON_HOLD', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'NOT_REQUIRED',
    MODIFY `billing_address_snapshot` JSON NULL,
    MODIFY `shipping_address_snapshot` JSON NULL,
    MODIFY `shipping_rule_snapshot` JSON NULL,
    MODIFY `tax_breakdown` JSON NULL;

-- AlterTable
ALTER TABLE `ag_personalization_fields` MODIFY `configuration` JSON NULL;

-- AlterTable
ALTER TABLE `ag_personalization_templates` MODIFY `canvas_config` JSON NOT NULL;

-- AlterTable
ALTER TABLE `ag_production_jobs` ADD COLUMN `public_id` VARCHAR(40) NOT NULL,
    ADD COLUMN `qc_notes` VARCHAR(500) NULL,
    ADD COLUMN `qc_result` ENUM('PENDING', 'PASSED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    ADD COLUMN `rework_count` INTEGER NOT NULL DEFAULT 0,
    MODIFY `status` ENUM('NOT_REQUIRED', 'PENDING', 'DESIGN_REVIEW', 'ARTWORK_READY', 'APPROVED', 'PRINTING', 'FRAMING', 'IN_PRODUCTION', 'QUALITY_CHECK', 'REWORK_REQUIRED', 'READY_TO_PACK', 'PACKED', 'COMPLETED', 'ON_HOLD', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `ag_refunds` ADD COLUMN `currency` VARCHAR(3) NOT NULL DEFAULT 'INR',
    ADD COLUMN `idempotency_key` VARCHAR(80) NOT NULL,
    ADD COLUMN `initiated_by_id` VARCHAR(191) NULL,
    ADD COLUMN `needs_review` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `processed_at` DATETIME(3) NULL,
    ADD COLUMN `public_id` VARCHAR(40) NOT NULL,
    ADD COLUMN `reconciliation_status` ENUM('NONE', 'PENDING', 'MATCHED', 'MISMATCH', 'NEEDS_REVIEW') NOT NULL DEFAULT 'NONE',
    MODIFY `status` ENUM('REQUESTED', 'PENDING', 'PROCESSING', 'PROCESSED', 'FAILED', 'CANCELLED', 'MANUAL_REVIEW') NOT NULL DEFAULT 'REQUESTED';

-- AlterTable
ALTER TABLE `ag_shipment_tracking_events` ADD COLUMN `is_customer_visible` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `normalized_status` VARCHAR(80) NULL,
    ADD COLUMN `payload_hash` VARCHAR(128) NULL;

-- AlterTable
ALTER TABLE `ag_shipments` ADD COLUMN `courier_id` VARCHAR(40) NULL,
    ADD COLUMN `idempotency_key` VARCHAR(80) NOT NULL,
    ADD COLUMN `label_storage_key` VARCHAR(500) NULL,
    ADD COLUMN `last_error_summary` VARCHAR(500) NULL,
    ADD COLUMN `manifest_storage_key` VARCHAR(500) NULL,
    ADD COLUMN `package_snapshot` JSON NULL,
    ADD COLUMN `pickup_reference` VARCHAR(120) NULL,
    ADD COLUMN `pickup_scheduled_at` DATETIME(3) NULL,
    ADD COLUMN `provider_order_id` VARCHAR(120) NULL,
    ADD COLUMN `public_id` VARCHAR(40) NOT NULL,
    ADD COLUMN `request_fingerprint` VARCHAR(64) NULL,
    ADD COLUMN `volumetric_weight_grams` INTEGER NULL,
    MODIFY `shipping_provider` VARCHAR(60) NOT NULL DEFAULT 'shiprocket',
    MODIFY `status` ENUM('PENDING', 'SERVICEABILITY_PENDING', 'READY_TO_SHIP', 'CREATED', 'AWB_ASSIGNED', 'LABEL_CREATED', 'PICKUP_SCHEDULED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELIVERY_FAILED', 'FAILED', 'RTO_INITIATED', 'RTO_IN_TRANSIT', 'RTO_DELIVERED', 'RETURNED', 'CANCELLED', 'EXCEPTION') NOT NULL DEFAULT 'PENDING';

-- CreateTable
CREATE TABLE `ag_shipping_webhook_events` (
    `id` VARCHAR(191) NOT NULL,
    `provider` VARCHAR(40) NOT NULL DEFAULT 'shiprocket',
    `provider_event_id` VARCHAR(190) NOT NULL,
    `event_type` VARCHAR(120) NOT NULL,
    `process_status` ENUM('RECEIVED', 'PROCESSED', 'FAILED', 'IGNORED') NOT NULL DEFAULT 'RECEIVED',
    `payload_hash` VARCHAR(128) NOT NULL,
    `error_summary` VARCHAR(500) NULL,
    `received_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `processed_at` DATETIME(3) NULL,

    UNIQUE INDEX `ag_shipping_webhook_events_provider_event_id_key`(`provider_event_id`),
    INDEX `ag_shipping_webhook_events_process_status_received_at_idx`(`process_status`, `received_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_order_cancellations` (
    `id` VARCHAR(191) NOT NULL,
    `public_id` VARCHAR(40) NOT NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `status` ENUM('REQUESTED', 'APPROVED', 'REJECTED', 'IN_PROGRESS', 'COMPLETED', 'FAILED', 'MANUAL_REVIEW') NOT NULL DEFAULT 'REQUESTED',
    `reason` VARCHAR(500) NOT NULL,
    `requested_by_id` VARCHAR(191) NULL,
    `reviewed_by_id` VARCHAR(191) NULL,
    `review_notes` VARCHAR(500) NULL,
    `saga_progress` JSON NULL,
    `idempotency_key` VARCHAR(80) NOT NULL,
    `completed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_order_cancellations_public_id_key`(`public_id`),
    UNIQUE INDEX `ag_order_cancellations_idempotency_key_key`(`idempotency_key`),
    INDEX `ag_order_cancellations_order_id_status_idx`(`order_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_tax_invoices` (
    `id` VARCHAR(191) NOT NULL,
    `invoice_number` VARCHAR(40) NOT NULL,
    `order_id` VARCHAR(191) NOT NULL,
    `status` ENUM('DRAFT', 'ISSUED', 'VOID') NOT NULL DEFAULT 'ISSUED',
    `currency` VARCHAR(3) NOT NULL DEFAULT 'INR',
    `grand_total` DECIMAL(12, 2) NOT NULL,
    `snapshot` JSON NOT NULL,
    `snapshot_hash` VARCHAR(64) NOT NULL,
    `storage_key` VARCHAR(500) NULL,
    `issued_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `generated_by_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_tax_invoices_invoice_number_key`(`invoice_number`),
    INDEX `ag_tax_invoices_issued_at_idx`(`issued_at`),
    UNIQUE INDEX `ag_tax_invoices_order_id_status_key`(`order_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_notification_templates` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(80) NOT NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `channel` ENUM('EMAIL', 'SMS', 'WHATSAPP', 'IN_APP', 'LOG') NOT NULL DEFAULT 'EMAIL',
    `subject` VARCHAR(200) NULL,
    `body_text` TEXT NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_notification_templates_code_key`(`code`),
    INDEX `ag_notification_templates_channel_is_active_idx`(`channel`, `is_active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_notification_outbox` (
    `id` VARCHAR(191) NOT NULL,
    `public_id` VARCHAR(40) NOT NULL,
    `dedupe_key` VARCHAR(160) NOT NULL,
    `order_id` VARCHAR(191) NULL,
    `template_id` VARCHAR(191) NULL,
    `template_code` VARCHAR(80) NOT NULL,
    `channel` ENUM('EMAIL', 'SMS', 'WHATSAPP', 'IN_APP', 'LOG') NOT NULL DEFAULT 'EMAIL',
    `recipient_masked` VARCHAR(120) NOT NULL,
    `payload` JSON NOT NULL,
    `status` ENUM('PENDING', 'PROCESSING', 'SENT', 'FAILED', 'DEAD_LETTER', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `attempt_count` INTEGER NOT NULL DEFAULT 0,
    `last_error` VARCHAR(500) NULL,
    `sent_at` DATETIME(3) NULL,
    `next_attempt_at` DATETIME(3) NULL,
    `retried_by_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_notification_outbox_public_id_key`(`public_id`),
    UNIQUE INDEX `ag_notification_outbox_dedupe_key_key`(`dedupe_key`),
    INDEX `ag_notification_outbox_status_next_attempt_at_idx`(`status`, `next_attempt_at`),
    INDEX `ag_notification_outbox_order_id_idx`(`order_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_invoice_sequences` (
    `id` VARCHAR(191) NOT NULL,
    `series` VARCHAR(20) NOT NULL,
    `next_value` INTEGER NOT NULL DEFAULT 1,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ag_invoice_sequences_series_key`(`series`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ag_background_job_runs` (
    `id` VARCHAR(191) NOT NULL,
    `job_name` VARCHAR(80) NOT NULL,
    `status` VARCHAR(40) NOT NULL,
    `summary` JSON NULL,
    `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finished_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ag_background_job_runs_job_name_started_at_idx`(`job_name`, `started_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `ag_production_jobs_public_id_key` ON `ag_production_jobs`(`public_id`);

-- CreateIndex
CREATE UNIQUE INDEX `ag_refunds_public_id_key` ON `ag_refunds`(`public_id`);

-- CreateIndex
CREATE UNIQUE INDEX `ag_refunds_idempotency_key_key` ON `ag_refunds`(`idempotency_key`);

-- CreateIndex
CREATE UNIQUE INDEX `ag_shipments_public_id_key` ON `ag_shipments`(`public_id`);

-- CreateIndex
CREATE UNIQUE INDEX `ag_shipments_idempotency_key_key` ON `ag_shipments`(`idempotency_key`);

-- CreateIndex
CREATE INDEX `ag_shipments_provider_order_id_idx` ON `ag_shipments`(`provider_order_id`);

-- AddForeignKey
ALTER TABLE `ag_refunds` ADD CONSTRAINT `ag_refunds_initiated_by_id_fkey` FOREIGN KEY (`initiated_by_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_order_cancellations` ADD CONSTRAINT `ag_order_cancellations_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_order_cancellations` ADD CONSTRAINT `ag_order_cancellations_requested_by_id_fkey` FOREIGN KEY (`requested_by_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_order_cancellations` ADD CONSTRAINT `ag_order_cancellations_reviewed_by_id_fkey` FOREIGN KEY (`reviewed_by_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_tax_invoices` ADD CONSTRAINT `ag_tax_invoices_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_tax_invoices` ADD CONSTRAINT `ag_tax_invoices_generated_by_id_fkey` FOREIGN KEY (`generated_by_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_notification_outbox` ADD CONSTRAINT `ag_notification_outbox_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `ag_orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_notification_outbox` ADD CONSTRAINT `ag_notification_outbox_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `ag_notification_templates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ag_notification_outbox` ADD CONSTRAINT `ag_notification_outbox_retried_by_id_fkey` FOREIGN KEY (`retried_by_id`) REFERENCES `ag_users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
