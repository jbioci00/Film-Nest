"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaHome,
  FaFilm,
  FaTv,
  FaInfoCircle,
  FaBars,
  FaTimes,
  FaSignOutAlt,
} from "react-icons/fa";
import { Logo } from "./Logo";
import { supabase } from "@/lib/supabaseClient";
import { User } from "@supabase/supabase-js";

const links = [
  { title: "Home", path: "/", icon: <FaHome /> },
  { title: "Movies", path: "/Movies", icon: <FaFilm /> },
  { title: "TV Shows", path: "/TVShows", icon: <FaTv /> },
  { title: "About", path: "/AboutUs", icon: <FaInfoCircle /> },
];

export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Trenutni korisnik i promjene prijave
  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    fetchUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      },
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Tamnija pozadina izbornika kad se stranica skrola
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Zatvori mobilni izbornik pri promjeni stranice
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  // Zatvori mobilni izbornik klikom izvan njega
  useEffect(() => {
    if (!isMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMenuOpen]);

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout failed:", error.message);
      return;
    }
    setUser(null);
    setIsMenuOpen(false);
    router.push("/Account");
  };

  const initial = user?.email?.charAt(0).toUpperCase() ?? "?";
  const accountActive = pathname.startsWith("/Account");

  return (
    <nav
      ref={navRef}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || isMenuOpen
          ? "border-white/10 bg-neutral-950/85 backdrop-blur-xl"
          : "border-transparent bg-neutral-950/30 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Logo />

        {/* Glavni linkovi (racunalo) */}
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.path}>
              <Link
                href={link.path}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? "bg-white/10 text-yellow-400"
                    : "text-neutral-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="text-xs opacity-80">{link.icon}</span>
                {link.title}
              </Link>
            </li>
          ))}
        </ul>

        {/* Racun (racunalo) */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                href="/Account/dashboard"
                className={`inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium transition-colors ${
                  accountActive
                    ? "bg-white/10 text-yellow-400"
                    : "text-neutral-200 hover:bg-white/5"
                }`}
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-yellow-400 text-xs font-bold text-neutral-950">
                  {initial}
                </span>
                Your account
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-neutral-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                aria-label="Log out"
                title="Log out"
              >
                <FaSignOutAlt />
              </button>
            </>
          ) : (
            <Link
              href="/Account"
              className="rounded-full bg-yellow-400 px-5 py-2 text-sm font-semibold text-neutral-950 shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300"
            >
              Sign in
            </Link>
          )}
        </div>

        {/* Gumb za mobilni izbornik */}
        <button
          className="grid h-10 w-10 place-items-center rounded-full text-lg text-neutral-200 transition-colors hover:bg-white/10 md:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobilni izbornik */}
      {isMenuOpen && (
        <div className="animate-fade-in border-t border-white/10 px-4 pb-6 pt-3 md:hidden">
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.path}>
                <Link
                  href={link.path}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                    isActive(link.path)
                      ? "bg-white/10 text-yellow-400"
                      : "text-neutral-200 hover:bg-white/5"
                  }`}
                >
                  {link.icon}
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-white/10 pt-4">
            {user ? (
              <div className="space-y-2">
                <Link
                  href="/Account/dashboard"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-neutral-200 hover:bg-white/5"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-yellow-400 text-sm font-bold text-neutral-950">
                    {initial}
                  </span>
                  Your account
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 font-semibold text-red-400 transition-colors hover:bg-red-500/10"
                >
                  <FaSignOutAlt />
                  Log out
                </button>
              </div>
            ) : (
              <Link
                href="/Account"
                className="block rounded-xl bg-yellow-400 px-4 py-3 text-center font-semibold text-neutral-950 transition hover:bg-yellow-300"
              >
                Sign in / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
