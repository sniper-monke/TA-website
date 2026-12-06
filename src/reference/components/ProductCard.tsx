import { Link } from "@tanstack/react-router";
import previewImages from "@/data/shop-preview-images.json";
import type { CatalogueProduct } from "@/hooks/use-catalogue";
import { imageFallback } from "@/lib/image-fallback";
import { money } from "@/lib/storefront";

const importedPreviews: Record<string, string> = previewImages;

export default function ProductCard({
  product,
  familyName,
  priority = false,
}: {
  product: CatalogueProduct;
  familyName: string;
  priority?: boolean;
}) {
  const currency = "currency" in product ? product.currency : undefined;
  const preview =
    "source" in product && product.source === "csv" ? importedPreviews[product.slug] : undefined;
  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      data-testid={`product-card-${product.slug}`}
      className="group block"
    >
      <div className="relative overflow-hidden rounded-md bg-timber-sand">
        <img
          src={preview || product.gallery[0] || "/images/image-unavailable.svg"}
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={imageFallback}
          className="aspect-[4/5] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
        />
      </div>
      <div className="ta-catalogue-card-caption mt-5 flex items-start justify-between gap-4">
        <div>
          {familyName && <p className="label-quiet">{familyName}</p>}
          <h3 className="mt-1.5 text-timber-ink transition-colors duration-300 group-hover:text-timber-orange">
            {product.name}
          </h3>
        </div>
        <p className="text-sm text-timber-ink/70">
          {"source" in product && product.source === "shopify" ? "From " : ""}
          {money(product.price, currency)}
        </p>
      </div>
    </Link>
  );
}
