import { useCatalogue } from "@/hooks/use-catalogue";
import type { StoreProduct } from "@/lib/storefront";
import { ErrorNotice } from "@/reference/components/Forms";
import { FadePage } from "@/reference/components/Reveal";
import { ProductExperience } from "@/components/experience/ProductExperience";

export default function ProductDetail({
  initialProduct: product,
}: {
  initialProduct: StoreProduct;
}) {
  const { data, isError, refetch } = useCatalogue();
  const catalogue = data?.products ?? [];
  const primaryFamily = (item: StoreProduct) =>
    item.family === product.family || item.families.includes(product.family);
  const related = catalogue
    .filter((item) => item.slug !== product.slug && primaryFamily(item))
    .concat(catalogue.filter((item) => item.featured && !primaryFamily(item)))
    .slice(0, 4);

  return (
    <FadePage>
      {isError && (
        <div className="shell pt-28">
          <ErrorNotice id="product-supporting-error">
            Some collection details could not be loaded. Your product selection is still available.
          </ErrorNotice>
          <button
            className="text-link"
            data-testid="product-supporting-retry"
            onClick={() => void refetch()}
          >
            Reload collection details
          </button>
        </div>
      )}
      <ProductExperience
        product={product}
        familyName={
          data?.families.find((family) => family.slug === product.family)?.name ||
          product.family.replaceAll("-", " ")
        }
        related={related}
        catalogueHandles={catalogue.map(({ slug }) => slug)}
      />
    </FadePage>
  );
}
