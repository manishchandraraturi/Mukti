import type { JSX } from "react";

export function QueuePage(): JSX.Element {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Review Queue</h1>
      <p className="mt-2 text-sm text-stone-700">
        Undertrial custody cases ranked by BNSS Section 479 eligibility status.
      </p>
    </main>
  );
}
