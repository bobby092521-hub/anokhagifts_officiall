"use client";

import { useActionState, useLayoutEffect, useState } from "react";
import {
  saveCheckoutAddressAction,
  type CheckoutActionState,
} from "@/app/actions/checkout";
import { Button } from "@/components/ui/Button";
import { INDIAN_STATES } from "@/lib/checkout/india";
import { cn } from "@/lib/utils";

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

type FieldName =
  | "contactName"
  | "contactMobile"
  | "contactEmail"
  | "shippingFullName"
  | "shippingMobile"
  | "shippingLine1"
  | "shippingLine2"
  | "shippingLandmark"
  | "shippingCity"
  | "shippingState"
  | "shippingPinCode"
  | "billingFullName"
  | "billingMobile"
  | "billingLine1"
  | "billingCity"
  | "billingState"
  | "billingPinCode"
  | "couponCode";

type FormValues = Record<FieldName, string>;

const emptyValues: FormValues = {
  contactName: "",
  contactMobile: "",
  contactEmail: "",
  shippingFullName: "",
  shippingMobile: "",
  shippingLine1: "",
  shippingLine2: "",
  shippingLandmark: "",
  shippingCity: "",
  shippingState: "",
  shippingPinCode: "",
  billingFullName: "",
  billingMobile: "",
  billingLine1: "",
  billingCity: "",
  billingState: "",
  billingPinCode: "",
  couponCode: "",
};

const inputClass =
  "w-full rounded-brand-sm border bg-white px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-brand-blue";

function Field({
  label,
  name,
  value,
  onChange,
  required,
  type = "text",
  autoComplete,
  error,
}: {
  label: string;
  name: FieldName;
  value: string;
  onChange: (name: FieldName, value: string) => void;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium text-charcoal">
        {label}
        {required ? <span className="text-brand-gold"> *</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        onChange={(event) => onChange(name, event.target.value)}
        className={cn(inputClass, error ? "border-red-500" : "border-soft-border")}
      />
      {error ? (
        <p id={`${name}-error`} className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function StateSelect({
  id,
  value,
  error,
  onChange,
}: {
  id: "shippingState" | "billingState";
  value: string;
  error?: string;
  onChange: (name: FieldName, value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        State <span className="text-brand-gold">*</span>
      </label>
      <select
        id={id}
        name={id}
        value={value}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange(id, event.target.value)}
        className={cn(inputClass, error ? "border-red-500" : "border-soft-border")}
      >
        <option value="" disabled>
          Select state
        </option>
        {INDIAN_STATES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.name}
          </option>
        ))}
      </select>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}

export function CheckoutAddressForm({
  savedAddresses,
}: {
  savedAddresses: SavedAddress[];
}) {
  const [state, formAction, pending] = useActionState(
    saveCheckoutAddressAction,
    {} as CheckoutActionState,
  );
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [billingSame, setBillingSame] = useState(true);
  const [shippingAddressId, setShippingAddressId] = useState(
    savedAddresses.find((address) => address.isDefaultShipping)?.id ?? "",
  );

  const fieldErrors = state.fieldErrors ?? {};

  useLayoutEffect(() => {
    if (!state.focusField && !state.error) return;
    // React resets the form after a server action. Rewrite the same values so filled fields stay.
    setValues((current) => ({ ...current }));
    if (!state.focusField) return;
    const field = document.getElementById(state.focusField);
    if (!field) return;
    field.scrollIntoView({ behavior: "smooth", block: "center" });
    field.focus({ preventScroll: true });
  }, [state]);

  function updateField(name: FieldName, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  return (
    <form action={formAction} className="space-y-8" noValidate>
      {state.error && !state.focusField ? (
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
          <Field
            label="Full name"
            name="contactName"
            value={values.contactName}
            onChange={updateField}
            required
            autoComplete="name"
            error={fieldErrors.contactName}
          />
          <Field
            label="Mobile"
            name="contactMobile"
            value={values.contactMobile}
            onChange={updateField}
            required
            autoComplete="tel"
            error={fieldErrors.contactMobile}
          />
          <div className="sm:col-span-2">
            <Field
              label="Email"
              name="contactEmail"
              type="email"
              value={values.contactEmail}
              onChange={updateField}
              required
              autoComplete="email"
              error={fieldErrors.contactEmail}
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
              onChange={(event) => setShippingAddressId(event.target.value)}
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
            <Field
              label="Full name"
              name="shippingFullName"
              value={values.shippingFullName}
              onChange={updateField}
              required
              error={fieldErrors.shippingFullName}
            />
            <Field
              label="Mobile"
              name="shippingMobile"
              value={values.shippingMobile}
              onChange={updateField}
              required
              error={fieldErrors.shippingMobile}
            />
            <div className="sm:col-span-2">
              <Field
                label="Address line 1"
                name="shippingLine1"
                value={values.shippingLine1}
                onChange={updateField}
                required
                error={fieldErrors.shippingLine1}
              />
            </div>
            <div className="sm:col-span-2">
              <Field
                label="Address line 2"
                name="shippingLine2"
                value={values.shippingLine2}
                onChange={updateField}
              />
            </div>
            <Field
              label="Landmark"
              name="shippingLandmark"
              value={values.shippingLandmark}
              onChange={updateField}
            />
            <Field
              label="City"
              name="shippingCity"
              value={values.shippingCity}
              onChange={updateField}
              required
              error={fieldErrors.shippingCity}
            />
            <StateSelect
              id="shippingState"
              value={values.shippingState}
              error={fieldErrors.shippingState}
              onChange={updateField}
            />
            <Field
              label="PIN code"
              name="shippingPinCode"
              value={values.shippingPinCode}
              onChange={updateField}
              required
              autoComplete="postal-code"
              error={fieldErrors.shippingPinCode}
            />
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
            onChange={(event) => setBillingSame(event.target.checked)}
          />
          Billing address same as shipping
        </label>
        {!billingSame ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              name="billingFullName"
              value={values.billingFullName}
              onChange={updateField}
              required
              error={fieldErrors.billingFullName}
            />
            <Field
              label="Mobile"
              name="billingMobile"
              value={values.billingMobile}
              onChange={updateField}
              required
              error={fieldErrors.billingMobile}
            />
            <div className="sm:col-span-2">
              <Field
                label="Address line 1"
                name="billingLine1"
                value={values.billingLine1}
                onChange={updateField}
                required
                error={fieldErrors.billingLine1}
              />
            </div>
            <Field
              label="City"
              name="billingCity"
              value={values.billingCity}
              onChange={updateField}
              required
              error={fieldErrors.billingCity}
            />
            <StateSelect
              id="billingState"
              value={values.billingState}
              error={fieldErrors.billingState}
              onChange={updateField}
            />
            <Field
              label="PIN code"
              name="billingPinCode"
              value={values.billingPinCode}
              onChange={updateField}
              required
              error={fieldErrors.billingPinCode}
            />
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
          value={values.couponCode}
          onChange={(event) => updateField("couponCode", event.target.value)}
          className="w-full max-w-sm rounded-brand-sm border border-soft-border bg-white px-3 py-2"
          placeholder="Enter a coupon code"
        />
      </div>

      <Button type="submit" disabled={pending} variant="secondary">
        {pending ? "Saving…" : "Continue to review"}
      </Button>
    </form>
  );
}
