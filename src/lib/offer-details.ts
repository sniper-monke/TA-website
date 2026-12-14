import type { StoreProduct, StoreVariant } from "./storefront";

export function offerDetails(product: StoreProduct, variant: StoreVariant) {
  const values = variant.selectedOptions.map(({ value }) => value);
  const pack = [...values, product.name]
    .map((value) => /\bset of (\d+)\b/i.exec(value))
    .find(Boolean);
  const packSize = pack ? Number(pack[1]) : undefined;
  const size = variant.selectedOptions.find(({ name }) => /^(size|dimensions)$/i.test(name))?.value;
  // A size option can also be the pack selection. Use explicit face dimensions only.
  const sources = [size, product.name].filter(
    (value): value is string => typeof value === "string",
  );
  let face;
  for (const source of sources) {
    const feet = /(\d+(?:\.\d+)?)\s*(?:'|ft)\s*[×x]\s*(\d+(?:\.\d+)?)\s*(?:'|ft)/i.exec(source);
    const inches = /(\d+(?:\.\d+)?)\s*(?:"|in)\s*[×x]\s*(\d+(?:\.\d+)?)\s*(?:"|in)/i.exec(source);
    const sharedUnit = /(?:^|[|(])\s*(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)\s*(ft|in)\b/i.exec(
      source,
    );
    const dimensions = feet || inches || sharedUnit;
    if (!dimensions) continue;
    const width = Number(dimensions[1]);
    const height = Number(dimensions[2]);
    const unit = feet || sharedUnit?.[3]?.toLowerCase() === "ft" ? "ft" : "in";
    face = { width, height, unit, area: (width * height) / (unit === "ft" ? 1 : 144) };
    break;
  }

  return {
    packSize,
    size:
      face && size && /[x×]/i.test(size)
        ? size
        : face
          ? `${face.width} × ${face.height} ${face.unit}`
          : undefined,
    // Only face coverage for panels with a confirmed fixed pack.
    coverage:
      face && packSize && /panel|absorber/i.test(product.name) ? face.area * packSize : undefined,
  };
}
