import { Link } from "@tanstack/react-router";
import previewImages from "@/data/shop-preview-images.json";
import type { CatalogueProduct } from "@/hooks/use-catalogue";
import { shopifyImageSet } from "@/lib/shopify-image";
import { imageFallback, unavailableImage } from "@/lib/image-fallback";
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
  const photo = preview || product.gallery[0] || unavailableImage;
  return (
    <Link
      to="/products/$slug"
      params={{ slug: product.slug }}
      data-testid={`product-card-${product.slug}`}
      className="ta-catalogue-card group"
    >
      <div className="ta-catalogue-card-media">
        <img
          src={photo}
          srcSet={shopifyImageSet(photo, [240, 400, 640, 900])}
          sizes="(max-width: 640px) 44vw, (max-width: 1020px) 29vw, 340px"
          alt={product.name}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={imageFallback}
        />
      </div>
      <div className="ta-catalogue-card-caption">
        <div>
          {familyName && <p className="label-quiet">{familyName}</p>}
          <h3>{product.name}</h3>
        </div>
        <p className="ta-catalogue-card-price">
          {"source" in product && product.source === "shopify" ? "From " : ""}
          {money(product.price, currency)}
          {"availableForSale" in product && product.availableForSale === false && <> · Sold out</>}
        </p>
      </div>
    </Link>
  );
}
