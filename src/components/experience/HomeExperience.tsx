import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { shopCategories } from "@/data/catalogue-navigation";
import { useCatalogue } from "@/hooks/use-catalogue";
import { absorberOffers, printedPanelHandle, woodenFrameHandle } from "@/data/absorber-offers";
import { imageFallback, unavailableImage } from "@/lib/image-fallback";
import { shopifyImageSet } from "@/lib/shopify-image";
import { HomeArtists } from "./HomeArtists";
import { HomeHero } from "./HomeHero";
import { HomeVideo } from "./HomeVideo";
import { useHomeScroll } from "./use-home-scroll";
import { expertAdvice, homeClients, homePhoto, homeSpaces, timberStore } from "./home-content";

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
          <div>
            <h2 id="home-range-title">Explore Our Range</h2>
            <p>
              Explore a complete range of acoustic solutions, from sound absorption and bass
              management to diffusion, designed for studios and listening spaces.
            </p>
          </div>
        </div>
        <div className="timber-home-range-grid">
          {shopCategories.map((category) => (
            <Link
              key={category.family}
              to="/collections/$family"
              params={{ family: category.family }}
              data-family={category.family}
            >
              <HomeImage image={category.image} />
              <div className="timber-home-range-copy">
                <h3>
                  {category.label} <ArrowUpRight size={18} aria-hidden="true" />
                </h3>
                <p>{category.summary}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function PanelsFeature() {
  return (
    <section className="timber-home-panels" aria-labelledby="home-panels-title">
      <div className="timber-home-video">
        <div className="timber-home-video-media">
          <img
            src="/images/home/office-installation-1280.webp"
            srcSet="/images/home/office-installation-560.webp 560w, /images/home/office-installation-1280.webp 1280w, /images/timber-office.webp 2000w"
            sizes="100vw"
            width={2000}
            height={1339}
            decoding="async"
            alt="Acoustic treatment installed in a workspace"
            loading="lazy"
            onError={imageFallback}
          />
        </div>
      </div>
      <div className="timber-home-shell timber-home-panels-copy">
        <h2 id="home-panels-title">Acoustic Panels for Better-Controlled Spaces</h2>
        <p>
          Explore acoustic panel solutions for recording studios, listening rooms and workspaces.
          Designed to help manage sound reflections and reverberation, our range brings acoustic
          function together with considered materials and finishes.
        </p>
        <Link
          className="timber-home-button"
          to="/collections/$family"
          params={{ family: "absorption" }}
        >
          Explore Acoustic Panels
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
              Why Timber Acoustic <em>for your studio?</em>
            </h2>
          </div>
        </div>
        <div className="timber-home-approach-layout">
          <HomeVideo
            clip="workshop"
            src="/images/home/video/workshop.mp4"
            label="Woodworking demonstration"
            poster={homePhoto("video/workshop")}
          />
          <div data-home-reveal="">
            <p>
              Good acoustics starts with understanding the room. We bring together absorption,
              diffusion and bass control to help you hear more clearly and feel more at ease.
            </p>
            <p>
              Explore fabric-faced panels for managing room reflections, bass traps for
              low-frequency build-up, and wood diffusers for scattering reflections. Choose
              materials, finishes and formats to suit the way you use the room.
            </p>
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
  const { data, isPending, isError, refetch } = useCatalogue();
  const products = [absorberOffers[3], printedPanelHandle, woodenFrameHandle].flatMap((handle) => {
    const product = data?.products.find((entry) => entry.slug === handle);
    return product ? [product] : [];
  });
  return (
    <section className="timber-home-chapter timber-home-latest" aria-labelledby="home-latest-title">
      <div className="timber-home-shell">
        <div className="timber-home-chapter-heading" data-home-reveal="">
          <h2 id="home-latest-title">
            Latest <em>additions.</em>
          </h2>
        </div>
        {isPending && <p role="status">Loading latest additions…</p>}
        {isError && (
          <button type="button" onClick={() => void refetch()}>
            Reload latest additions
          </button>
        )}
        {data && products.length === 0 && <Link to="/products">Explore Our Products</Link>}
        <div className="timber-home-product-grid">
          {products.map((product) => (
            <Link
              key={product.slug}
              to="/products/$slug"
              params={{ slug: product.slug }}
              data-home-reveal=""
            >
              <div className="timber-home-product-image">
                <img
                  src={product.gallery[0] || unavailableImage}
                  srcSet={shopifyImageSet(product.gallery[0], [360, 640, 960])}
                  sizes="(max-width: 680px) 46vw, (max-width: 1440px) 30vw, 440px"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  onError={imageFallback}
                />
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
  const [active, setActive] = useState<string>(homeSpaces[0]!.path);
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
            <article
              key={space.path}
              data-active={active === space.path}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setActive(space.path);
              }}
            >
              <button
                type="button"
                aria-expanded={active === space.path}
                aria-controls={space.path}
                onFocus={() => setActive(space.path)}
                onClick={() => setActive(space.path)}
              >
                {space.name}
              </button>
              <div id={space.path} className="timber-room-preview" data-space={space.path}>
                <HomeImage image={space.image} />
                <a
                  href={`${timberStore}/pages/${space.path}`}
                  tabIndex={active === space.path ? 0 : -1}
                >
                  Explore {space.name.toLowerCase()} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function CustomerTrust({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <section className="timber-home-chapter timber-home-trust" aria-labelledby="home-trust-title">
      <div className="timber-home-shell">
        <Carousel
          aria-labelledby="home-trust-title"
          opts={{ align: "start", slidesToScroll: "auto", duration: reducedMotion ? 0 : 25 }}
        >
          <header className="timber-home-trust-heading">
            <h2 id="home-trust-title">Trusted By Professionals</h2>
            <div className="timber-home-artist-controls">
              <CarouselPrevious aria-label="Previous logos" aria-controls="home-trust-logos" />
              <CarouselNext aria-label="Next logos" aria-controls="home-trust-logos" />
            </div>
          </header>
          <CarouselContent id="home-trust-logos" className="timber-home-logos">
            {homeClients.map(({ name, image }) => (
              <CarouselItem key={image} className="timber-home-logo-slide">
                <img
                  src={homePhoto(`brands/${image}`)}
                  alt={name}
                  loading="lazy"
                  decoding="async"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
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
      <PanelsFeature />
      <LatestAdditions />
      <Spaces />
      <HomeArtists />
      <CustomerTrust reducedMotion={reduced} />
      <OurApproach />
      <section className="timber-home-chapter">
        <div className="timber-home-shell timber-home-editorial">
          <Link to="/projects">
            <HomeImage image="studio" />
            <h2>
              Projects <ArrowUpRight size={20} aria-hidden="true" />
            </h2>
          </Link>
          <Link to="/guides">
            <HomeImage image="slat" />
            <h2>
              Knowledge Centre <ArrowUpRight size={20} aria-hidden="true" />
            </h2>
          </Link>
        </div>
      </section>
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
