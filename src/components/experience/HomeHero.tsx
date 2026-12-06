import { BrandContours } from "./BrandContours";
import { HomeVideo } from "./HomeVideo";

export function HomeHero() {
  return (
    <section className="timber-home-hero" aria-labelledby="home-hero-title" data-testid="hero">
      <BrandContours className="timber-home-hero-contours" />
      <div className="timber-home-hero-copy">
        <h1 id="home-hero-title" data-testid="hero-headline">
          <span>Shape</span> <em>your sound.</em>
        </h1>
        <p>Wood acoustic treatment for studios and listening rooms.</p>
        <a className="timber-home-button" href="#our-range">
          Explore the range
        </a>
      </div>
      <HomeVideo clip="hero" label="hero" priority />
    </section>
  );
}
