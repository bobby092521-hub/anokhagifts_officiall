"use client";

import { useActionState } from "react";
import type { AdminActionState } from "@/lib/admin/action-utils";
import { AdminFieldError, AdminFormFeedback } from "@/components/admin/AdminFormFeedback";
import { Button } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/FormControls";
import {
  clonePersonalizationTemplateAction,
  publishPersonalizationTemplateAction,
  retirePersonalizationTemplateAction,
  updatePersonalizationTemplateAction,
} from "@/app/actions/admin/personalization-templates";
import Link from "next/link";

type Props = {
  title: string;
  createAction?: (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  initial?: {
    id: string;
    familyCode: string;
    code: string;
    name: string;
    description: string | null;
    previewWidth: number;
    previewHeight: number;
    personalizationCharge: string;
    canvasConfig: unknown;
    status: string;
    version: number;
  };
  canPublish?: boolean;
  canRetire?: boolean;
  canClone?: boolean;
};

const empty: AdminActionState = {};

export function PersonalizationTemplateForm({
  title,
  createAction,
  initial,
  canPublish,
  canRetire,
  canClone,
}: Props) {
  const saveAction = createAction ?? updatePersonalizationTemplateAction;
  const [state, formAction, pending] = useActionState(saveAction, empty);
  const [publishState, publishAction, publishPending] = useActionState(
    publishPersonalizationTemplateAction,
    empty,
  );
  const [retireState, retireAction, retirePending] = useActionState(
    retirePersonalizationTemplateAction,
    empty,
  );
  const [cloneState, cloneAction, clonePending] = useActionState(
    clonePersonalizationTemplateAction,
    empty,
  );

  const readOnly = initial?.status === "PUBLISHED" || initial?.status === "RETIRED";
  const canvasJson =
    initial?.canvasConfig != null
      ? JSON.stringify(initial.canvasConfig, null, 2)
      : '{\n  "background": "#FFF9ED",\n  "safeArea": { "x": 80, "y": 80, "w": 1040, "h": 740 }\n}';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-3xl text-brand-blue">{title}</h1>
        {initial ? (
          <Link
            href={`/dashadmin/personalization/templates/families/${encodeURIComponent(initial.familyCode)}`}
            className="text-sm font-semibold text-brand-blue hover:underline"
          >
            Family {initial.familyCode} versions
          </Link>
        ) : null}
      </div>

      <AdminFormFeedback state={state} />
      <AdminFormFeedback state={publishState} />
      <AdminFormFeedback state={retireState} />
      <AdminFormFeedback state={cloneState} />

      <form
        action={formAction}
        className="max-w-3xl space-y-4 rounded-brand-lg border border-soft-border bg-white p-6 shadow-brand-sm"
      >
        {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}
        {initial ? (
          <>
            <p className="text-sm text-muted">
              Code <span className="font-mono text-charcoal">{initial.code}</span> · v
              {initial.version} · {initial.status}
            </p>
          </>
        ) : (
          <>
            <TextField label="Family code" name="familyCode" required placeholder="DEV_FRAME" />
            <AdminFieldError state={state} name="familyCode" />
          </>
        )}
        <TextField label="Name" name="name" required defaultValue={initial?.name ?? ""} readOnly={readOnly} />
        <AdminFieldError state={state} name="name" />
        <TextArea
          label="Description"
          name="description"
          defaultValue={initial?.description ?? ""}
          readOnly={readOnly}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Preview width (px)"
            name="previewWidth"
            type="number"
            required
            defaultValue={String(initial?.previewWidth ?? 1200)}
            readOnly={readOnly}
          />
          <TextField
            label="Preview height (px)"
            name="previewHeight"
            type="number"
            required
            defaultValue={String(initial?.previewHeight ?? 900)}
            readOnly={readOnly}
          />
        </div>
        <TextField
          label="Personalization charge (INR)"
          name="personalizationCharge"
          required
          defaultValue={initial?.personalizationCharge ?? "0.00"}
          readOnly={readOnly}
        />
        <AdminFieldError state={state} name="personalizationCharge" />
        <TextArea
          label="Canvas config (JSON)"
          name="canvasConfigJson"
          rows={10}
          className="font-mono text-sm"
          defaultValue={canvasJson}
          readOnly={readOnly}
        />
        <AdminFieldError state={state} name="canvasConfigJson" />
        {!readOnly ? (
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save draft"}
          </Button>
        ) : (
          <p className="text-sm text-muted">Published and retired templates cannot be edited.</p>
        )}
      </form>

      {initial && canPublish && initial.status === "DRAFT" ? (
        <form action={publishAction} className="max-w-3xl">
          <input type="hidden" name="id" value={initial.id} />
          <Button type="submit" variant="outline" disabled={publishPending}>
            Publish template
          </Button>
        </form>
      ) : null}

      {initial && canRetire && initial.status === "PUBLISHED" ? (
        <form action={retireAction} className="max-w-3xl">
          <input type="hidden" name="id" value={initial.id} />
          <Button type="submit" variant="outline" disabled={retirePending}>
            Retire template
          </Button>
        </form>
      ) : null}

      {initial && canClone && initial.status === "PUBLISHED" ? (
        <form action={cloneAction} className="max-w-3xl">
          <input type="hidden" name="id" value={initial.id} />
          <Button type="submit" disabled={clonePending}>
            Clone to new draft version
          </Button>
        </form>
      ) : null}
    </div>
  );
}
