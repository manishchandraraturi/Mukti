import type { JSX } from "react";
import { useNavigate } from "react-router-dom";

import { EmptyState } from "../components/EmptyState";

export function NotFoundPage(): JSX.Element {
  const navigate = useNavigate();

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[30px] font-semibold leading-[38px] text-ink-900">
          Page Not Found
        </h1>
      </div>

      <EmptyState
        title="Page not found"
        description="The requested route does not exist in Mukti."
        actionLabel="Return to Review Queue"
        onAction={() => navigate("/")}
      />
    </section>
  );
}
