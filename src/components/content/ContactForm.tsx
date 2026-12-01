"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/FormControls";
import { BRAND } from "@/lib/brand";

const WHATSAPP_NUMBER = BRAND.whatsappNumber;
const SUPPORT_EMAIL = BRAND.supportEmail;

export function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  function openWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (trimmedMessage.length < 5) {
      setError("Please write a short message.");
      return;
    }

    setError(null);
    const lines = [
      `Hi Anokha Gifts,`,
      ``,
      `Name: ${trimmedName}`,
      trimmedPhone ? `Phone: ${trimmedPhone}` : null,
      email.trim() ? `Email: ${email.trim()}` : null,
      ``,
      `Message:`,
      trimmedMessage,
    ].filter((line): line is string => line !== null);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function openEmail() {
    const subject = encodeURIComponent(`Contact from ${name.trim() || "website"}`);
    const body = encodeURIComponent(
      [
        `Name: ${name.trim() || "-"}`,
        `Phone: ${phone.trim() || "-"}`,
        `Email: ${email.trim() || "-"}`,
        ``,
        message.trim() || "",
      ].join("\n"),
    );
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <form className="space-y-4" onSubmit={openWhatsApp} noValidate>
      <TextField
        label="Name"
        name="name"
        autoComplete="name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
      />
      <TextField
        label="Phone"
        name="phone"
        type="tel"
        autoComplete="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="WhatsApp / mobile number"
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
      />
      <TextArea
        label="Message"
        name="message"
        required
        rows={5}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Tell us about your order, bulk gifting, or product question…"
      />
      {error ? <p className="text-sm text-error">{error}</p> : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" variant="primary" className="w-full sm:w-auto">
          Send on WhatsApp
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={openEmail}
        >
          Send by Email
        </Button>
      </div>
      <p className="text-sm text-muted">
        WhatsApp opens with your message ready to send. Email opens your mail app.
      </p>
    </form>
  );
}
