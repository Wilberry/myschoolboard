"use client";

import Link from "next/link";

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return (
    <main className="workspace module-workspace module-loading">
      <div className="workspace-content">
        <section
          className="module-intro"
          aria-labelledby="workspace-error-title"
        >
          <p className="eyebrow">MYSCHOOLBOARD</p>
          <h1 id="workspace-error-title">This page didn’t load.</h1>
          <p className="lede">Try again or return to your workspace.</p>
        </section>
        <div className="report-actions">
          <button type="button" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="secondary-link">
            Back to workspace
          </Link>
        </div>
      </div>
    </main>
  );
}
