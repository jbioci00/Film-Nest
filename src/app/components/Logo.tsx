// components/Logo.tsx
import Link from "next/link";
import { FaFilm } from "react-icons/fa";

export function Logo() {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight"
      aria-label="FilmNest home"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-yellow-300 to-amber-500 text-neutral-950 shadow-lg shadow-yellow-400/20 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <FaFilm className="h-4 w-4" />
      </span>
      <span>
        <span className="text-yellow-400">Film</span>
        <span className="text-white">Nest</span>
      </span>
    </Link>
  );
}
