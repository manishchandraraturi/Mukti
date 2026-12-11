import type { JSX } from "react";

export function AnalyzePage(): JSX.Element {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">New Analysis</h1>
      <p className="mt-2 text-sm text-stone-700">
        Upload or paste a court order to extract fields and compute BNSS Section 479 dates.
      </p>
    </main>
  );
}
