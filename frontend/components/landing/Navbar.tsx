import { ArrowRight } from "lucide-react";
import Link from "next/link";

import Logo from "@/components/ui/Logo";

const links = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#model", label: "The model" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-bg-border/60 bg-bg-primary/80 backdrop-blur-md">
      <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-8">
        <Logo />
        <ul className="hidden md:flex items-center gap-6 text-sm text-text-secondary">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="hover:text-text-primary transition-colors">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <Link href="/demo" className="btn-primary ml-auto">
          Try the demo <ArrowRight size={16} />
        </Link>
      </nav>
    </header>
  );
}
