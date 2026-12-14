// Keep the original Shopify media ID and version while requesting display-size variants.
export function shopifyImageSet(source: string | undefined, widths: readonly number[]) {
  if (!source?.startsWith("https://cdn.shopify.com/")) return undefined;
  const asset = new URL(source);
  return widths
    .map((width) => {
      asset.searchParams.set("width", String(width));
      return `${asset.href} ${width}w`;
    })
    .join(", ");
}
