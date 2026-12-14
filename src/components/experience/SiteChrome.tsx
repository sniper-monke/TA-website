import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import { useBasket } from "@/reference/context/BasketContext";
import { additionalShopCategories, primaryShopCategories } from "@/data/catalogue-navigation";
import { spaceLinks } from "@/data/site-content";

const menus = [
  {
    id: "products",
    label: "Products",
    path: "/products",
    links: [
      { label: "Explore Our Products", to: "/products" },
      ...[...primaryShopCategories, ...additionalShopCategories].map(({ family, label }) => ({
        label,
        to: "/products" as const,
        family,
      })),
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    path: "/build-a-room",
    links: [
      { label: "Build a room", href: "/build-a-room" },
      { label: "Get expert advice", href: "/contact" },
    ],
  },
  {
    id: "spaces",
    label: "Spaces",
    path: "/#spaces",
    links: [{ label: "Explore all spaces", href: "/#spaces" }, ...spaceLinks],
  },
  {
    id: "projects",
    label: "Projects",
    path: "/projects",
  },
  {
    id: "knowledge",
    label: "Knowledge",
    path: "/guides",
    links: [
      { label: "Acoustic guides", href: "/guides" },
      { label: "Recording studio guide", href: "/guides/studio" },
    ],
  },
  {
    id: "about",
    label: "About",
    path: "/story",
    links: [
      { label: "Our story", href: "/story" },
      { label: "Contact us", href: "/contact" },
    ],
  },
] as const;

type MenuId = (typeof menus)[number]["id"];
type MenuLink =
  | { readonly label: string; readonly href: string }
  | { readonly label: string; readonly to: "/products"; readonly family?: string };

function MenuLinks({ links, currentHref }: { links: readonly MenuLink[]; currentHref: string }) {
  return (
    <ul>
      {links.map((link) => {
        const content = (
          <>
            {link.label}
            <ArrowUpRight size={15} aria-hidden="true" />
          </>
        );
        if ("href" in link) {
          return (
            <li key={link.label}>
              <a href={link.href} aria-current={link.href === currentHref ? "page" : undefined}>
                {content}
              </a>
            </li>
          );
        }
        if (link.family) {
          return (
            <li key={link.label}>
              <Link
                to="/collections/$family"
                params={{ family: link.family }}
                aria-current={currentHref === `/collections/${link.family}` ? "page" : undefined}
              >
                {content}
              </Link>
            </li>
          );
        }
        return (
          <li key={link.label}>
            <Link
              to={link.to}
              search={{}}
              aria-current={link.to === currentHref ? "page" : undefined}
            >
              {content}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SiteHeader() {
  const { count } = useBasket();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<{ id: MenuId; source: "hover" | "press" } | null>(null);
  const pathname = useLocation({ select: (location) => location.pathname });
  const href = useLocation({ select: (location) => location.href });
  const previousHref = useRef(href);
  const desktopNav = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const activeMenuId = menu?.id;

  useEffect(() => {
    if (!activeMenuId) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !desktopNav.current?.contains(event.target))
        setMenu(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const item = desktopNav.current?.querySelector(`[data-nav-item="${activeMenuId}"]`);
      if (item?.contains(document.activeElement)) {
        item.querySelector("button")?.focus();
        event.preventDefault();
      }
      setMenu(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [activeMenuId]);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (href === previousHref.current) return;
    previousHref.current = href;
    clearTimeout(closeTimer.current);
    setMobileOpen(false);
    setMenu(null);
  }, [href]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1200px)");
    if (desktop.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const hovered = desktopNav.current?.querySelector("[data-nav-item]:hover");
      const item = menus.find((entry) => entry.id === hovered?.getAttribute("data-nav-item"));
      if (item) setMenu({ id: item.id, source: "hover" });
    }
    const sync = () => {
      clearTimeout(closeTimer.current);
      setMenu(null);
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", sync);
    return () => {
      clearTimeout(closeTimer.current);
      desktop.removeEventListener("change", sync);
    };
  }, []);

  return (
    <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
      <header
        className={pathname === "/" ? "ta-header timber-home-header" : "ta-header"}
        data-scrolled={scrolled}
        data-testid="site-header"
      >
        <div className="ta-header-inner">
          <Link to="/" className="ta-logo" aria-label="Timber Acoustics home">
            <img
              className="ta-main-logo"
              src="/brand/timber-acoustics-orange.png"
              alt="Timber Acoustics"
              width="554"
              height="127"
            />
          </Link>
          <nav className="ta-desktop-nav" aria-label="Primary" ref={desktopNav}>
            {menus.map((item) => {
              if (!("links" in item)) {
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    data-active={pathname.startsWith(item.path)}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== "mouse") return;
                      clearTimeout(closeTimer.current);
                      setMenu(null);
                    }}
                    onFocus={() => setMenu(null)}
                  >
                    {item.label}
                  </Link>
                );
              }

              const expanded = activeMenuId === item.id;
              return (
                <div
                  className="ta-nav-item"
                  data-nav-item={item.id}
                  key={item.id}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "mouse") return;
                    clearTimeout(closeTimer.current);
                    setMenu((current) =>
                      current?.id === item.id ? current : { id: item.id, source: "hover" },
                    );
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== "mouse") return;
                    const panel = event.currentTarget.querySelector(".ta-nav-panel");
                    clearTimeout(closeTimer.current);
                    closeTimer.current = setTimeout(() => {
                      if (panel?.contains(document.activeElement)) return;
                      setMenu((current) =>
                        current?.id === item.id && current.source === "hover" ? null : current,
                      );
                    }, 135);
                  }}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setMenu((current) => (current?.id === item.id ? null : current));
                    }
                  }}
                >
                  <button
                    className="ta-nav-trigger"
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`primary-menu-${item.id}`}
                    data-active={
                      item.id === "spaces"
                        ? href === "/#spaces"
                        : pathname.startsWith(item.path) ||
                          (item.id === "products" && pathname.startsWith("/collections/"))
                    }
                    data-testid={item.id === "products" ? "product-menu-toggle" : undefined}
                    onClick={() => {
                      clearTimeout(closeTimer.current);
                      setMenu((current) =>
                        current?.id === item.id && current.source === "press"
                          ? null
                          : { id: item.id, source: "press" },
                      );
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowDown") return;
                      event.preventDefault();
                      clearTimeout(closeTimer.current);
                      const panel = event.currentTarget.nextElementSibling;
                      setMenu({ id: item.id, source: "press" });
                      requestAnimationFrame(() => panel?.querySelector("a")?.focus());
                    }}
                  >
                    {item.label}
                    <ChevronDown size={14} aria-hidden="true" />
                  </button>
                  <div
                    id={`primary-menu-${item.id}`}
                    className="ta-nav-panel"
                    data-open={expanded}
                    data-testid={item.id === "products" ? "product-mega-menu" : undefined}
                    inert={!expanded}
                    onClick={(event) => {
                      if ((event.target as Element).closest("a")) setMenu(null);
                    }}
                  >
                    <MenuLinks links={item.links} currentHref={href} />
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="ta-header-actions">
            <Link
              to="/basket"
              className="ta-basket"
              aria-label={`Shopping bag, ${count} items`}
              data-testid="nav-basket"
            >
              <ShoppingBag size={16} strokeWidth={1.4} aria-hidden="true" />
              <span>Bag</span>
              <span className="ta-count" data-testid="nav-basket-count">
                {String(count).padStart(2, "0")}
              </span>
            </Link>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="ta-menu-toggle"
                aria-label="Open menu"
                data-testid="mobile-menu-button"
              >
                <Menu size={21} aria-hidden="true" />
                <span>Menu</span>
              </button>
            </Dialog.Trigger>
          </div>
        </div>
      </header>
      <Dialog.Portal>
        <Dialog.Overlay className="ta-menu-backdrop" />
        <Dialog.Content
          className="ta-mobile-dialog"
          aria-modal="true"
          aria-describedby={undefined}
          data-lenis-prevent
        >
          <Dialog.Title className="sr-only">Explore Timber Acoustics</Dialog.Title>
          <div className="ta-mobile-dialog-header">
            <Link
              to="/"
              className="ta-logo"
              aria-label="Timber Acoustics home"
              onClick={() => setMobileOpen(false)}
            >
              <img
                className="ta-main-logo"
                src="/brand/timber-acoustics-orange.png"
                alt="Timber Acoustics"
                width="554"
                height="127"
              />
            </Link>
            <Dialog.Close className="ta-mobile-close" aria-label="Close menu">
              <X size={22} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <nav
            className="ta-mobile-menu ta-mobile-primary"
            aria-label="Mobile"
            data-testid="mobile-menu"
            onClick={(event) => {
              if ((event.target as Element).closest("a")) setMobileOpen(false);
            }}
          >
            {menus.map((item) =>
              "links" in item ? (
                <details key={item.id} name="primary-mobile">
                  <summary>
                    {item.label}
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <MenuLinks links={item.links} currentHref={href} />
                </details>
              ) : (
                <Link
                  key={item.id}
                  to={item.path}
                  aria-current={pathname.startsWith(item.path) ? "page" : undefined}
                >
                  {item.label}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              ),
            )}
            <Link to="/basket" className="ta-mobile-bag">
              <ShoppingBag size={20} aria-hidden="true" />
              <span>Your bag</span>
              <span className="ta-count">{count}</span>
            </Link>
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function SiteFooter() {
  return (
    <footer className="ta-layout-footer" data-testid="site-footer">
      <div className="ta-layout-footer-grid ta-shell">
        <div className="ta-footer-brand">
          <Link to="/" aria-label="Timber Acoustics home">
            <img src="/brand/timber-acoustics.svg" alt="Timber Acoustics" width="250" height="26" />
          </Link>
          <p>
            Acoustic solutions for studios,
            <br />
            homes and creative spaces.
          </p>
          <span className="ta-layout-content-note">Sample catalogue / Illustrative projects</span>
        </div>
        <nav aria-label="Footer products">
          <h2>Products</h2>
          <a href="/products?family=absorption">Absorption</a>
          <a href="/products?family=diffusion">Diffusion</a>
          <a href="/products?family=bass-traps">Bass management</a>
          <a href="/products?family=racks-and-tables">Studio furniture & racks</a>
          <Link to="/products">All products</Link>
        </nav>
        <nav aria-label="Footer spaces">
          <h2>Solutions / Spaces</h2>
          {spaceLinks.map((space) => (
            <a key={space.label} href={space.href}>
              {space.label}
            </a>
          ))}
          <Link to="/build-a-room">Build a room</Link>
        </nav>
        <nav aria-label="Footer company">
          <h2>Company</h2>
          <Link to="/story">Our story</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/guides">Knowledge</Link>
          <Link to="/contact">Contact us</Link>
        </nav>
      </div>
      <div className="ta-layout-footer-base ta-shell">
        <p>&copy; {new Date().getFullYear()} Timber Acoustics. All rights reserved.</p>
        <span>Designed in India. Felt everywhere.</span>
        <Link to="/admin/login">
          Team workspace <ArrowUpRight size={12} />
        </Link>
      </div>
    </footer>
  );
}
