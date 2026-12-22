export default function Loading() {
  return (
    <div role="status" className="flex flex-1 items-center justify-center">
      <div className="border-border size-8 animate-spin rounded-full border-2 border-t-foreground motion-reduce:animate-none" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
