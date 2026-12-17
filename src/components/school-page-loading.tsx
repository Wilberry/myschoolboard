/**
 * A page-local partial-prerender shell must be safe for any session or school.
 * Tenant and role checks remain in the async page content behind Suspense.
 */
export function SchoolPageLoading() {
  return (
    <main className="workspace module-workspace module-loading">
      <div className="workspace-content">
        <p className="module-status" role="status">
          Checking school access…
        </p>
      </div>
    </main>
  );
}
