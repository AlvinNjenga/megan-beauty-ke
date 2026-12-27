import { Link } from "react-router-dom";
import { useState } from "react";
import {
  ArrowUpRight,
  SlidersHorizontal,
  Plus,
  Minus,
  Heart,
  Sparkles,
  ChevronRight,
  X,
} from "lucide-react";
import {
  products, choiceFor, categorySlug,
  collections,
  collectionProducts,
  img,
  money,
  type Product,
} from "../data/catalogue";
import { ProductCard, ProductRail, useStore } from "./store";
import { CollectionArt } from "./collection-art";

export function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>
            Beauty.
            <br />
            Sparkle.
            <br />
            All you.
          </h1>
          <p>
            For the getting-ready moments.
            <br />
            And everything that comes after.
          </p>
          <div className="hero-buttons">
            <Link className="button" to="/collections/makeup">
              Shop makeup <ArrowUpRight size={20} />
            </Link>
            <Link className="button outline" to="/collections/fragrance">
              Shop fragrance <ArrowUpRight size={20} />
            </Link>
          </div>
          <span className="hero-footnote">
            From first cleanse to final spritz.
          </span>
        </div>
        <div className="hero-visual">
          <img
            className="hero-portrait"
            src={img("beauty")}
            alt="Editorial portrait inspiration for the Megyn Beauty campaign"
            fetchPriority="high"
          />
          <Link className="hero-inset" to="/collections/fragrance">
            <img
              src={img(collections[2].image)}
              alt="Fragrance selection"
            />
            <span>
              Find your scent <ArrowUpRight size={18} />
            </span>
          </Link>
        </div>
      </section>
      <div className="discovery-strip">
        <Link to="/collections/makeup">Makeup for your mood</Link>
        <Sparkles size={20} />
        <Link to="/collections/fragrance">Everyday fragrances</Link>
        <Sparkles size={20} />
        <span>Little things. Big feelings.</span>
      </div>
      <section className="section categories">
        <div className="section-heading">
          <h2>What’s your mood?</h2>
          <Link className="text-link" to="/collections/new-in">
            Explore new in <ArrowUpRight size={20} />
          </Link>
        </div>
        <div className="category-grid">
          {collections.slice(0, 8).map((c) => (
            <Link
              className="category-tile"
              key={c.slug}
              to={`/collections/${c.slug}`}
            >
              <div>
                <img
                  src={img(c.image)}
                  alt={`${c.name} products`}
                  loading="lazy"
                />
              </div>
              <h3>
                {c.name}
                <ArrowUpRight size={24} />
              </h3>
              <p>{c.description}</p>
            </Link>
          ))}
        </div>
      </section>
      <ProductRail
        title="New in. On your radar."
        description="Fresh finds for your beauty shelf."
        items={products.filter((p) => p.isNew)}
        href="/collections/new-in"
      />
      <section className="pairing-edit" id="the-edit">
        <div className="pairing-copy">
          <h2>
            Make a pair.
            <br />
            Make it yours.
          </h2>
          <p>
            A pop of lip colour. A favourite body mist. Pick your options
            and put your own finishing touches together.
          </p>
          <Link className="text-link" to="/collections/featured">
            Explore the featured <ArrowUpRight size={20} />
          </Link>
          <p className="sample-caption">
            Karite gloss and Dear Body mist.
          </p>
        </div>
        <div className="pairing-products">
          <ProductCard product={products.find(p => p.id === "071")!} />
          <ProductCard product={products.find(p => p.id === "055")!} />
        </div>
      </section>
      <ProductRail
        title="Featured picks"
        description="An edit of everyday extras worth a second look."
        items={products
          .filter((p) => p.favourite)
          .slice()
          .reverse()}
        href="/collections/featured"
      />
      <section className="story-note section" id="our-story">
        <h2>
          A beauty shelf.
          <br />A signature scent.
          <br />
          One little world.
        </h2>
        <div>
          <p>
            Welcome to Megyn Beauty. We bring makeup and fragrance into the same
            edit, so finding products to pair feels easy.
          </p>
          <p>
            Explore a colour, try a pairing, or save a favourite for later in
            your visit. Your look is yours to put together.
          </p>
          <Link className="text-link" to="/our-world">
            Meet the girl behind the brand <ArrowUpRight size={20} />
          </Link>
        </div>
      </section>
    </>
  );
}

