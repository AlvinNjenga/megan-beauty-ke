import stock from "./stock.json";

const departments = [
  ["Makeup", "Lip colours, foundation and eye makeup", "067"],
  ["Skincare", "Cleansers, serums and moisturisers", "034"],
  ["Fragrance", "Perfumes, body mists and travel sprays", "123"],
  ["Body Care", "Soaps, scrubs, lotions and oils", "000"],
  ["Beauty Tools", "Sponges and powder puffs", "060"],
  ["Hair Care", "Hair bonding essentials", "074"],
  ["Wellness", "Gummies and supplements", "002"],
];

export const categorySlug = (name: string) => name.toLowerCase().replaceAll(" ", "-");
const featured = ["071", "055", "039", "009", "033", "035", "060", "022"];

// Only customer-facing fields from megyn-stock.csv are included in stock.json.
// Prices are provisional KES amounts. Inventory and costs stay off the client.
export const products = Array.from(new Set(stock.map(row => row.handle)), slug => {
  const choices = stock.filter(row => row.handle === slug);
  const first = choices[0];
  const id = first.sku.split("-")[1];
  const gallery = [...new Set(choices.flatMap(row => [...row.gallery, row.image]))];
  return {
    slug, id, choices, name: first.name, category: first.category, type: first.type,
    price: Math.min(...choices.map(row => row.price)),
    image: first.gallery[0], alt: first.alt,
    gallery,
    variants: choices.map(row => row.label),
    isNew: first.newArrival === true, favourite: featured.includes(id),
  };
});
export type Product = typeof products[number];
export const choiceFor = (product: Product, label: string) =>
  product.choices.find(row => row.label === label)!;
export const cover = (id: string) => products.find(p => p.id === id)!.image;

export const collections = [
  ...departments.map(([name, description, id]) => ({
    slug: categorySlug(name), name, description, image: cover(id),
  })),
  { slug: "all", name: "Shop all", description: "Explore all seven departments", image: cover("076") },
  { slug: "new-in", name: "New in", description: "Discover our latest fragrances", image: cover("118") },
  { slug: "featured", name: "Featured", description: "Our picks for your daily routine", image: cover("055") },
];
export function collectionProducts(slug: string) {
  return products.filter(p => slug === "all" || categorySlug(p.category) === slug ||
    (slug === "new-in" && p.isNew) || (slug === "featured" && p.favourite))
    .sort((a, b) => slug === "fragrance" ? Number(b.isNew) - Number(a.isNew) : 0);
}
export const money = (value: number) => `KES ${value.toLocaleString("en-KE")}`;
export function img(path: string) {
  return import.meta.env.BASE_URL + (path.startsWith("/") ? path.slice(1) : `images/${path}.jpg`);
}
