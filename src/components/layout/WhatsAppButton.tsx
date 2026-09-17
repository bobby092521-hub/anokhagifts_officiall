import Link from "next/link";

export function WhatsAppButton() {
  return (
    <Link
      href="/contact"
      aria-label="WhatsApp and help placeholder — contact us"
      className="btn-tap fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-brand-emerald px-4 py-3 text-sm font-semibold text-white shadow-brand-lg transition hover:brightness-110"
    >
      <span aria-hidden>💬</span>
      Help
    </Link>
  );
}
