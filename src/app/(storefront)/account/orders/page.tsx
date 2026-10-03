import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountNav } from "@/components/account/AccountNav";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { EmptyState } from "@/components/ui/States";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/permissions";
import { decimalToString } from "@/lib/money";
import { formatINR } from "@/lib/utils";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = buildPageMetadata({
  title: "My Orders",
  description: "View the orders placed on your Anokha Gifts account.",
  path: "/account/orders",
  noIndex: true,
});

const PAID_STATUSES = new Set(["CAPTURED", "PARTIALLY_REFUNDED", "REFUNDED"]);

export default async function PastOrdersPage() {
  const session = await getSession();
  if (!isCustomerSession(session)) {
    redirect("/login?next=/account/orders");
  }

  const orders = await prisma.order.findMany({
    where: {
      userId: session!.userId,
      status: { not: "DRAFT" },
    },
    orderBy: [{ placedAt: "desc" }, { createdAt: "desc" }],
    take: 50,
    include: {
      payments: {
        select: { status: true, method: true, amount: true },
        orderBy: { createdAt: "desc" },
      },
      items: {
        select: {
          id: true,
          productName: true,
          variantName: true,
          quantity: true,
          unitPrice: true,
        },
      },
    },
  });

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "My Orders" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">My Orders</h1>
        <p className="mt-3 text-muted">Products you have ordered on this account.</p>
        <AccountNav />
        {orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="When you place an order, it will appear here."
            actionHref="/shop"
            actionLabel="Browse shop"
          />
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => {
              const payment = order.payments[0];
              const paid = order.payments.reduce((sum, row) => {
                if (!PAID_STATUSES.has(row.status)) return sum;
                return sum + Number(decimalToString(row.amount) ?? 0);
              }, 0);
              const productPrice = Math.max(
                0,
                Number(decimalToString(order.subtotal) ?? 0) -
                  Number(decimalToString(order.discountAmount) ?? 0),
              );
              const isCod = (order.paymentMethodSnapshot ?? payment?.method) === "COD";
              return (
                <li
                  key={order.id}
                  className="rounded-brand-lg border border-soft-border bg-surface p-4 shadow-brand-sm sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-brand-blue">{order.orderNumber}</p>
                      <p className="mt-1 text-sm text-muted">
                        {(order.placedAt ?? order.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-charcoal">
                        {order.status.replaceAll("_", " ")}
                      </span>
                      <span
                        className={
                          isCod
                            ? "inline-flex rounded-full bg-warm-ivory px-2.5 py-1 text-xs font-semibold text-brand-gold-dark"
                            : "inline-flex rounded-full bg-[#E8F0FF] px-2.5 py-1 text-xs font-semibold text-brand-blue"
                        }
                      >
                        {isCod ? "Cash on Delivery" : "Prepaid"}
                      </span>
                    </div>
                  </div>
                  <ul className="mt-4 divide-y divide-soft-border rounded-brand-md border border-soft-border">
                    {order.items.map((item) => (
                      <li key={item.id} className="px-3 py-2.5 text-sm">
                        <p className="font-semibold text-charcoal">{item.productName}</p>
                        <p className="text-muted">
                          {item.variantName ? `${item.variantName} · ` : null}
                          Qty {item.quantity} ·{" "}
                          {formatINR(Number(decimalToString(item.unitPrice) ?? 0))} each
                        </p>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <p className="text-muted">
                      Product price{" "}
                      <span className="font-semibold text-charcoal">{formatINR(productPrice)}</span>
                      <span className="mx-2">·</span>
                      Paid <span className="font-semibold text-charcoal">{formatINR(paid)}</span>
                    </p>
                    <Link
                      href={`/account/orders/${encodeURIComponent(order.orderNumber)}`}
                      className="font-semibold text-brand-blue hover:underline"
                    >
                      View order
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
