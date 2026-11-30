import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { AdminShell } from "@/components/admin/shell";
import { getStaff } from "@/lib/supabase/server";
import { signOut } from "../staff/login/actions";
import { orders, tickets } from "@/lib/data/ops";
import { payoutRows } from "@/lib/marketplace";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Alaba Admin" },
  robots: { index: false, follow: false },
};

/**
 * Admin area. proxy.ts only lets signed-in staff through; RLS enforces roles
 * again in the database.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await getStaff();
  const counts = {
    "/admin/orders": orders.filter((o) => o.stage === "paid" || o.stage === "awaiting_balance").length,
    "/admin/sourcing": orders.filter((o) => o.stage === "sourcing" || o.stage === "paid").length,
    "/admin/warehouse": orders.filter((o) => o.stage === "china_warehouse").length,
    "/admin/support": tickets.filter((t) => t.status === "open").length,
    "/admin/payouts": payoutRows().filter((p) => p.status === "awaiting_approval").length,
  };
  const account = staff && (
    <form action={signOut} className="border-t border-white/10 px-3 pt-3">
      <p className="truncate text-xs text-white/60" title={staff.email}>{staff.email}</p>
      <p className="text-[11px] uppercase tracking-wide text-white/40">{staff.role.replace(/_/g, " ")}</p>
      <button type="submit" className="mt-2 flex items-center gap-2 text-sm text-white/70 hover:text-white">
        <LogOut className="size-4" aria-hidden /> Sign out
      </button>
    </form>
  );
  return <AdminShell counts={counts} account={account}>{children}</AdminShell>;
}
