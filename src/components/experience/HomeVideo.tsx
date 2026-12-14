import { useState } from "react";
import { imageFallback } from "@/lib/image-fallback";

export function HomeVideo({
  clip,
  poster,
  posterAlt = "",
  posterImage,
  label,
  src,
}: {
  clip: "hero" | "workshop";
  poster: string;
  posterAlt?: string;
  posterImage?: Pick<
    React.ImgHTMLAttributes<HTMLImageElement>,
    "srcSet" | "sizes" | "width" | "height"
  >;
  label: string;
  src?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="timber-home-video" data-clip={clip}>
      <div className="timber-home-video-media">
        {!src || failed ? (
          <img
            {...posterImage}
            src={poster}
            alt={posterAlt}
            fetchPriority={clip === "hero" ? "high" : undefined}
            loading={clip === "hero" ? "eager" : "lazy"}
            onError={imageFallback}
          />
        ) : (
          <video
            src={src}
            poster={poster}
            aria-label={label}
            controls
            muted
            playsInline
            preload="none"
            data-started="true"
            onError={() => setFailed(true)}
          />
        )}
      </div>
    </div>
  );
}
