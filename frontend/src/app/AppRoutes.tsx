import type { JSX } from "react";
import { Outlet, Route, Routes } from "react-router-dom";

import { AppShell } from "./AppShell";
import { DevComponentsPage } from "./DevComponentsPage";
import { NotFoundPage } from "./NotFoundPage";
import { AnalyzePage } from "../features/analyze/AnalyzePage";
import { CaseDetailPage } from "../features/case/CaseDetailPage";
import { MethodPage } from "../features/method/MethodPage";
import { QueuePage } from "../features/queue/QueuePage";
import { StoryPage } from "../features/story/StoryPage";

function ShellLayout(): JSX.Element {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

export function AppRoutes(): JSX.Element {
  return (
    <Routes>
      <Route path="/story" element={<StoryPage />} />
      <Route element={<ShellLayout />}>
        <Route path="/" element={<QueuePage />} />
        <Route path="/analyze" element={<AnalyzePage />} />
        <Route path="/cases/:caseId" element={<CaseDetailPage />} />
        <Route path="/method" element={<MethodPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      {import.meta.env.DEV ? <Route path="/dev/components" element={<DevComponentsPage />} /> : null}
    </Routes>
  );
}
