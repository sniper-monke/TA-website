import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { BrandContours } from "./BrandContours";
import { HomeVideo } from "./HomeVideo";
import { LiveContourField } from "./LiveContourField";

export function HomeHero() {
  const reducedMotion = useReducedMotionPreference();
  return (
    <section className="timber-home-hero" aria-labelledby="home-hero-title" data-testid="hero">
      <LiveContourField active={!reducedMotion} appearance="brand" />
      <div className="timber-home-hero-copy">
        <BrandContours className="timber-home-hero-contours" />
        <h1 id="home-hero-title" data-testid="hero-headline">
          <span>Acoustic Treatment for Studios &amp; </span>
          <em>Listening Spaces</em>
        </h1>
        <p>
          From acoustic panels and bass traps to diffusers and timber acoustic systems, discover
          solutions that bring sound, material and design together.
        </p>
        <Link className="timber-home-button" to="/products" search={{}}>
          Explore Our Products <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <HomeVideo
        clip="hero"
        poster="/images/home/finished-studio-1200.webp"
        posterImage={{
          srcSet:
            "/images/home/finished-studio-480.webp 480w, /images/home/finished-studio-800.webp 800w, /images/home/finished-studio-1200.webp 1200w",
          sizes: "(max-width: 680px) calc(100vw - 2rem), (max-width: 1500px) 50vw, 760px",
          width: 1200,
          height: 900,
        }}
        posterAlt="Recording studio with red acoustic panels and a violet ceiling"
        label="Timber Acoustics workshop"
      />
    </section>
  );
}