export function Collection({ slug }: { slug: string }) {
  const collection = collections.find((c) => c.slug === slug)!;
  const [sort, setSort] = useState("featured");
  const [type, setType] = useState("All");
  const [price, setPrice] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const source = collectionProducts(slug);
  const types = Array.from(new Set(source.map((p) => p.type)));
  const items = source
    .filter(
      (p) =>
        (type === "All" || p.type === type) &&
        (price === "all" || p.price <= 500),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "name"
            ? a.name.localeCompare(b.name)
            : 0,
    );
  return (
    <div className="collection-page">
      <div className="breadcrumbs">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <span>{collection.name}</span>
      </div>
      <section className="collection-intro" data-collection={slug}>
        <div>
          <h1>{collection.name}</h1>
          <p>{collection.description}</p>
        </div>
        <CollectionArt slug={slug} />
      </section>
      <nav className="collection-tabs" aria-label="Browse collections">
        {collections
          .map((c) => (
            <Link
              aria-current={slug === c.slug ? "page" : undefined}
              key={c.slug}
              to={`/collections/${c.slug}`}
            >
              {c.name}
            </Link>
          ))}
      </nav>
      <section className="section collection-products">
        <div className="collection-toolbar">
          <button
            className="filter-toggle"
            aria-expanded={filterOpen}
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <SlidersHorizontal size={20} /> Filters
            {(type !== "All" || price !== "all") && (
              <span className="filter-count">
                {Number(type !== "All") + Number(price !== "all")}
              </span>
            )}
          </button>
          <span role="status">{items.length} products</span>
          <label>
            Sort by{" "}
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>
        {filterOpen && (
          <div className="filters">
            <label>
              Product type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option>All</option>
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Price
              <select value={price} onChange={(e) => setPrice(e.target.value)}>
                <option value="all">All prices</option>
                <option value="under500">KES 500 and under</option>
              </select>
            </label>
            <button
              className="text-link"
              onClick={() => {
                setType("All");
                setPrice("all");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        {(type !== "All" || price !== "all") && (
          <div className="applied-filters" aria-label="Applied filters">
            {type !== "All" && (
              <button
                onClick={() => setType("All")}
                aria-label={`Remove ${type} filter`}
              >
                {type}
                <X size={16} />
              </button>
            )}
            {price !== "all" && (
              <button
                onClick={() => setPrice("all")}
                aria-label="Remove KES 500 and under filter"
              >
                KES 500 and under
                <X size={16} />
              </button>
            )}
            <button
              className="clear-filters"
              onClick={() => {
                setType("All");
                setPrice("all");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
        {items.length === 0 && (
          <div className="empty">
            <h2>
              {source.length
                ? "No pieces in this edit just yet."
                : "Something lovely is coming."}
            </h2>
            <p>
              {source.length
                ? "Try clearing your filters to see the full collection."
                : "Explore our other collections."}
            </p>
            {source.length ? (
              <button
                className="button"
                onClick={() => {
                  setType("All");
                  setPrice("all");
                }}
              >
                Clear filters
              </button>
            ) : (
              <Link className="button" to="/collections/new-in">
                Explore new in
              </Link>
            )}
          </div>
        )}
        <p className="sample-caption">
          Prices are provisional and shown in Kenyan shillings.
        </p>
      </section>
    </div>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const [variant, setVariant] = useState(product.variants[0]);
  const choice = choiceFor(product, variant);
  const [quantity, setQuantity] = useState(1);
  const [active, setActive] = useState(choice.image);
  const { add, saved, toggleSaved } = useStore();
  return (
    <>
      <div className="breadcrumbs">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <Link to={`/collections/${categorySlug(product.category)}`}>
          {product.category}
        </Link>
        <ChevronRight size={12} />
        <span>{product.name}</span>
      </div>
      <section className="product-detail">
        <div className="product-gallery">
          <div className="gallery-main">
            <img
              src={img(active)}
              alt={product.choices.find(row => row.image === active)?.alt ?? product.name}
            />
          </div>
          {product.gallery.length > 1 && <div className="gallery-thumbs">
            {product.gallery.map((im, i) => (
              <button
                key={im}
                aria-label={`View product image ${i + 1}`}
                aria-pressed={active === im}
                onClick={() => setActive(im)}
              >
                <img src={img(im)} alt="" />
              </button>
            ))}
          </div>}
        </div>
        <div className="product-info">
          <h1>{product.name}</h1>
          <p className="detail-price">{money(choice.price)}</p>
          <p className="product-description">
            {choice.description}
          </p>
          <p className="demo-note">
            Provisional price in KES. {variant.startsWith("Tray position") && "Shade codes pending. "}
            {product.gallery.length === 1 && product.variants.length > 1 && "The photo shows one example. Your selected variant may look different."}
          </p>
          <fieldset className="variants">
            <legend>
              {choice.option || "Format"}: <b>{variant}</b>
            </legend>
            {product.variants.map((v) => (
              <button
                key={v}
                onClick={() => { setVariant(v); setActive(choiceFor(product, v).image); }}
                className={variant === v ? "selected" : ""}
                aria-pressed={variant === v}
              >
                {v}
              </button>
            ))}
          </fieldset>
          <div className="buy-row">
            <div className="quantity">
              <button
                aria-label="Decrease quantity"
                disabled={quantity === 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus size={16} />
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              className="button"
              onClick={() => add(product, variant, quantity)}
            >
              Add to demo bag <span>{money(choice.price * quantity)}</span>
            </button>
            <button
              className={`icon-button detail-save ${saved.includes(product.slug) ? "is-saved" : ""}`}
              aria-label="Save product"
              aria-pressed={saved.includes(product.slug)}
              onClick={() => toggleSaved(product.slug)}
            >
              <Heart size={22} />
            </button>
          </div>
          <p className="purchase-note">
            A frontend preview. No order or payment will be taken.
          </p>
          <div className="product-accordions">
            <details open>
              <summary>A closer look</summary>
              <p>
                {product.category} · {product.type} · {choice.sku}
              </p>
            </details>
            <details>
              <summary>Delivery & returns</summary>
              <p>
                Confirmed delivery charges, service areas and returns terms will
                be added before launch.
              </p>
            </details>
          </div>
        </div>
      </section>
      <ProductRail
        title="A lovely little pairing"
        description="Explore more across the store."
        items={products
          .filter((p) => p.category !== product.category)
          .slice(0, 4)}
        href="/collections/all"
      />
    </>
  );
}
