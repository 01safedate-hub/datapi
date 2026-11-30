import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Staff-only areas. Every /admin request (pages and server actions) needs a
 * Supabase session whose profile has a staff role; otherwise it is sent to
 * /staff/login. Fails closed if Supabase isn't configured.
 */
export async function proxy(req: NextRequest) {
  const login = new URL("/staff/login", req.url);
  login.searchParams.set("next", req.nextUrl.pathname);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    login.searchParams.set("error", "config");
    return NextResponse.redirect(login);
  }

  let res = NextResponse.next({ request: req });
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) req.cookies.set(name, value);
        res = NextResponse.next({ request: req });
        for (const { name, value, options } of list) res.cookies.set(name, value, options);
      },
    },
  });

  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.redirect(login);

  const { data } = await sb.from("profiles").select("staff_role").eq("id", user.id).maybeSingle();
  if (!data?.staff_role) {
    login.searchParams.set("error", "not-staff");
    return NextResponse.redirect(login);
  }
  return res;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
