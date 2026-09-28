"use client";

import { useState, type FormEvent } from "react";
import {
  subscribeNewsletterAction,
  type NewsletterState,
} from "@/app/actions/newsletter";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormControls";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<NewsletterState>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    try {
      const formData = new FormData();
      formData.set("email", email);
      const result = await subscribeNewsletterAction({}, formData);
      setState(result);
      if (result.ok) setEmail("");
    } finally {
      setPending(false);
    }
  }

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
            Join the Anokha Gifts list for new launches, gift ideas and festive offers.
          </p>
        </div>
        <form
          className="rounded-brand-lg bg-white/95 p-5 text-charcoal shadow-brand-md"
          onSubmit={onSubmit}
          noValidate
        >
          <TextField
            label="Email address"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (state.error) setState({});
            }}
            error={state.error}
            hint="We will never share your email."
          />
          <div className="mt-4">
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Subscribing…" : "Subscribe"}
            </Button>
          </div>
          {state.ok && state.message ? (
            <p className="mt-3 text-sm text-brand-emerald" role="status">
              {state.message}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
