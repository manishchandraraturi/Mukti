import type { JSX } from "react";
import { useNavigate } from "react-router-dom";

import { EmptyState } from "../../components/EmptyState";

export function QueuePage(): JSX.Element {
  const navigate = useNavigate();

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[30px] font-semibold leading-[38px] text-ink-900">
          Review Queue
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-ink-700">
          Undertrial custody cases ranked by BNSS Section 479 eligibility status and days overdue.
        </p>
      </div>

      <EmptyState
        title="No cases loaded in the review queue"
        description="Upload or paste a court order to extract fields and compute BNSS Section 479 eligibility dates."
        actionLabel="New Analysis"
        onAction={() => navigate("/analyze")}
      />
    </section>
  );
}
