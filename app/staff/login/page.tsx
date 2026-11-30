import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false, follow: false } };

const notices: Record<string, string> = {
  "not-staff": "This account isn't on the Alaba staff list. Ask an admin to give you a staff role.",
  config: "Sign-in isn't configured: add the Supabase URL and publishable key in Netlify.",
};

export default async function StaffLoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/admin";
  const notice = typeof sp.error === "string" ? notices[sp.error] : undefined;
  return (
    <main className="grid min-h-dvh place-items-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-navy-900">Alaba staff</h1>
        <p className="mt-1 mb-6 text-sm text-gray-600">Sign in to the admin area.</p>
        <LoginForm next={next} notice={notice} />
      </div>
    </main>
  );
}
