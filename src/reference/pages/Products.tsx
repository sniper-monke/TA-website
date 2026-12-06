import { getRouteApi, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { additionalShopCategories, primaryShopCategories } from "@/data/catalogue-navigation";
import { useCatalogue, type CatalogueProduct } from "@/hooks/use-catalogue";
import { formatPrice, errorMessage } from "@/reference/lib/api";
import ProductCard from "@/reference/components/ProductCard";
import { ReferenceSlider } from "@/reference/components/ReferenceSlider";
import { ErrorNotice } from "@/reference/components/Forms";

const route = getRouteApi("/products/");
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
const categories = [...primaryShopCategories, ...additionalShopCategories];

function inFamily(product: CatalogueProduct, family: string) {
  return product.family === family || ("families" in product && product.families.includes(family));
}

export default function Products() {
  const { family, range, view } = route.useSearch();
  const navigate = route.useNavigate();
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
    ...families
      .filter(({ slug }) => !categories.some((category) => category.family === slug))
      .map(({ slug, name }) => ({ family: slug, label: name })),
  ];
  const categoryLabel =
    categories.find((category) => category.family === family)?.label ??
    families.find(({ slug }) => slug === family)?.name;
  const selectedTitle = activeRange?.label ?? categoryLabel ?? "All products";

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
  const visible = useMemo(
    () =>
      (products ?? [])
        .filter(
          (product) =>
            (!family || family === "all" || inFamily(product, family)) &&
            (!activeRange || activeRange.matches(product)) &&
            product.name.toLowerCase().includes(search) &&
            product.price >= min &&
            product.price <= max,
        )
        .sort((a, b) => {
          if (sort === "price-asc") return a.price - b.price;
          if (sort === "price-desc") return b.price - a.price;
          const alphabetical = a.name.localeCompare(b.name);
          return sort === "name"
            ? alphabetical
            : Number(b.featured) - Number(a.featured) || alphabetical;
        }),
    [products, family, activeRange, search, min, max, sort],
  );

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
          <h1 id="shop-title">
            Shop <em>all.</em>
          </h1>
        </div>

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
                to="/products"
                search={{ family: category.family }}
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
                  <Link key={category.family} to="/products" search={{ family: category.family }}>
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
                void navigate({
                  to: "/products",
                  search:
                    choice === "catalogue" ? { view: "all" } : choice ? { family: choice } : {},
                });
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
            <button
              type="button"
              className="ta-shop-all-filter-button"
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

        {isPending && (
          <p className="ta-shop-all-summary" role="status">
            Loading products…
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
                          to="/products"
                          search={{ family: category.family }}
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
