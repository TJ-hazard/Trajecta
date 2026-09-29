import { LoaderCircle } from "lucide-react";

export default function Loading({ slow = false, label = "Loading" }: { slow?: boolean; label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-text-secondary">
      <LoaderCircle size={24} className="animate-spin text-accent-blue" />
      <p className="text-sm">{label}…</p>
      {slow && (
        <p className="text-xs text-text-muted max-w-xs text-center">
          The demo server sleeps when idle and can take up to a minute to wake up. Hang tight.
        </p>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card p-8 text-center max-w-md mx-auto my-16">
      <p className="text-text-primary font-display font-semibold">Couldn&apos;t load this page</p>
      <p className="text-text-secondary text-sm mt-2">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost mt-5">
          Try again
        </button>
      )}
    </div>
  );
}
