import { Zap } from "lucide-react";
import Link from "next/link";

export default function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span className="w-[30px] h-[30px] rounded-lg bg-green flex items-center justify-center">
        <Zap size={16} className="text-white" fill="currentColor" />
      </span>
      <span className={`font-serif font-extrabold text-[22px] tracking-tight ${light ? "text-white" : "text-ink"}`}>
        Trajecta
      </span>
    </Link>
  );
}
