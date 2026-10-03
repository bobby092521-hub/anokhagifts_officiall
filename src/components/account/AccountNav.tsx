import { AccountSubnav } from "@/components/account/AccountSubnav";
import { countCustomerOrders } from "@/lib/cart/counts";
import { getSession } from "@/lib/auth/session";
import { isCustomerSession } from "@/lib/auth/rbac";

export async function AccountNav() {
  const session = await getSession();
  const orderCount = session && isCustomerSession(session)
    ? await countCustomerOrders(session.userId)
    : 0;

  return <AccountSubnav showOrders={orderCount > 0} />;
}
