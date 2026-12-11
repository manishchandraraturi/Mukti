import type { JSX } from "react";
import { Route, Routes } from "react-router-dom";

import { DevComponentsPage } from "./DevComponentsPage";
import { NotFoundPage } from "./NotFoundPage";
import { AnalyzePage } from "../features/analyze/AnalyzePage";
import { CaseDetailPage } from "../features/case/CaseDetailPage";
import { MethodPage } from "../features/method/MethodPage";
import { QueuePage } from "../features/queue/QueuePage";

export function AppRoutes(): JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<QueuePage />} />
      <Route path="/analyze" element={<AnalyzePage />} />
      <Route path="/cases/:caseId" element={<CaseDetailPage />} />
      <Route path="/method" element={<MethodPage />} />
      {import.meta.env.DEV ? <Route path="/dev/components" element={<DevComponentsPage />} /> : null}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
