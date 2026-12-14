import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Youtube } from "lucide-react";
import { expertAdvice, timberStore } from "./home-content";

const announcements = [
  {
    text: "5% off at our live store · TIMBER5",
    href: `${timberStore}/collections/all-products`,
  },
  { text: "Shipping to UAE & Gulf countries · Get a quote", href: expertAdvice },
];

const socials = [
  { name: "Instagram", href: "https://www.instagram.com/timberacoustics", Icon: Instagram },
  { name: "YouTube", href: "https://www.youtube.com/@timberacoustics", Icon: Youtube },
  { name: "Facebook", href: "https://www.facebook.com/timberacoustics", Icon: Facebook },
];

export function HomeMarquee() {
  return (
    <div className="timber-home timber-home-marquee">
      <nav className="timber-home-socials" aria-label="Social media">
        {socials.map(({ name, href, Icon }) => (
          <a key={name} href={href} aria-label={name}>
            <Icon size={17} aria-hidden="true" />
          </a>
        ))}
      </nav>
      <div className="timber-home-promotion">
        {announcements.map((announcement) => (
          <a key={announcement.href} href={announcement.href}>
            {announcement.text}
          </a>
        ))}
      </div>
    </div>
  );
}

export function HomeFooter() {
  return (
    <footer className="timber-home timber-home-footer">
      <div className="timber-home-shell timber-home-footer-inner">
        <Link to="/" className="timber-home-logo" aria-label="Timber Acoustics home">
          <img src="/brand/timber-acoustics.svg" alt="" width="250" height="26" />
        </Link>
        <nav aria-label="Footer navigation">
          <a href={`${timberStore}/pages/about-us`}>About</a>
          <a href={`${timberStore}/blogs/news`}>Knowledge Centre</a>
          <a href={`${timberStore}/pages/faq`}>FAQ</a>
          <a href={`${timberStore}/policies/shipping-policy`}>Shipping</a>
          <a href={`${timberStore}/policies/privacy-policy`}>Privacy</a>
        </nav>
        <p>© {new Date().getFullYear()} Timber Acoustics</p>
      </div>
    </footer>
  );
}
