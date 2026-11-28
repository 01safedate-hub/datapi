import "server-only";

/**
 * Imported products with their supplier details, for staff buying stock.
 * Reads Supabase with the secret key (server only): supplier links, names
 * and costs are not visible to the public key.
 */
export type SourcingRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  status: "active" | "draft" | "archived";
  origin: string;
  url: string | null;
  supplier: string | null;
  moq: number | null;
  weightG: number;
  image: string | null;
  /** Cheapest variant, in fen and kobo. */
  costFen: number | null;
  priceKobo: number | null;
  variants: number;
};

type Row = {
  id: string; slug: string; name: string; category: string; status: SourcingRow["status"]; origin: string;
  source_url: string | null; supplier_name: string | null; supplier_moq: number | null; est_weight_g: number;
  supplier_price_fen: number | null; price_kobo: number | null;
  product_media: { path: string; sort: number }[];
  product_variants: { supplier_price_fen: number | null; price_kobo: number | null; active: boolean }[];
};

export async function getSourcingRows(): Promise<{ rows: SourcingRow[]; error: string | null }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return { rows: [], error: "Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in Netlify." };
  const select = "id,slug,name,category,status,origin,source_url,supplier_name,supplier_moq,est_weight_g,supplier_price_fen,price_kobo,product_media(path,sort),product_variants(supplier_price_fen,price_kobo,active)";
  try {
    const res = await fetch(`${url}/rest/v1/products?select=${encodeURIComponent(select)}&source=eq.imported&order=created_at.desc`, {
      headers: key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return { rows: [], error: `Supabase answered ${res.status}. Check SUPABASE_SECRET_KEY.` };
    const data = (await res.json()) as Row[];
    return {
      error: null,
      rows: data.map((r) => {
        const vs = r.product_variants.filter((v) => v.active && v.price_kobo != null);
        const cheapest = vs.sort((a, b) => a.price_kobo! - b.price_kobo!)[0];
        return {
          id: r.id, slug: r.slug, name: r.name, category: r.category, status: r.status, origin: r.origin,
          url: r.source_url, supplier: r.supplier_name, moq: r.supplier_moq, weightG: r.est_weight_g,
          image: [...r.product_media].sort((a, b) => a.sort - b.sort)[0]?.path ?? null,
          costFen: cheapest?.supplier_price_fen ?? r.supplier_price_fen, priceKobo: cheapest?.price_kobo ?? r.price_kobo,
          variants: r.product_variants.length,
        };
      }),
    };
  } catch (e) {
    return { rows: [], error: (e as Error).message };
  }
}
