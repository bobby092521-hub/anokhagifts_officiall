"use client";

import { useActionState, useState } from "react";
import type { AddressType } from "@prisma/client";
import {
  createAddressAction,
  deleteAddressAction,
  updateAddressAction,
  type AccountActionState,
} from "@/app/actions/account";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/FormControls";

const initial: AccountActionState = {};

export type AddressItem = {
  id: string;
  type: AddressType;
  fullName: string;
  mobile: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  district: string | null;
  state: string;
  pinCode: string;
  isDefaultBilling: boolean;
  isDefaultShipping: boolean;
};

const typeOptions = [
  { value: "SHIPPING", label: "Shipping" },
  { value: "BILLING", label: "Billing" },
  { value: "BOTH", label: "Shipping & billing" },
];

function AddressFields({
  address,
  fieldErrors,
}: {
  address?: AddressItem;
  fieldErrors?: Record<string, string>;
}) {
  return (
    <>
      <TextField
        label="Full name"
        name="fullName"
        defaultValue={address?.fullName ?? ""}
        required
        error={fieldErrors?.fullName}
      />
      <TextField
        label="Mobile"
        name="mobile"
        type="tel"
        inputMode="numeric"
        defaultValue={address?.mobile ?? ""}
        required
        error={fieldErrors?.mobile}
      />
      <TextField
        label="Address line 1"
        name="line1"
        defaultValue={address?.line1 ?? ""}
        required
        error={fieldErrors?.line1}
      />
      <TextField
        label="Address line 2 (optional)"
        name="line2"
        defaultValue={address?.line2 ?? ""}
        error={fieldErrors?.line2}
      />
      <TextField
        label="Landmark (optional)"
        name="landmark"
        defaultValue={address?.landmark ?? ""}
        error={fieldErrors?.landmark}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="City"
          name="city"
          defaultValue={address?.city ?? ""}
          required
          error={fieldErrors?.city}
        />
        <TextField
          label="District (optional)"
          name="district"
          defaultValue={address?.district ?? ""}
          error={fieldErrors?.district}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="State"
          name="state"
          defaultValue={address?.state ?? ""}
          required
          error={fieldErrors?.state}
        />
        <TextField
          label="PIN code"
          name="pinCode"
          inputMode="numeric"
          pattern="\d{6}"
          maxLength={6}
          defaultValue={address?.pinCode ?? ""}
          required
          hint="6-digit Indian PIN code"
          error={fieldErrors?.pinCode}
        />
      </div>
      <SelectField
        label="Address type"
        name="type"
        defaultValue={address?.type ?? "SHIPPING"}
        options={typeOptions}
        error={fieldErrors?.type}
      />
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            name="isDefaultShipping"
            defaultChecked={address?.isDefaultShipping}
            className="h-4 w-4 rounded border-soft-border"
          />
          Default shipping
        </label>
        <label className="flex items-center gap-2 text-sm text-charcoal">
          <input
            type="checkbox"
            name="isDefaultBilling"
            defaultChecked={address?.isDefaultBilling}
            className="h-4 w-4 rounded border-soft-border"
          />
          Default billing
        </label>
      </div>
    </>
  );
}

function AddressFormPanel({
  title,
  address,
  onCancel,
}: {
  title: string;
  address?: AddressItem;
  onCancel?: () => void;
}) {
  const actionFn = address ? updateAddressAction : createAddressAction;
  const [state, action, pending] = useActionState(actionFn, initial);

  return (
    <div className="rounded-brand-lg border border-soft-border bg-surface p-6 shadow-brand-sm">
      <h3 className="font-heading text-xl text-brand-blue">{title}</h3>
      <form action={action} className="mt-4 space-y-4">
        {address ? <input type="hidden" name="addressId" value={address.id} /> : null}
        <AddressFields address={address} fieldErrors={state.fieldErrors} />
        {state.error ? (
          <p className="text-sm text-error" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.ok && state.message ? (
          <Alert title="Saved" variant="success">
            {state.message}
          </Alert>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save address"}
          </Button>
          {onCancel ? (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
    </div>
  );
}

function DeleteAddressButton({ addressId }: { addressId: string }) {
  const [state, action, pending] = useActionState(deleteAddressAction, initial);

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("Remove this address? This cannot be undone.")) {
          event.preventDefault();
          return;
        }
      }}
    >
      <input type="hidden" name="addressId" value={addressId} />
      <input type="hidden" name="confirmDelete" value="yes" />
      {state.error ? (
        <p className="mb-2 text-sm text-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Removing…" : "Delete"}
      </Button>
    </form>
  );
}

export function AddressManager({ addresses }: { addresses: AddressItem[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(addresses.length === 0);

  const editing = editingId ? addresses.find((a) => a.id === editingId) : undefined;

  return (
    <div className="space-y-8">
      {showCreate && !editing ? (
        <AddressFormPanel title="Add address" onCancel={addresses.length ? () => setShowCreate(false) : undefined} />
      ) : null}

      {editing ? (
        <AddressFormPanel
          title="Edit address"
          address={editing}
          onCancel={() => setEditingId(null)}
        />
      ) : null}

      {!showCreate && !editing ? (
        <Button type="button" onClick={() => setShowCreate(true)}>
          Add new address
        </Button>
      ) : null}

      {addresses.length > 0 ? (
        <ul className="space-y-4">
          {addresses.map((address) => (
            <li
              key={address.id}
              className="rounded-brand-lg border border-soft-border bg-white p-5 shadow-brand-sm"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold text-brand-blue">{address.fullName}</p>
                  <p className="mt-1 text-sm text-muted">
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                    <br />
                    {address.city}, {address.state} {address.pinCode}
                    <br />
                    {address.mobile}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {address.isDefaultShipping ? (
                      <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-xs font-semibold text-brand-blue">
                        Default shipping
                      </span>
                    ) : null}
                    {address.isDefaultBilling ? (
                      <span className="rounded-full bg-brand-gold/15 px-2 py-0.5 text-xs font-semibold text-brand-gold">
                        Default billing
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setShowCreate(false);
                      setEditingId(address.id);
                    }}
                  >
                    Edit
                  </Button>
                  <DeleteAddressButton addressId={address.id} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
