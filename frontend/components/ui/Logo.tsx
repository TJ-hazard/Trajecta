import { Zap } from "lucide-react";
import Link from "next/link";

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span className="w-8 h-8 rounded-lg bg-accent-blue flex items-center justify-center shadow-lg shadow-accent-blue/30">
        <Zap size={16} className="text-white" />
      </span>
      <span className="font-display font-bold text-text-primary text-lg tracking-tight">Acadex</span>
    </Link>
  );
}
