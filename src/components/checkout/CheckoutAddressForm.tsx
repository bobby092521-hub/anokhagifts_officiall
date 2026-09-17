"use client";

import { useActionState, useState } from "react";
import {
  saveCheckoutAddressAction,
  type CheckoutActionState,
} from "@/app/actions/checkout";
import { Button } from "@/components/ui/Button";
import { INDIAN_STATES } from "@/lib/checkout/india";

type SavedAddress = {
  id: string;
  fullName: string;
  mobile: string;
  line1: string;
  city: string;
  state: string;
  pinCode: string;
  isDefaultShipping: boolean;
};

function Field({
  label,
  name,
  required,
  type = "text",
  autoComplete,
  defaultValue,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
}) {
  const id = name;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-charcoal">
        {label}
        {required ? <span className="text-brand-gold"> *</span> : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        className="w-full rounded-brand-sm border border-soft-border bg-white px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
      />
    </div>
  );
}

export function CheckoutAddressForm({
  savedAddresses,
}: {
  savedAddresses: SavedAddress[];
}) {
  const [state, action, pending] = useActionState<CheckoutActionState, FormData>(
    saveCheckoutAddressAction,
    {},
  );
  const [billingSame, setBillingSame] = useState(true);
  const [shippingAddressId, setShippingAddressId] = useState(
    savedAddresses.find((a) => a.isDefaultShipping)?.id ?? "",
  );

  return (
    <form action={action} className="space-y-8" noValidate>
      {state.error ? (
        <div
          role="alert"
          className="rounded-brand-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {state.error}
        </div>
      ) : null}

      <fieldset className="space-y-4">
        <legend className="font-heading text-xl text-brand-blue">Contact</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" name="contactName" required autoComplete="name" />
          <Field
            label="Mobile"
            name="contactMobile"
            required
            autoComplete="tel"
          />
          <div className="sm:col-span-2">
            <Field
              label="Email"
              name="contactEmail"
              type="email"
              required
              autoComplete="email"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-heading text-xl text-brand-blue">Shipping address</legend>
        {savedAddresses.length > 0 ? (
          <div className="space-y-2">
            <label htmlFor="shippingAddressId" className="text-sm font-medium">
              Saved address
            </label>
            <select
              id="shippingAddressId"
              name="shippingAddressId"
              value={shippingAddressId}
              onChange={(e) => setShippingAddressId(e.target.value)}
              className="w-full rounded-brand-sm border border-soft-border bg-white px-3 py-2"
            >
              <option value="">Enter a new address</option>
              {savedAddresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.fullName} — {address.line1}, {address.city} {address.pinCode}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {!shippingAddressId ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="shippingFullName" required />
            <Field label="Mobile" name="shippingMobile" required />
            <div className="sm:col-span-2">
              <Field label="Address line 1" name="shippingLine1" required />
            </div>
            <div className="sm:col-span-2">
              <Field label="Address line 2" name="shippingLine2" />
            </div>
            <Field label="Landmark" name="shippingLandmark" />
            <Field label="City" name="shippingCity" required />
            <div className="space-y-1">
              <label htmlFor="shippingState" className="block text-sm font-medium">
                State <span className="text-brand-gold">*</span>
              </label>
              <select
                id="shippingState"
                name="shippingState"
                required
                className="w-full rounded-brand-sm border border-soft-border bg-white px-3 py-2"
                defaultValue=""
              >
                <option value="" disabled>
                  Select state
                </option>
                {INDIAN_STATES.map((state) => (
                  <option key={state.code} value={state.code}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>
            <Field label="PIN code" name="shippingPinCode" required autoComplete="postal-code" />
          </div>
        ) : null}
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="font-heading text-xl text-brand-blue">Billing address</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="billingSameAsShipping"
            checked={billingSame}
            onChange={(e) => setBillingSame(e.target.checked)}
          />
          Billing address same as shipping
        </label>
        {!billingSame ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" name="billingFullName" required />
            <Field label="Mobile" name="billingMobile" required />
            <div className="sm:col-span-2">
              <Field label="Address line 1" name="billingLine1" required />
            </div>
            <Field label="City" name="billingCity" required />
            <div className="space-y-1">
              <label htmlFor="billingState" className="block text-sm font-medium">
                State <span className="text-brand-gold">*</span>
              </label>
              <select
                id="billingState"
                name="billingState"
                required
                className="w-full rounded-brand-sm border border-soft-border bg-white px-3 py-2"
                defaultValue=""
              >
                <option value="" disabled>
                  Select state
                </option>
                {INDIAN_STATES.map((state) => (
                  <option key={state.code} value={state.code}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>
            <Field label="PIN code" name="billingPinCode" required />
          </div>
        ) : null}
      </fieldset>

      <div className="space-y-2">
        <label htmlFor="couponCode" className="block text-sm font-medium">
          Coupon code (optional)
        </label>
        <input
          id="couponCode"
          name="couponCode"
          className="w-full max-w-sm rounded-brand-sm border border-soft-border bg-white px-3 py-2"
          placeholder="e.g. [DEV]-FIXED100"
        />
      </div>

      <Button type="submit" disabled={pending} variant="secondary">
        {pending ? "Saving…" : "Continue to review"}
      </Button>
    </form>
  );
}
