export default function Loading() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-4 py-8 sm:max-w-2xl sm:px-8">
      <header className="text-center">
        <p className="text-sm text-[var(--text-secondary)]">At risk this month</p>
        <div className="mx-auto mt-1 h-12 w-40 animate-pulse rounded bg-[var(--text-secondary)]/15" />
      </header>
      <div className="flex items-end justify-center gap-8">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 w-7 animate-pulse rounded bg-[var(--text-secondary)]/15" />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-lg bg-[var(--text-secondary)]/10" />
        ))}
      </div>
    </main>
  );
}
