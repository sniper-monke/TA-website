import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import {
  acousticMaterials,
  additionalShopCategories,
  getShopCategory,
  primaryShopCategories,
  shopCategories,
  shopIntroduction,
} from "@/data/catalogue-navigation";
import { acousticMaterialHandles, absorberOffers } from "@/data/absorber-offers";
import { homePhoto } from "@/components/experience/home-content";
import { imageFallback } from "@/lib/image-fallback";
import { useCatalogue, type CatalogueProduct } from "@/hooks/use-catalogue";
import { formatPrice, errorMessage } from "@/reference/lib/api";
import ProductCard from "@/reference/components/ProductCard";
import { ReferenceSlider } from "@/reference/components/ReferenceSlider";
import { ErrorNotice } from "@/reference/components/Forms";

const pageSize = 8;
const sorts = [
  ["featured", "Featured"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
  ["name", "Name A–Z"],
] as const;

const homepageRanges = {
  "acoustic-art": {
    label: "Acoustic art",
    matches: (product: CatalogueProduct) => /acoustic-art|^printed-/.test(product.slug),
  },
  "studio-accessories": {
    label: "Studio accessories",
    matches: (product: CatalogueProduct) =>
      /guitar-(picks?|stands?|racks?|hooks?|hangers?|straps?)|headphone-(stand|hanger)|mounting-bracket|suspension-kit/.test(
        product.slug,
      ),
  },
};

function inFamily(product: CatalogueProduct, family: string): boolean {
  if (family === acousticMaterials.family) {
    return (
      acousticMaterialHandles.has(product.slug) ||
      ("families" in product && product.families.includes(family))
    );
  }
  return (
    product.family === family ||
    ("families" in product && product.families.includes(family)) ||
    (family === "accessories-and-materials" && inFamily(product, acousticMaterials.family))
  );
}

export type ShopSearch = { family?: string; view?: "all"; range?: keyof typeof homepageRanges };

export default function Products({ family, range, view }: ShopSearch) {
  const navigate = useNavigate();
  const { data, isPending, isError, error, refetch } = useCatalogue();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [price, setPrice] = useState<number[] | null>(null);
  const [limit, setLimit] = useState(pageSize);
  const filterButton = useRef<HTMLButtonElement>(null);
  const activeRange = range ? homepageRanges[range] : undefined;
  const products = data?.products;
  const firstProduct = products?.[0];
  const currency = firstProduct && "currency" in firstProduct ? firstProduct.currency : undefined;
  const families = data?.families ?? [];
  const extraCategories = [
    ...additionalShopCategories,
    acousticMaterials,
    ...families
      .filter(
        ({ slug }) =>
          slug !== acousticMaterials.family &&
          !shopCategories.some((category) => category.family === slug),
      )
      .map(({ slug, name }) => ({ family: slug, label: name })),
  ];
  const categoryLabel =
    extraCategories.find((category) => category.family === family)?.label ??
    getShopCategory(family)?.label ??
    families.find(({ slug }) => slug === family)?.name;
  const selectedTitle = activeRange?.label ?? categoryLabel ?? "All products";
  const category = getShopCategory(family);
  const section = family === acousticMaterials.family ? acousticMaterials : category;
  const hero = section ?? shopIntroduction;
  const isOverview = !activeRange && (!family || family === "all");
  const heroImage =
    "hero" in hero
      ? hero.hero
      : category
        ? homePhoto(category.image)
        : homePhoto("range/studio-accessories");
  const heroAlt = "alt" in hero ? hero.alt : "";
  const hasMaterialCollection = products?.some((product) =>
    inFamily(product, acousticMaterials.family),
  );

  const bounds = useMemo(() => {
    const prices = (products ?? []).map((product) => product.price);
    const low = prices.length ? Math.floor(Math.min(...prices) / 500) * 500 : 0;
    const high = prices.length ? Math.ceil(Math.max(...prices) / 500) * 500 : 500;
    return [low, Math.max(low + 500, high)] as const;
  }, [products]);

  const min = price?.[0] ?? bounds[0];
  const max = price?.[1] ?? bounds[1];
  const priceChanged = min !== bounds[0] || max !== bounds[1];
  const search = query.trim().toLowerCase();
  const refinements = Number(Boolean(search)) + Number(priceChanged);
  const grouped = !family && !range && !view && !refinements && sort === "featured";
  const visible = useMemo(() => {
    const matching = (products ?? []).filter(
      (product) =>
        (!family || family === "all" || inFamily(product, family)) &&
        (!activeRange || activeRange.matches(product)) &&
        product.name.toLowerCase().includes(search) &&
        product.price >= min &&
        product.price <= max,
    );
    const showCombined =
      !priceChanged &&
      sort === "featured" &&
      matching.some(({ slug }) => slug === absorberOffers[3]);
    return matching
      .filter(({ slug }) => !showCombined || slug !== absorberOffers[5])
      .sort((a, b) => {
        if (sort === "price-asc") return a.price - b.price;
        if (sort === "price-desc") return b.price - a.price;
        const alphabetical = a.name.localeCompare(b.name);
        return sort === "name"
          ? alphabetical
          : Number(b.featured) - Number(a.featured) || alphabetical;
      });
  }, [products, family, activeRange, search, min, max, sort, priceChanged]);

  useEffect(() => setLimit(pageSize), [family, range, view, search, sort, min, max]);

  const clearFilters = () => {
    setQuery("");
    setPrice(null);
  };
  const closeFilters = () => {
    setFiltersOpen(false);
    filterButton.current?.focus();
  };

  const renderCards = (items: CatalogueProduct[], priority = false) =>
    items.map((product, index) => (
      <ProductCard
        key={product.slug}
        product={product}
        familyName={
          grouped || family || activeRange
            ? ""
            : (families.find(({ slug }) => slug === product.family)?.name ?? product.family)
        }
        priority={priority && index < 4}
      />
    ));

  return (
    <section className="ta-shop-all" aria-labelledby="shop-title" data-testid="catalogue">
      <div className="ta-shop-all-shell ta-shop-all-catalogue">
        <div className="ta-shop-all-intro">
          <div>
            {!isOverview && (
              <Link className="ta-shop-back" to="/products" search={{}}>
                All Products
              </Link>
            )}
            <h1 id="shop-title">{isOverview ? shopIntroduction.label : selectedTitle}</h1>
            {(isOverview || section) && <p>{hero.description}</p>}
            {family === "accessories-and-materials" && hasMaterialCollection && (
              <Link
                className="ta-shop-back"
                to="/collections/$family"
                params={{ family: acousticMaterials.family }}
              >
                Explore Acoustic Materials <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
          <img
            src={heroImage}
            alt={heroAlt}
            onError={imageFallback}
            fetchPriority="high"
            srcSet={
              heroImage === "/images/home/installed-panels.webp"
                ? "/images/home/installed-panels-560.webp 560w, /images/home/installed-panels.webp 1000w"
                : undefined
            }
            sizes="(max-width: 680px) calc(100vw - 4rem), (max-width: 1400px) 50vw, 680px"
          />
        </div>

        {(family === "absorption" || family === "accessories-and-materials") && (
          <Link
            className="ta-shop-back"
            to="/products"
            search={{ range: family === "absorption" ? "acoustic-art" : "studio-accessories" }}
          >
            {family === "absorption" ? "Explore Acoustic Art" : "Explore Studio Accessories"}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}

        {isOverview && !view && (
          <nav className="ta-shop-category-overview" aria-label="Explore product categories">
            {shopCategories.map((item) => (
              <Link key={item.family} to="/collections/$family" params={{ family: item.family }}>
                {item.label} <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        )}

        <div className="ta-shop-all-toolbar">
          <nav className="ta-shop-all-categories" aria-label="Product categories">
            <Link
              to="/products"
              search={{}}
              aria-current={!family && !range && !view ? "page" : undefined}
            >
              Overview
            </Link>
            {primaryShopCategories.map((category) => (
              <Link
                key={category.family}
                to="/collections/$family"
                params={{ family: category.family }}
                aria-current={family === category.family ? "page" : undefined}
              >
                {category.label}
              </Link>
            ))}
            <details
              className="ta-shop-all-more-categories"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget))
                  event.currentTarget.open = false;
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary>
                {extraCategories.find((category) => category.family === family)?.label ??
                  "More categories"}
                <ChevronDown size={14} aria-hidden="true" />
              </summary>
              <div
                onClick={(event) => {
                  if ((event.target as Element).closest("a"))
                    event.currentTarget.closest("details")?.removeAttribute("open");
                }}
              >
                {extraCategories.map((category) => (
                  <Link
                    key={category.family}
                    to="/collections/$family"
                    params={{ family: category.family }}
                  >
                    {category.label}
                  </Link>
                ))}
                <Link to="/products" search={{ view: "all" }}>
                  Full catalogue
                </Link>
              </div>
            </details>
          </nav>

          <label className="ta-shop-all-category-select">
            <span className="sr-only">Product category</span>
            <select
              value={range ? "range" : (family ?? (view === "all" ? "catalogue" : ""))}
              onChange={(event) => {
                const choice = event.target.value;
                if (choice === "range") return;
                if (choice && choice !== "catalogue") {
                  void navigate({ to: "/collections/$family", params: { family: choice } });
                } else {
                  void navigate({ to: "/products", search: choice ? { view: "all" } : {} });
                }
              }}
            >
              <option value="">Shop by category</option>
              {activeRange && <option value="range">{activeRange.label}</option>}
              {[...primaryShopCategories, ...extraCategories].map((category) => (
                <option key={category.family} value={category.family}>
                  {category.label}
                </option>
              ))}
              <option value="catalogue">Full catalogue</option>
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </label>

          <div className="ta-shop-all-controls">
            <label className="ta-shop-all-search">
              <span className="sr-only">Search products</span>
              <Search size={17} aria-hidden="true" />
              <input
                data-testid="search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products"
              />
            </label>

            <button
              type="button"
              className="ta-shop-all-filter-button"
              data-refined={refinements > 0}
              ref={filterButton}
              aria-expanded={filtersOpen}
              aria-controls="catalogue-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              Filters{refinements > 0 && ` (${refinements})`}
            </button>
            <label className="ta-shop-all-sort">
              <span className="sr-only">Sort products</span>
              <select
                data-testid="sort-select"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                {sorts.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
          </div>
        </div>

        <div
          className="ta-shop-all-filters"
          id="catalogue-filters"
          hidden={!filtersOpen}
          onKeyDown={(event) => {
            if (event.key === "Escape") closeFilters();
          }}
        >
          <details className="ta-shop-all-price">
            <summary>
              Price range <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <ReferenceSlider
              data-testid="price-slider"
              min={bounds[0]}
              max={bounds[1]}
              step={500}
              value={[min, max]}
              onValueChange={setPrice}
            />
            <p data-testid="price-range-label">
              {formatPrice(min, currency)} – {formatPrice(max, currency)}
            </p>
          </details>
          <div className="ta-shop-all-filter-actions">
            <button type="button" onClick={clearFilters} disabled={!refinements}>
              Clear filters
            </button>
            <button type="button" onClick={closeFilters}>
              Done <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="ta-shop-results" aria-busy={isPending}>
          {isPending && (
            <p className="ta-shop-all-summary" role="status">
              Loading products…
            </p>
          )}
          {products?.[0] && "source" in products[0] && products[0].source === "csv" && (
            <p className="ta-shop-catalogue-note">
              Showing the Shopify catalogue export. Live availability and checkout require a
              connected store.
            </p>
          )}
          {isError && (
            <div className="ta-shop-all-message">
              <ErrorNotice id="catalogue-error">{errorMessage(error)}</ErrorNotice>
              <button type="button" data-testid="catalogue-retry" onClick={() => void refetch()}>
                Try again
              </button>
            </div>
          )}
          {!isPending && !isError && visible.length === 0 && (
            <div className="ta-shop-all-message" data-testid="empty-state">
              <p>No products match your selection.</p>
              {refinements > 0 && (
                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
              <Link to="/products" search={{}}>
                Shop by category
              </Link>
            </div>
          )}
          {!isPending &&
            !isError &&
            visible.length > 0 &&
            (grouped ? (
              <>
                <div className="ta-shop-all-previews" data-testid="product-grid">
                  {primaryShopCategories.slice(0, 3).map((category, index) => {
                    const items = visible.filter((product) => inFamily(product, category.family));
                    if (!items.length) return null;
                    return (
                      <section key={category.family} aria-labelledby={`shop-${category.family}`}>
                        <div className="ta-shop-all-summary">
                          <h2 id={`shop-${category.family}`}>{category.label}</h2>
                          <Link
                            to="/collections/$family"
                            params={{ family: category.family }}
                            aria-label={`Shop ${category.label}`}
                          >
                            View category <ArrowUpRight size={15} aria-hidden="true" />
                          </Link>
                        </div>
                        <div className="ta-shop-all-grid ta-shop-all-preview-grid">
                          {renderCards(items.slice(0, 3), index === 0)}
                        </div>
                      </section>
                    );
                  })}
                </div>
                <div className="ta-shop-all-more">
                  <Link to="/products" search={{ view: "all" }}>
                    Browse the full catalogue
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="ta-shop-all-summary">
                  <h2>{selectedTitle}</h2>
                  <p data-testid="results-count" role="status">
                    {visible.length} {visible.length === 1 ? "product" : "products"}
                  </p>
                </div>
                <div className="ta-shop-all-grid" data-testid="product-grid">
                  {renderCards(visible.slice(0, limit), true)}
                </div>
                {visible.length > limit && (
                  <div className="ta-shop-all-more">
                    <button type="button" onClick={() => setLimit(limit + pageSize)}>
                      Show more products
                    </button>
                    <p>
                      Showing {limit} of {visible.length}
                    </p>
                  </div>
                )}
              </>
            ))}
        </div>
        <div className="ta-shop-all-advice">
          <h2>Need help choosing?</h2>
          <Link to="/contact">
            Get expert advice <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
