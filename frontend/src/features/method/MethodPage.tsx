import type { JSX } from "react";
import { useNavigate } from "react-router-dom";

import { EmptyState } from "../../components/EmptyState";

export function MethodPage(): JSX.Element {
  const navigate = useNavigate();

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[40px] font-semibold leading-[48px] text-ink-900">
          Method &amp; Evidence
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-ink-700">
          BNSS Section 479 rules as implemented, boundary conditions, and evaluation results.
        </p>
      </div>

      <EmptyState
        title="No evaluation run recorded yet"
        description="Evaluation metrics and ablation results will appear here once the offline evaluation harness is run."
        actionLabel="Return to Review Queue"
        onAction={() => navigate("/")}
      />
    </section>
  );
}
