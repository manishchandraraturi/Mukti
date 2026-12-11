import type { JSX } from "react";
import { useParams } from "react-router-dom";

export function CaseDetailPage(): JSX.Element {
  const { caseId } = useParams<{ caseId: string }>();

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Case Detail</h1>
      <p className="mt-2 text-sm text-stone-700">
        Reviewing case record: {caseId ?? "unknown"}
      </p>
    </main>
  );
}
