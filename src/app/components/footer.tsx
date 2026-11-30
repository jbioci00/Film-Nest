import Link from "next/link";
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa";
import { Logo } from "./Logo";

const socials = [
  { label: "Facebook", href: "https://www.facebook.com/yourpage", icon: <FaFacebook /> },
  { label: "Twitter", href: "https://twitter.com/yourhandle", icon: <FaTwitter /> },
  { label: "Instagram", href: "https://www.instagram.com/yourhandle", icon: <FaInstagram /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/yourprofile", icon: <FaLinkedin /> },
];

const explore = [
  { label: "Movies", href: "/Movies" },
  { label: "TV Shows", href: "/TVShows" },
  { label: "Your account", href: "/Account" },
  { label: "About us", href: "/AboutUs" },
];

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-white/10 bg-neutral-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1.2fr] md:px-8">
        {/* O stranici */}
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-400">
            Discover, track and review the movies and TV shows you love.
          </p>
          <div className="mt-6 flex gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-neutral-400 transition-colors hover:border-yellow-400/60 hover:text-yellow-400"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Linkovi */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Explore
          </h3>
          <ul className="mt-4 space-y-3">
            {explore.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-neutral-300 transition-colors hover:text-yellow-400"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Kontakt */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Contact
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-neutral-300">
            <li>
              <a
                href="https://www.google.com/maps?q=Ruđera+Boškovića+32,+21000+Split,+Hrvatska"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 transition-colors hover:text-yellow-400"
              >
                <FaMapMarkerAlt className="mt-0.5 shrink-0 text-yellow-400" />
                Ruđera Boškovića 32, 21000 Split, Hrvatska
              </a>
            </li>
            <li>
              <a
                href="tel:+385000000"
                className="flex items-center gap-3 transition-colors hover:text-yellow-400"
              >
                <FaPhone className="shrink-0 text-yellow-400" />
                +385 000 000
              </a>
            </li>
            <li>
              <a
                href="mailto:filmnest@fesb.hr"
                className="flex items-center gap-3 transition-colors hover:text-yellow-400"
              >
                <FaEnvelope className="shrink-0 text-yellow-400" />
                filmnest@fesb.hr
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-neutral-500 md:px-8 md:text-left">
          &copy; {new Date().getFullYear()} FilmNest. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
