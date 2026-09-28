import Link from "next/link";
import { redirect } from "next/navigation";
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
  title: "Past orders",
  description: "View your previous Anokha Gift orders.",
  path: "/account/orders",
  noIndex: true,
});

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
      payments: { select: { status: true, method: true }, take: 1, orderBy: { createdAt: "desc" } },
      items: { select: { productName: true }, take: 3 },
    },
  });

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Account", href: "/account" },
          { label: "Past orders" },
        ]}
      />
      <section className="container-brand pb-20 pt-4">
        <h1 className="font-heading text-hero text-brand-blue">Past orders</h1>
        <p className="mt-3 text-muted">Orders linked to your signed-in account.</p>
        {orders.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title="No orders yet"
              description="When you place an order, it will appear here."
              actionHref="/shop"
              actionLabel="Browse shop"
            />
          </div>
        ) : (
          <ul className="mt-10 divide-y divide-soft-border rounded-brand-lg border border-soft-border bg-surface">
            {orders.map((order) => {
              const total = Number.parseFloat(decimalToString(order.grandTotal) ?? "0");
              const payment = order.payments[0];
              return (
                <li
                  key={order.id}
                  className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-brand-blue">{order.orderNumber}</p>
                    <p className="text-sm text-muted">
                      {(order.placedAt ?? order.createdAt).toLocaleDateString("en-IN")} ·{" "}
                      {order.status.replaceAll("_", " ")}
                      {payment
                        ? ` · ${payment.method === "COD" ? "Cash on Delivery" : "Prepaid"} ${payment.status.replaceAll("_", " ")}`
                        : null}
                    </p>
                    <p className="text-sm text-muted">
                      {order.items.map((i) => i.productName).join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-semibold">{formatINR(total)}</p>
                    <Link
                      href={`/account/orders/${encodeURIComponent(order.orderNumber)}`}
                      className="text-sm font-semibold text-brand-blue hover:underline"
                    >
                      Details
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
