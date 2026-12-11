import type { JSX } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { EmptyState } from "../../components/EmptyState";

export function CaseDetailPage(): JSX.Element {
  const { caseId } = useParams<{ caseId: string }>();
  const navigate = useNavigate();

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[30px] font-semibold leading-[38px] text-ink-900">
          Case Detail
        </h1>
        <p className="mt-1 font-mono text-sm font-medium text-ink-700">
          Case ID: {caseId ?? "unknown"}
        </p>
      </div>

      <EmptyState
        title="Case record not loaded"
        description="Case storage and calculation history are not connected yet. Return to the review queue."
        actionLabel="Return to Review Queue"
        onAction={() => navigate("/")}
      />
    </section>
  );
}
