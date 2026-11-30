import type { Category } from "../types";

export const categories: Category[] = [
  { slug: "phones", name: "Phones & Accessories", icon: "smartphone", description: "Smartphones, chargers, power banks, cases and earbuds." },
  { slug: "computers", name: "Computers", icon: "laptop", description: "Laptops, keyboards, mice, monitors and storage." },
  { slug: "electronics", name: "Electronics & Gadgets", icon: "headphones", description: "Audio, smart home, cameras and everyday gadgets." },
  { slug: "fashion", name: "Fashion", icon: "shirt", description: "Clothing, shoes, bags and accessories." },
  { slug: "home", name: "Home & Kitchen", icon: "cooking-pot", description: "Appliances, cookware, lighting and storage." },
  { slug: "beauty", name: "Beauty & Care", icon: "sparkles", description: "Grooming tools, skincare devices and fragrance." },
  // Fashion › Men › …  (keep in step with the `categories` table in Supabase)
  { slug: "men", parent: "fashion", name: "Men", icon: "shirt", description: "Men's clothing, shoes and accessories." },
  { slug: "men-tshirts", parent: "men", name: "T-Shirts & Polos", icon: "shirt", description: "Men's T-shirts, polos and vests." },
  { slug: "men-shirts", parent: "men", name: "Shirts", icon: "shirt", description: "Men's casual and formal shirts." },
  { slug: "men-trousers", parent: "men", name: "Trousers & Jeans", icon: "shirt", description: "Men's jeans, chinos, joggers and cargo trousers." },
  { slug: "men-shorts", parent: "men", name: "Shorts", icon: "shirt", description: "Men's casual, cargo and sports shorts." },
  { slug: "men-hoodies", parent: "men", name: "Hoodies & Sweatshirts", icon: "shirt", description: "Men's hoodies, sweatshirts and pullovers." },
  { slug: "men-jackets", parent: "men", name: "Jackets & Coats", icon: "shirt", description: "Men's jackets, bombers and coats." },
  { slug: "men-tracksuits", parent: "men", name: "Tracksuits & Sets", icon: "shirt", description: "Men's tracksuits, co-ord and two-piece sets." },
  { slug: "men-suits", parent: "men", name: "Suits & Blazers", icon: "shirt", description: "Men's suits, blazers and waistcoats." },
  { slug: "men-traditional", parent: "men", name: "Kaftans & Native Wear", icon: "shirt", description: "Men's kaftans, agbada-style and senator wear." },
  { slug: "men-underwear", parent: "men", name: "Underwear & Socks", icon: "shirt", description: "Men's boxers, briefs, vests and socks." },
  { slug: "men-knitwear", parent: "men", name: "Sweaters & Cardigans", icon: "shirt", description: "Men's knit sweaters, cardigans and pullovers." },
  { slug: "men-shoes", parent: "men", name: "Shoes & Boots", icon: "shirt", description: "Men's shoes, boots and safety footwear." },
  // Fashion › Watches & Jewellery › …
  { slug: "watches-jewellery", parent: "fashion", name: "Watches & Jewellery", icon: "shirt", description: "Watches, rings, chains, bracelets and cufflinks." },
  { slug: "watches", parent: "watches-jewellery", name: "Watches", icon: "shirt", description: "Quartz, chronograph and fashion watches, plus straps and cases." },
  { slug: "jewellery", parent: "watches-jewellery", name: "Jewellery", icon: "shirt", description: "Rings, chains, bracelets, bangles and cufflinks." },
  // Beauty › Fragrance › …
  { slug: "fragrance", parent: "beauty", name: "Fragrance", icon: "sparkles", description: "Perfumes, oud and body sprays." },
  { slug: "perfume-men", parent: "fragrance", name: "Men's Perfume", icon: "sparkles", description: "Long-lasting perfumes and colognes for men." },
  { slug: "perfume-women", parent: "fragrance", name: "Women's Perfume", icon: "sparkles", description: "Long-lasting perfumes for women." },
  { slug: "perfume-unisex", parent: "fragrance", name: "Unisex & Oud", icon: "sparkles", description: "Unisex perfumes, oud and Arabian fragrances." },
  // Electronics › …
  { slug: "smartwatches", parent: "electronics", name: "Smart Watches", icon: "headphones", description: "Smart watches and fitness trackers with calls, health tracking and sports modes." },
];

/** Walks up the tree: the category itself, then its parent, and so on. */
export function categoryLineage(slug: string): string[] {
  const out: string[] = [];
  for (let c = categories.find((x) => x.slug === slug); c && out.length < 6; c = c.parent ? categories.find((x) => x.slug === c!.parent) : undefined) out.push(c.slug);
  return out.length ? out : [slug];
}
