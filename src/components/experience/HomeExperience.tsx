import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight, Pause, Play } from "lucide-react";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { imageFallback } from "@/lib/image-fallback";
import { HomeArtists } from "./HomeArtists";
import { HomeHero } from "./HomeHero";
import { HomeVideo } from "./HomeVideo";
import { useHomeScroll } from "./use-home-scroll";
import {
  expertAdvice,
  homeClients,
  homePhoto,
  homeRange,
  homeSpaces,
  latestProducts,
  timberStore,
} from "./home-content";

function HomeImage({ image, alt = "" }: { image: string; alt?: string }) {
  return (
    <img src={homePhoto(image)} alt={alt} loading="lazy" decoding="async" onError={imageFallback} />
  );
}

function OurRange() {
  return (
    <section
      className="timber-home-chapter timber-home-range"
      id="our-range"
      aria-labelledby="home-range-title"
    >
      <div className="timber-home-shell">
        <div className="timber-home-chapter-heading" data-home-reveal="">
          <h2 id="home-range-title">
            Our <em>range.</em>
          </h2>
          <Link className="timber-home-button" to="/products">
            Shop all products
          </Link>
        </div>
        <div className="timber-home-range-grid">
          {homeRange.map((item) => (
            <Link
              key={item.image}
              to="/products"
              search={"range" in item ? { range: item.range } : { family: item.family }}
              data-home-reveal=""
            >
              <HomeImage image={`range/${item.image}`} />
              <h3>
                {item.name}
                <ArrowUpRight size={18} aria-hidden="true" />
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function PanelsVideo() {
  return (
    <section className="timber-home-panels" aria-labelledby="home-panels-title">
      <HomeVideo clip="panels" label="acoustic panels" />
      <div className="timber-home-shell timber-home-panels-copy">
        <h2 id="home-panels-title">Acoustic panels for offices and homes</h2>
        <p>Bring quieter, clearer sound to living rooms, workspaces, studios and home theatres.</p>
        <Link
          className="timber-home-button"
          to="/products/$slug"
          params={{ slug: "timberslat-panels" }}
        >
          Shop now
        </Link>
      </div>
    </section>
  );
}

function OurApproach() {
  return (
    <section
      className="timber-home-chapter timber-home-approach"
      aria-labelledby="home-approach-title"
    >
      <div className="timber-home-shell">
        <div className="timber-home-chapter-heading" data-home-reveal="">
          <div>
            <p className="timber-home-eyebrow">Our approach</p>
            <h2 id="home-approach-title">
              Acoustics, materials and <em>design.</em>
            </h2>
          </div>
        </div>
        <div className="timber-home-approach-layout">
          <HomeVideo clip="workshop" label="woodworking" />
          <div data-home-reveal="">
            <p>
              Good acoustics starts with understanding the room. We bring together absorption,
              diffusion and bass control to help you hear more clearly and feel more at ease.
            </p>
            <p>Thoughtful treatment. Honest materials. A finish that belongs in your space.</p>
            <Link to="/story">
              Our philosophy <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function LatestAdditions() {
  return (
    <section className="timber-home-chapter timber-home-latest" aria-labelledby="home-latest-title">
      <div className="timber-home-shell">
        <div className="timber-home-chapter-heading" data-home-reveal="">
          <h2 id="home-latest-title">
            Latest <em>additions.</em>
          </h2>
        </div>
        <div className="timber-home-product-grid">
          {latestProducts.map((product) => (
            <Link
              key={product.slug}
              to="/products/$slug"
              params={{ slug: product.slug }}
              data-home-reveal=""
            >
              <div>
                <HomeImage image={product.image} />
              </div>
              <h3>
                {product.name}
                <ChevronRight size={20} aria-hidden="true" />
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Spaces() {
  return (
    <section
      className="timber-home-chapter timber-home-spaces"
      id="spaces"
      aria-labelledby="home-spaces-title"
    >
      <div className="timber-home-shell">
        <div className="timber-home-chapter-heading" data-home-reveal="">
          <h2 id="home-spaces-title">
            Made for <em>your room.</em>
          </h2>
        </div>
        <div className="timber-home-space-grid" data-lenis-prevent-horizontal>
          {homeSpaces.map((space) => (
            <a key={space.path} href={`${timberStore}/pages/${space.path}`} data-home-reveal="">
              <HomeImage image={space.image} />
              <h3>
                {space.name}
                <ArrowUpRight size={24} aria-hidden="true" />
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function CustomerTrust({ reduced }: { reduced: boolean }) {
  const [paused, setPaused] = useState(false);

  return (
    <section className="timber-home-chapter timber-home-trust" aria-labelledby="home-trust-title">
      <div className="timber-home-shell">
        <div className="timber-home-trust-heading">
          <h2 id="home-trust-title">Trusted By Professionals</h2>
          {!reduced && (
            <button
              className="timber-home-logo-control"
              type="button"
              aria-label={paused ? "Play brand carousel" : "Pause brand carousel"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? (
                <Play size={15} aria-hidden="true" />
              ) : (
                <Pause size={15} aria-hidden="true" />
              )}
            </button>
          )}
        </div>
        <div
          className="timber-home-logo-viewport"
          data-paused={paused}
          data-lenis-prevent-horizontal
        >
          <div className="timber-home-logo-track">
            {[false, true].map((duplicate) => (
              <ul className="timber-home-logos" key={String(duplicate)} aria-hidden={duplicate}>
                {homeClients.map(({ name, image }) => (
                  <li key={image}>
                    <img
                      src={homePhoto(`brands/${image}`)}
                      alt={duplicate ? "" : name}
                      decoding="async"
                    />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeExperience() {
  const page = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPreference();
  useHomeScroll(page, reduced);

  useEffect(() => {
    if (reduced || typeof IntersectionObserver === "undefined") return;
    const items = Array.from(
      page.current?.querySelectorAll<HTMLElement>("[data-home-reveal]") ?? [],
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-home-reveal", "shown");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -3% 0px" },
    );
    for (const item of items) {
      if (item.getBoundingClientRect().top < window.innerHeight * 0.9) continue;
      item.dataset["homeReveal"] = "pending";
      observer.observe(item);
    }
    return () => {
      observer.disconnect();
      for (const item of items) item.dataset["homeReveal"] = "";
    };
  }, [reduced]);

  return (
    <div className="timber-home" ref={page}>
      <HomeHero />
      <OurRange />
      <PanelsVideo />
      <LatestAdditions />
      <Spaces />
      <HomeArtists reducedMotion={reduced} />
      <CustomerTrust reduced={reduced} />
      <OurApproach />
      <section
        className="timber-home-chapter timber-home-contact"
        aria-labelledby="home-contact-title"
      >
        <div className="timber-home-shell" data-home-reveal="">
          <h2 id="home-contact-title">
            Let’s talk <em>sound.</em>
          </h2>
          <p>Tell the Timber Acoustics team about your room.</p>
          <a href={expertAdvice} className="timber-home-button">
            Get expert advice
          </a>
        </div>
      </section>
    </div>
  );
}
