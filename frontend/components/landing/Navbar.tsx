"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import Logo from "@/components/ui/Logo";

const links = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#for-you", label: "For students" },
  { href: "#workflow", label: "For advisers" },
  { href: "#model", label: "The model" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">
      <nav className="max-w-[1160px] mx-auto px-6 h-[72px] flex items-center gap-9">
        <Logo />
        <ul className="hidden md:flex items-center gap-7 text-sm text-ink-2">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="hover:text-ink transition-colors">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/demo" className="btn-primary ml-auto hidden sm:inline-flex">
          Try the demo
        </Link>
        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden ml-auto sm:ml-0 p-2 rounded-lg border border-line-strong text-ink"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>
      {open && (
        <div className="md:hidden border-t border-line bg-cream px-6 py-4 flex flex-col gap-1">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-2.5 text-ink-2 hover:text-ink">
              {l.label}
            </a>
          ))}
          <Link href="/demo" className="btn-primary mt-3">
            Try the demo
          </Link>
        </div>
      )}
    </header>
  );
}
