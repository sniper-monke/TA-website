import { useQuery } from "@tanstack/react-query";
import { getCatalogue } from "@/lib/commerce";
import type { StoreProduct } from "@/lib/storefront";

export type CatalogueProduct = StoreProduct;

export function useCatalogue() {
  return useQuery({
    queryKey: ["storefront-catalogue"],
    queryFn: async ({ signal }) => {
      const deadline = AbortSignal.timeout(20000);
      try {
        return await getCatalogue({ signal: AbortSignal.any([signal, deadline]) });
      } catch (error) {
        if (deadline.aborted)
          throw new Error("The catalogue took too long to load. Please try again.");
        throw error;
      }
    },
    staleTime: 30000,
    retry: false,
  });
}
