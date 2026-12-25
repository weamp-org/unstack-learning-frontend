import { LoadingState } from "@/components/loading-state";
import { PageShell } from "@/components/page-shell";

export default function Loading() {
  return (
    <PageShell width="narrow">
      <LoadingState label="Loading…" />
    </PageShell>
  );
}
