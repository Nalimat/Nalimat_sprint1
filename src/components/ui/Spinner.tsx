import { clsx } from "clsx";

export function Spinner({ className }: { className?: string }) {
  return <span className={clsx("inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} aria-hidden />;
}

export function FullPageSpinner() {
  return (
    <div className="grid min-h-dvh place-items-center bg-white text-brand" role="status" aria-label="Loading">
      <Spinner className="size-6" />
    </div>
  );
}
