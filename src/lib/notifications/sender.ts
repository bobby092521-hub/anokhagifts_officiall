/**
 * Notification sender interface — log/preview when no email provider configured.
 */

export type SendNotificationInput = {
  channel: string;
  subject: string;
  body: string;
  templateCode: string;
  recipientMasked: string;
};

export type NotificationSender = {
  send(input: SendNotificationInput): Promise<{ delivered: boolean; mode: string }>;
};

export function getNotificationSender(
  source: NodeJS.ProcessEnv = process.env,
): NotificationSender {
  const provider = (source.NOTIFICATION_PROVIDER ?? "log").toLowerCase();

  if (provider === "log" || !source.SMTP_HOST) {
    return {
      async send(input) {
        // Development preview — never claim real delivery
        console.info(
          `[notification:log] template=${input.templateCode} channel=${input.channel} to=${input.recipientMasked} subject=${input.subject.slice(0, 80)}`,
        );
        return { delivered: false, mode: "log" };
      },
    };
  }

  // SMTP adapter deferred — require explicit config beyond placeholders
  return {
    async send() {
      throw new Error(
        "NOTIFICATION PROVIDER USER ACTION REQUIRED — configure a transactional email provider",
      );
    },
  };
}

export function isNotificationProviderConfigured(
  source: NodeJS.ProcessEnv = process.env,
): boolean {
  const provider = (source.NOTIFICATION_PROVIDER ?? "log").toLowerCase();
  return provider !== "log" && Boolean(source.SMTP_HOST || source.RESEND_API_KEY);
}
