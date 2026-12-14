import type { SyntheticEvent } from "react";

export const unavailableImage = "/images/image-unavailable.svg";

/** Keep the image's space and accessible description when its CDN is unavailable. */
export function imageFallback(event: SyntheticEvent<HTMLImageElement>) {
  applyImageFallback(event.currentTarget);
}

export function applyImageFallback(image: HTMLImageElement) {
  if (image.getAttribute("src") === unavailableImage) return;
  image.removeAttribute("srcset");
  image.src = unavailableImage;
  if (image.alt) image.alt = `${image.alt} — image unavailable`;
}
