import type { JSX } from "react";
import { Link } from "react-router-dom";

export function NotFoundPage(): JSX.Element {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">Page Not Found</h1>
      <p className="mt-2 text-sm text-stone-700">
        The requested route does not exist.{" "}
        <Link className="underline" to="/">
          Return to Review Queue
        </Link>
        .
      </p>
    </main>
  );
}
