'use client';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-8 text-center">
      <p className="text-lg font-medium">Something went wrong loading your seats.</p>
      <p className="text-sm text-[var(--text-secondary)]">
        This is usually temporary. Try again in a moment, or come back a bit later.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="rounded-full border border-[var(--text-secondary)]/30 px-4 py-2 text-sm font-medium hover:bg-[var(--text-secondary)]/10"
      >
        Try again
      </button>
    </main>
  );
}
