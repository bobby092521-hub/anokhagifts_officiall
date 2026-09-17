"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="border-y border-soft-border bg-gradient-to-r from-brand-blue to-surface-deep text-white"
    >
      <div className="container-brand grid gap-8 py-14 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-gold">
            Stay inspired
          </p>
          <h2 id="newsletter-heading" className="mt-3 font-heading text-section text-white">
            Gift ideas, launches and festive offers
          </h2>
          <p className="mt-3 max-w-xl text-white/85">
            Join the Anokha Gift list. This Phase 1 form is a UI prototype and does not send data.
          </p>
        </div>
        <form
          className="rounded-brand-lg bg-white/95 p-5 text-charcoal shadow-brand-md"
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          <TextField
            label="Email address"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            hint="We will never share your email."
          />
          <div className="mt-4">
            <Button type="submit" className="w-full">
              Subscribe
            </Button>
          </div>
          {submitted ? (
            <p className="mt-3 text-sm text-brand-emerald" role="status">
              Thanks — newsletter capture will go live in a later phase.
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
