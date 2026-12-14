import type { ReactNode } from "react";
import { imageFallback } from "@/lib/image-fallback";
import { BrandContours } from "./BrandContours";

export function PageIntro({
  eyebrow,
  title,
  italic,
  children,
  image,
  backLink,
  titleTestId = "page-hero-title",
  testId,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  children?: ReactNode;
  image?: { src: string; alt: string; caption?: string };
  backLink?: ReactNode;
  titleTestId?: string;
  testId?: string;
}) {
  return (
    <section className="ta-page-hero" data-layout={image ? "photo" : "text"} data-testid={testId}>
      <BrandContours className="ta-page-contours" />
      <div className="ta-page-intro-shell ta-shell">
        <div className="ta-page-intro-inner">
          {backLink && <div className="ta-page-back">{backLink}</div>}
          <p className="label-eyebrow" data-testid="page-hero-eyebrow">
            {eyebrow}
          </p>
          <h1 data-testid={titleTestId}>
            {title}
            {italic && (
              <>
                {" "}
                <span className="ta-intro-accent">{italic}</span>
              </>
            )}
          </h1>
          {children && <div className="ta-page-description">{children}</div>}
        </div>
        {image && (
          <figure className="ta-page-intro-photo">
            <img
              src={image.src}
              alt={image.alt}
              fetchPriority="high"
              decoding="async"
              onError={imageFallback}
            />
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        )}
      </div>
    </section>
  );
}
