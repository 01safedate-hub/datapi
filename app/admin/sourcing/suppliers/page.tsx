import { ExternalLink, ImageOff } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { Badge, Callout, Card, EmptyState } from "@/components/ui/misc";
import { getAllCategories } from "@/lib/catalog";
import { pricingSettings } from "@/lib/data/settings";
import { freightKobo } from "@/lib/pricing";
import { getSourcingRows } from "@/lib/sourcing";
import { formatNaira, formatRmb } from "@/lib/utils";

export const metadata = { title: "Supplier links" };
export const dynamic = "force-dynamic";

export default async function SupplierLinksPage() {
  const { rows, error } = await getSourcingRows();
  const paths = new Map(getAllCategories().map((c) => [c.slug, c.path]));
  return (
    <>
      <PageHeader
        title="Supplier links"
        description={`Every imported product with the supplier page to buy it from. Costs at ₦${pricingSettings.fxRate}/¥; prices include air freight and ₦${pricingSettings.importLocalDeliveryKobo / 100} local delivery.`}
      />
      {error && <Callout tone="warn" title="Couldn't load imports" className="mb-6">{error}</Callout>}
      {!error && !rows.length ? (
        <EmptyState icon={ExternalLink} title="No imported products yet" description="Products you import from China appear here with their supplier link." />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {rows.map((r) => {
            const cost = r.costFen != null ? r.costFen * pricingSettings.fxRate : null;
            const freight = freightKobo({ estWeightKg: r.weightG / 1000, dimsCm: [0, 0, 0] });
            const profit = r.priceKobo != null && cost != null ? r.priceKobo - cost - freight - pricingSettings.importLocalDeliveryKobo : null;
            return (
              <li key={r.id}>
                <Card className="flex gap-3 p-4">
                  {r.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
                    <img src={r.image} alt="" loading="lazy" className="size-20 shrink-0 rounded-lg bg-gray-100 object-cover" />
                  ) : (
                    <div className="grid size-20 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-400"><ImageOff className="size-6" /></div>
                  )}
                  <div className="grid min-w-0 flex-1 gap-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <a href={`/p/${r.slug}`} className="line-clamp-2 font-medium hover:underline">{r.name}</a>
                      <Badge tone={r.status === "active" ? "good" : "neutral"}>{r.status === "active" ? "Live" : r.status}</Badge>
                    </div>
                    <p className="text-xs text-gray-500">{paths.get(r.category) ?? r.category} · {r.variants} variant{r.variants === 1 ? "" : "s"}</p>
                    <dl className="grid grid-cols-3 gap-2 text-xs">
                      <div><dt className="text-gray-500">Supplier cost</dt><dd className="font-medium tabular-nums">{r.costFen != null ? formatRmb(r.costFen) : "—"}</dd></div>
                      <div><dt className="text-gray-500">We sell at</dt><dd className="font-medium tabular-nums">{r.priceKobo != null ? formatNaira(r.priceKobo) : "—"}</dd></div>
                      <div><dt className="text-gray-500">Profit / unit</dt><dd className="font-medium tabular-nums text-green-700">{profit != null ? formatNaira(profit) : "—"}</dd></div>
                    </dl>
                    <p className="truncate text-xs text-gray-600">
                      {r.supplier ?? "Supplier"}
                      {r.moq ? ` · supplier MOQ ${r.moq}` : ""}
                    </p>
                    {r.url ? (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#ff6a00] px-3 py-2 text-sm font-semibold text-white hover:bg-[#e85f00]"
                      >
                        Buy on {r.origin === "1688" ? "1688" : "Alibaba"} <ExternalLink className="size-4" aria-hidden />
                      </a>
                    ) : (
                      <p className="text-xs text-amber-700">No supplier link saved. Re-import this product to add one.</p>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
