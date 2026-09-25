"use client";

import { useActionState } from "react";
import { updatePublicSettingsAction } from "@/app/actions/admin/content";
import type { AdminActionState } from "@/lib/admin/action-utils";
import { PUBLIC_SETTING_KEYS } from "@/lib/validation/content";
import { AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { Button } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/FormControls";

const LABELS: Record<(typeof PUBLIC_SETTING_KEYS)[number], string> = {
  announcement_text: "Announcement banner text",
  support_email: "Support email",
  support_mobile: "Support mobile",
  business_hours: "Business hours",
  social_instagram: "Instagram URL",
  social_facebook: "Facebook URL",
  social_youtube: "YouTube URL",
  social_pinterest: "Pinterest URL",
  footer_text: "Footer text",
  public_address: "Public address",
  default_seo_title: "Default SEO title",
  default_seo_description: "Default SEO description",
  homepage_show_bestsellers: "Show bestsellers on homepage (true/false)",
};

const empty: AdminActionState = {};

export function PublicSettingsForm({
  values,
}: {
  values: Record<string, string>;
}) {
  const [state, action, pending] = useActionState(updatePublicSettingsAction, empty);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl text-brand-blue">Public settings</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Only allowlisted keys are editable here. Values marked public appear on the storefront.
        </p>
      </div>
      <AdminFormFeedback state={state} />
      <form action={action} className="max-w-2xl space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm">
        {PUBLIC_SETTING_KEYS.map((key) =>
          key === "footer_text" || key === "default_seo_description" || key === "announcement_text" ? (
            <TextArea
              key={key}
              label={LABELS[key]}
              name={key}
              defaultValue={values[key] ?? ""}
            />
          ) : (
            <TextField key={key} label={LABELS[key]} name={key} defaultValue={values[key] ?? ""} />
          ),
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </Button>
      </form>
    </div>
  );
}
