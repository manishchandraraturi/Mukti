import type { JSX } from "react";

import { Card } from "../../components/Card";

export function AnalyzePage(): JSX.Element {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-[30px] font-semibold leading-[38px] text-ink-900">
          New Analysis
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-ink-700">
          Upload a court order (txt, pdf, jpg, png) or paste order text to extract offence sections,
          detention dates, and BNSS Section 479 eligibility.
        </p>
      </div>

      <Card>
        <h2 className="font-display text-[22px] font-semibold leading-[30px] text-ink-900">
          Order Intake
        </h2>
        <p className="mt-2 text-[15px] leading-6 text-ink-700">
          Accepted formats: <span className="font-mono text-sm">txt, pdf, jpg, png</span> up to{" "}
          <span className="font-mono text-sm">10 MB</span>. Extraction and live Section 479 preview
          will connect here once the analysis API is wired in P7.
        </p>
      </Card>
    </section>
  );
}
